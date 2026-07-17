import { useEffect, useState } from "react";
import { ChevronDown, RefreshCw, ShieldAlert, Unlock, LogIn, Loader2 } from "lucide-react";
import { logoNavy as logoMark } from "@/assets/brand/logoData";
import { Button } from "@/components/ui/button";
import { useNavigation } from "@/lib/navigation";
import { useAuth } from "@/lib/auth";
import { SECTIONS } from "@/data/assessmentSections";
import {
  adminListProfiles,
  adminGetProfileDetail,
  adminGrantUnlock,
  type AdminProfileSummary,
  type AdminProfileDetail,
} from "@/lib/admin";

const QUESTION_LABELS: Record<string, string> = Object.fromEntries(
  SECTIONS.flatMap((s) => s.questions.map((q) => [q.id, q.label]))
);

function ProfileRow({ profile, onChanged }: { profile: AdminProfileSummary; onChanged: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [detail, setDetail] = useState<AdminProfileDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [granting, setGranting] = useState(false);

  const toggle = async () => {
    if (!expanded && !detail) {
      setLoadingDetail(true);
      const { data } = await adminGetProfileDetail(profile.id);
      setDetail(data);
      setLoadingDetail(false);
    }
    setExpanded((v) => !v);
  };

  const grant = async () => {
    setGranting(true);
    await adminGrantUnlock(profile.id);
    setGranting(false);
    onChanged();
  };

  return (
    <div className="rounded-2xl border border-line bg-surface">
      <button onClick={toggle} className="flex w-full items-center justify-between gap-4 p-5 text-left">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate font-display text-[15.5px] font-bold text-ink">
              {profile.brand || "(brend kiritilmagan)"}
            </p>
            {profile.extra_unlocked && (
              <span className="rounded-full bg-signal-success-soft px-2 py-0.5 font-body text-[11px] font-medium text-signal-success">
                Qo'shimcha imkon ochilgan
              </span>
            )}
            {profile.latest_status && (
              <span className="rounded-full bg-surface-alt px-2 py-0.5 font-body text-[11px] font-medium text-ink-faint">
                {profile.latest_status}
              </span>
            )}
          </div>
          <p className="truncate font-body text-[13px] text-ink-faint">
            {profile.full_name} · {profile.email} · {profile.diagnosis_count} ta baholash
          </p>
        </div>
        <ChevronDown className={`h-4 w-4 shrink-0 text-ink-faint transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="space-y-5 border-t border-line-soft p-5">
          {loadingDetail && <Loader2 className="h-4 w-4 animate-spin text-electric" />}
          {detail && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoLine label="Lavozim" value={detail.profile.position} />
                <InfoLine label="Asosiy marketpleys" value={detail.profile.primary_marketplace} />
                <InfoLine label="Oylik daromad" value={detail.profile.revenue} />
                <InfoLine label="Davlat" value={detail.profile.country} />
                <InfoLine label="Kategoriyalar" value={detail.profile.categories?.join(", ")} />
                <InfoLine label="Marketpleyslar" value={detail.profile.marketplaces?.join(", ")} />
              </div>

              <div>
                <p className="font-body text-[13px] font-semibold text-ink-soft">
                  Baholashlar ({detail.diagnoses.length})
                </p>
                {detail.diagnoses.map((d) => {
                  const dAnswers = detail.answers.filter((a) => a.diagnosis_id === d.id);
                  const dReport = detail.reports.find((r) => r.diagnosis_id === d.id);
                  return (
                    <div key={d.id} className="mt-3 rounded-xl bg-surface-alt p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-mono-data text-[11.5px] text-ink-faint">
                          {new Date(d.created_at).toLocaleString("uz-UZ")}
                        </p>
                        <span className="font-body text-[11px] font-medium text-ink-faint">{d.status}</span>
                      </div>
                      {dReport && (
                        <p className="mt-2 font-body text-[12.5px] text-ink-soft">
                          Salomatlik: <b>{dReport.health_score}</b> · O'sish: <b>{dReport.growth_score}</b>
                        </p>
                      )}
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {dAnswers.map((a) => (
                          <div key={a.question_id} className="text-[12.5px]">
                            <span className="font-body text-ink-faint">
                              {QUESTION_LABELS[a.question_id] ?? a.question_id} —{" "}
                            </span>
                            <span className="font-body font-medium text-ink-soft">
                              {(a.value ?? []).join(", ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <Button
            onClick={grant}
            disabled={granting || profile.extra_unlocked}
            size="sm"
            variant="outline"
            className="rounded-full border-line font-body text-[13px] font-semibold text-ink-soft hover:bg-surface-alt disabled:opacity-50"
          >
            <Unlock className="mr-1.5 h-3.5 w-3.5" />
            {profile.extra_unlocked ? "Qo'shimcha imkon allaqachon berilgan" : "To'lov tasdiqlandi — qo'shimcha tahlil berish"}
          </Button>
        </div>
      )}
    </div>
  );
}

function InfoLine({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="font-body text-[11.5px] uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="font-body text-[13.5px] text-ink">{value || "—"}</p>
    </div>
  );
}

export function AdminPage() {
  const { navigate } = useNavigation();
  const { session, loading: authLoading } = useAuth();
  const [profiles, setProfiles] = useState<AdminProfileSummary[] | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setForbidden(false);
    const { data, error } = await adminListProfiles();
    setLoading(false);
    if (error || !data) {
      setForbidden(true);
      return;
    }
    setProfiles(data.profiles);
  };

  useEffect(() => {
    if (session) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-5 w-5 animate-spin text-electric" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-6">
        <div className="w-full max-w-[380px] text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-deepblue-soft">
            <LogIn className="h-5 w-5 text-deepblue" strokeWidth={1.75} />
          </span>
          <h1 className="mt-5 font-display text-[20px] font-bold text-ink">Ichki panel</h1>
          <p className="mt-2 font-body text-[13.5px] text-ink-soft">
            Bu ekranni ko'rish uchun avval o'z hisobingizga kiring.
          </p>
          <Button
            onClick={() => navigate("login")}
            className="mt-6 h-11 w-full rounded-full bg-deepblue font-body text-[14.5px] font-semibold text-white hover:bg-electric"
          >
            Kirish
          </Button>
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-6">
        <div className="w-full max-w-[440px] text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-signal-danger-soft">
            <ShieldAlert className="h-5 w-5 text-signal-danger" strokeWidth={1.75} />
          </span>
          <h1 className="mt-5 font-display text-[20px] font-bold text-ink">Ruxsat yo'q</h1>
          <p className="mt-2 font-body text-[13.5px] leading-relaxed text-ink-soft">
            <span className="font-medium text-ink">{session.user.email}</span> hisobi admin
            emas. Admin qilish uchun Supabase SQL Editor'da:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-ink px-4 py-3 text-left font-mono-data text-[11.5px] text-white/90">
{`update profiles set is_admin = true
where email = '${session.user.email}';`}
          </pre>
          <Button onClick={load} variant="outline" className="mt-5 rounded-full border-line font-body text-[13.5px]">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Qayta tekshirish
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pb-20">
      <header className="border-b border-line-soft">
        <div className="mx-auto flex h-16 max-w-[1000px] items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <img src={logoMark} alt="KAI" className="h-6 w-6" />
            <span className="font-display text-[15px] font-bold text-ink">KAI — Ichki panel</span>
          </div>
          <button onClick={load} className="flex items-center gap-1.5 font-body text-[13px] text-ink-soft hover:text-ink">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Yangilash
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1000px] px-6 py-10">
        <h2 className="font-display text-[22px] font-bold text-ink">
          Ro'yxatdan o'tgan kompaniyalar {profiles ? `(${profiles.length})` : ""}
        </h2>

        <div className="mt-6 space-y-3">
          {loading && !profiles && <Loader2 className="h-5 w-5 animate-spin text-electric" />}
          {profiles?.length === 0 && (
            <p className="font-body text-[14px] text-ink-faint">Hali hech kim ro'yxatdan o'tmagan.</p>
          )}
          {profiles?.map((p) => (
            <ProfileRow key={p.id} profile={p} onChanged={load} />
          ))}
        </div>
      </main>
    </div>
  );
}
