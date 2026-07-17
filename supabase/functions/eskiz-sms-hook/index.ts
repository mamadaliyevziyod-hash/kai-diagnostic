// Supabase Edge Function: eskiz-sms-hook
//
// Purpose: Supabase Auth doesn't support eskiz.uz as a built-in SMS provider
// (only Twilio / MessageBird / Vonage are built in). This function acts as a
// custom "Send SMS Hook" — Supabase calls this endpoint whenever it needs to
// deliver a phone OTP, and this function relays it through eskiz.uz instead.
//
// Setup:
//   1. supabase functions deploy eskiz-sms-hook
//   2. Set secrets:  supabase secrets set ESKIZ_EMAIL=... ESKIZ_PASSWORD=...
//   3. Supabase Dashboard -> Authentication -> Hooks -> "Send SMS hook"
//      -> Enable, type HTTPS, URL = the deployed function URL below.
//   4. Double-check the exact request/response payload shape Supabase sends
//      against the current Auth Hooks docs before going live — hook payload
//      fields can change between Supabase versions, so treat the shape below
//      as a starting point, not a guaranteed-final contract.
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const ESKIZ_BASE = "https://notify.eskiz.uz/api";

let cachedToken: string | null = null;

async function getEskizToken(): Promise<string> {
  if (cachedToken) return cachedToken;
  const email = Deno.env.get("ESKIZ_EMAIL");
  const password = Deno.env.get("ESKIZ_PASSWORD");
  const res = await fetch(`${ESKIZ_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  cachedToken = data?.data?.token;
  if (!cachedToken) throw new Error("eskiz.uz auth failed: " + JSON.stringify(data));
  return cachedToken;
}

async function sendEskizSms(phone: string, message: string) {
  const token = await getEskizToken();
  const res = await fetch(`${ESKIZ_BASE}/message/sms/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mobile_phone: phone.replace(/\D/g, ""), // eskiz expects digits only, e.g. 998901234567
      message,
      from: "4546", // eskiz's shared default sender id for OTP/test traffic — swap for your approved alpha-name once registered
    }),
  });
  if (!res.ok) throw new Error(`eskiz.uz send failed: ${res.status} ${await res.text()}`);
  return res.json();
}

serve(async (req) => {
  try {
    const payload = await req.json();
    // Expected shape (verify against current Supabase Auth Hook docs):
    // { user: {...}, sms: { otp: "123456", phone: "+998..." } }
    const phone = payload?.sms?.phone ?? payload?.phone;
    const otp = payload?.sms?.otp ?? payload?.otp;

    if (!phone || !otp) {
      return new Response(JSON.stringify({ error: "Missing phone or otp in hook payload" }), { status: 400 });
    }

    await sendEskizSms(phone, `KAI tasdiqlash kodi: ${otp}`);
    return new Response(JSON.stringify({}), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
