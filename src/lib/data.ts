import { supabase } from "@/lib/supabase";

// ── Types (mirror supabase/schema-v2.sql) ──────────────────────────────

export interface Profile {
  id: string;
  created_at: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  position: string | null;
  brand: string | null;
  primary_marketplace: string | null;
  revenue: string | null;
  country: string | null;
  categories: string[];
  marketplaces: string[];
  sku_range: string | null;
  team_range: string | null;
  warehouse: string | null;
  channels: string[];
  goal: string | null;
  extra_unlocked: boolean;
}

export interface Diagnosis {
  id: string;
  profile_id: string;
  created_at: string;
  status: "in_progress" | "completed" | "analyzing" | "failed";
}

export interface AnswerRow {
  question_id: string;
  section_id: string;
  value: string[];
}

export interface Report {
  id: string;
  diagnosis_id: string;
  created_at: string;
  health_score: number | null;
  growth_score: number | null;
  executive_summary: string | null;
  category_scores: { name: string; score: number }[];
  profit_leaks: { label: string; amount: number; note: string }[];
  priority_items: { label: string; impact: number; effort: number }[];
  roadmap: { phase: string; title: string; items: string[] }[];
  capital_flow_days: number | null;
}

// ── profiles ─────────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
  if (error) return null;
  return data as Profile;
}

export async function updateProfile(userId: string, patch: Partial<Profile>): Promise<{ error: string | null }> {
  const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
  return { error: error?.message ?? null };
}

// ── diagnoses ────────────────────────────────────────────────────────

export async function createDiagnosis(profileId: string): Promise<{ diagnosis: Diagnosis | null; error: string | null }> {
  const { data, error } = await supabase
    .from("diagnoses")
    .insert({ profile_id: profileId, status: "in_progress" })
    .select()
    .single();
  return { diagnosis: (data as Diagnosis) ?? null, error: error?.message ?? null };
}

export async function setDiagnosisStatus(diagnosisId: string, status: Diagnosis["status"]) {
  const { error } = await supabase.from("diagnoses").update({ status }).eq("id", diagnosisId);
  return { error: error?.message ?? null };
}

export async function listDiagnoses(profileId: string): Promise<Diagnosis[]> {
  const { data } = await supabase
    .from("diagnoses")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: true });
  return (data as Diagnosis[]) ?? [];
}

// ── answers ──────────────────────────────────────────────────────────

export async function upsertAnswer(diagnosisId: string, sectionId: string, questionId: string, value: string[]) {
  const { error } = await supabase
    .from("answers")
    .upsert(
      { diagnosis_id: diagnosisId, section_id: sectionId, question_id: questionId, value },
      { onConflict: "diagnosis_id,question_id" }
    );
  return { error: error?.message ?? null };
}

export async function getAnswers(diagnosisId: string): Promise<AnswerRow[]> {
  const { data } = await supabase
    .from("answers")
    .select("question_id, section_id, value")
    .eq("diagnosis_id", diagnosisId);
  return (data as AnswerRow[]) ?? [];
}

// ── reports ──────────────────────────────────────────────────────────

export async function getReport(diagnosisId: string): Promise<Report | null> {
  const { data, error } = await supabase.from("reports").select("*").eq("diagnosis_id", diagnosisId).single();
  if (error) return null;
  return data as Report;
}

export async function getLatestReport(profileId: string): Promise<{ diagnosis: Diagnosis; report: Report } | null> {
  const diagnoses = await listDiagnoses(profileId);
  const completed = [...diagnoses].reverse().find((d) => d.status === "completed");
  if (!completed) return null;
  const report = await getReport(completed.id);
  if (!report) return null;
  return { diagnosis: completed, report };
}

/** All completed reports in chronological order — powers the trend chart & progress comparison. */
export async function getReportHistory(profileId: string): Promise<{ diagnosis: Diagnosis; report: Report }[]> {
  const diagnoses = await listDiagnoses(profileId);
  const completed = diagnoses.filter((d) => d.status === "completed");
  const out: { diagnosis: Diagnosis; report: Report }[] = [];
  for (const d of completed) {
    const report = await getReport(d.id);
    if (report) out.push({ diagnosis: d, report });
  }
  return out;
}

// ── report generation (invokes the generate-report Edge Function) ─────

export async function requestReportGeneration(diagnosisId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.functions.invoke("generate-report", {
    body: { diagnosisId },
  });
  return { error: error?.message ?? null };
}
