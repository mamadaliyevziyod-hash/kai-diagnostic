import { supabase } from "@/lib/supabase";
import type { Profile, Diagnosis, Report } from "@/lib/data";

export interface AdminProfileSummary extends Profile {
  diagnosis_count: number;
  latest_status: string | null;
}

// select("*") in the admin-api Edge Function returns these full rows,
// including diagnosis_id — unlike the user-facing AnswerRow in lib/data.ts,
// which omits it because the caller already knows which diagnosis it asked for.
export interface AdminAnswerRow {
  id: string;
  diagnosis_id: string;
  section_id: string;
  question_id: string;
  value: string[];
  created_at: string;
}

export interface AdminProfileDetail {
  profile: Profile;
  diagnoses: Diagnosis[];
  answers: AdminAnswerRow[];
  reports: Report[];
}

async function callAdminApi<T>(body: Record<string, unknown>): Promise<{ data: T | null; error: string | null }> {
  const { data, error } = await supabase.functions.invoke("admin-api", { body });
  if (error) return { data: null, error: error.message };
  if (data?.error) return { data: null, error: data.error };
  return { data: data as T, error: null };
}

export async function adminListProfiles() {
  return callAdminApi<{ profiles: AdminProfileSummary[] }>({ action: "list" });
}

export async function adminGetProfileDetail(profileId: string) {
  return callAdminApi<AdminProfileDetail>({ action: "detail", profileId });
}

export async function adminGrantUnlock(profileId: string) {
  return callAdminApi<{ ok: true }>({ action: "grant-unlock", profileId });
}
