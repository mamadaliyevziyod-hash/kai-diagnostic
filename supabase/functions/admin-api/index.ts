// Supabase Edge Function: admin-api
//
// Every privileged "Ichki panel" operation goes through this single function.
// It NEVER trusts is_admin from the browser -- it re-checks it server-side,
// using the caller's own JWT, before touching the service-role client.
//
// Setup:
//   supabase functions deploy admin-api
//   (uses SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY,
//    which Supabase injects automatically -- no extra secrets needed)
//
// Actions (body: { action, ...params }):
//   { action: "list" }
//   { action: "detail", profileId }
//   { action: "grant-unlock", profileId }
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Missing Authorization header" }, 401);
    }

    // 1. Who is calling? (validated against their own JWT, anon-key client)
    const callerClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await callerClient.auth.getUser();
    if (userErr || !userData.user) {
      return json({ error: "Invalid session" }, 401);
    }

    // 2. Service-role client -- only used AFTER we've confirmed who's asking.
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: callerProfile } = await admin
      .from("profiles")
      .select("is_admin")
      .eq("id", userData.user.id)
      .single();

    if (!callerProfile?.is_admin) {
      return json({ error: "Forbidden -- admin only" }, 403);
    }

    const { action, profileId } = await req.json();

    if (action === "list") {
      const { data: profiles } = await admin
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      const { data: diagnoses } = await admin
        .from("diagnoses")
        .select("id, profile_id, created_at, status");

      const withCounts = (profiles ?? []).map((p: any) => ({
        ...p,
        diagnosis_count: (diagnoses ?? []).filter((d: any) => d.profile_id === p.id).length,
        latest_status: (diagnoses ?? [])
          .filter((d: any) => d.profile_id === p.id)
          .sort((a: any, b: any) => b.created_at.localeCompare(a.created_at))[0]?.status ?? null,
      }));

      return json({ profiles: withCounts });
    }

    if (action === "detail") {
      if (!profileId) return json({ error: "profileId required" }, 400);
      const { data: profile } = await admin.from("profiles").select("*").eq("id", profileId).single();
      const { data: diagnoses } = await admin
        .from("diagnoses")
        .select("*")
        .eq("profile_id", profileId)
        .order("created_at", { ascending: false });

      const diagnosisIds = (diagnoses ?? []).map((d: any) => d.id);
      const { data: answers } = diagnosisIds.length
        ? await admin.from("answers").select("*").in("diagnosis_id", diagnosisIds)
        : { data: [] };
      const { data: reports } = diagnosisIds.length
        ? await admin.from("reports").select("*").in("diagnosis_id", diagnosisIds)
        : { data: [] };

      return json({ profile, diagnoses, answers, reports });
    }

    if (action === "grant-unlock") {
      if (!profileId) return json({ error: "profileId required" }, 400);
      const { error } = await admin.from("profiles").update({ extra_unlocked: true }).eq("id", profileId);
      if (error) throw error;
      return json({ ok: true });
    }

    return json({ error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    console.error(err);
    return json({ error: String(err) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
