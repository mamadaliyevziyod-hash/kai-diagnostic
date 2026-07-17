import { useEffect, useRef, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { ArrowRight, TrendingDown, ArrowUp, ArrowDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ScoreCard } from "@/components/dashboard/ScoreCard";
import { PriorityMatrix } from "@/components/dashboard/PriorityMatrix";
import { ReassessmentCard } from "@/components/dashboard/ReassessmentCard";
import { useAuth } from "@/lib/auth";
import {
  getProfile,
  getLatestReport,
  getReportHistory,
  listDiagnoses,
  type Profile,
  type Diagnosis,
  type Report,
} from "@/lib/data";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
      {children}
    </span>
  );
}

function categoryScore(report: Report | undefined, name: string): number | null {
  const hit = report?.category_scores.find((c) => c.name === name);
  return hit ? hit.score : null;
}

export function DashboardPage() {
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [latest, setLatest] = useState<{ diagnosis: Diagnosis; report: Report } | null>(null);
  const [history, setHistory] = useState<{ diagnosis: Diagnosis; report: Report }[]>([]);
  const [waitingOnAi, setWaitingOnAi] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!session) return;
    const currentSession = session;
    let cancelled = false;

    async function load() {
      const [p, latestResult, hist, diagnoses] = await Promise.all([
        getProfile(currentSession.user.id),
        getLatestReport(currentSession.user.id),
        getReportHistory(currentSession.user.id),
        listDiagnoses(currentSession.user.id),
      ]);
      if (cancelled) return;
      setProfile(p);
      setLatest(latestResult);
      setHistory(hist);
      setLoading(false);

      const mostRecent = diagnoses[diagnoses.length - 1];
      const stillWorking = mostRecent && ["in_progress", "analyzing"].includes(mostRecent.status) && !latestResult;
      setWaitingOnAi(!!stillWorking);

      if (stillWorking && !pollRef.current) {
        pollRef.current = setInterval(async () => {
          const r = await getLatestReport(currentSession.user.id);
          if (r) {
            setLatest(r);
            setWaitingOnAi(false);
            if (pollRef.current) clearInterval(pollRef.current);
          }
        }, 4000);
      }
    }
    load();
    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [session]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-5 w-5 animate-spin text-electric" />
      </div>
    );
  }

  if (waitingOnAi || !latest) {
    return (
      <div className="min-h-screen bg-canvas">
        <DashboardHeader company={profile?.brand ?? "Sizning biznesingiz"} />
        <div className="flex flex-col items-center justify-center px-6 py-32 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-electric" />
          <h1 className="mt-5 font-display text-[22px] font-bold text-ink">
            {waitingOnAi ? "KAI tahlilni tayyorlamoqda…" : "Hali baholash yakunlanmagan"}
          </h1>
          <p className="mt-2 max-w-[420px] font-body text-[14.5px] leading-relaxed text-ink-soft">
            {waitingOnAi
              ? "Bu odatda bir necha o'nlab soniya davom etadi. Sahifa avtomatik yangilanadi."
              : "Natijalarni ko'rish uchun avval baholashni to'ldiring."}
          </p>
        </div>
      </div>
    );
  }

  const { report } = latest;
  const previous = history.length >= 2 ? history[history.length - 2].report : undefined;

  const totalLeak = report.profit_leaks.reduce((s, l) => s + l.amount, 0);
  const capitalDelta = (previous?.capital_flow_days ?? report.capital_flow_days ?? 0) - (report.capital_flow_days ?? 0);

  const trendData = history.map((h, i) => ({
    quarter: `${i + 1}-baholash`,
    health: h.report.health_score ?? 0,
    growth: h.report.growth_score ?? 0,
  }));

  const progressRows = [
    {
      label: "Marketplace Salomatlik Balli",
      from: previous?.health_score ?? report.health_score ?? 0,
      to: report.health_score ?? 0,
      unit: "",
    },
    {
      label: "Kapital aylanmasi",
      from: previous?.capital_flow_days ?? report.capital_flow_days ?? 0,
      to: report.capital_flow_days ?? 0,
      unit: " kun",
      invert: true,
    },
    ...report.category_scores.slice(0, 2).map((c) => ({
      label: c.name,
      from: categoryScore(previous, c.name) ?? c.score,
      to: c.score,
      unit: "",
    })),
  ];

  return (
    <div className="min-h-screen bg-canvas pb-24">
      <DashboardHeader company={profile?.brand ?? "Sizning biznesingiz"} />

      <main className="mx-auto max-w-[1160px] px-6 py-10 lg:px-8 lg:py-12">
        {/* Executive summary */}
        <div>
          <SectionLabel>Yakuniy hisobot</SectionLabel>
          <h1 className="mt-2 font-display text-[28px] font-bold tracking-tight text-ink lg:text-[32px]">
            O'sish Xaritasi
          </h1>
          <p className="mt-4 max-w-[720px] font-body text-[15.5px] leading-relaxed text-ink-soft">
            {report.executive_summary}
          </p>
        </div>

        {/* Score cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <ScoreCard
            label="Marketplace Salomatlik Balli"
            current={report.health_score ?? 0}
            previous={previous?.health_score ?? report.health_score ?? 0}
          />
          <ScoreCard
            label="O'sish Balli"
            current={report.growth_score ?? 0}
            previous={previous?.growth_score ?? report.growth_score ?? 0}
          />
        </div>

        {/* Trend + category charts */}
        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          <div className="rounded-2xl border border-line bg-surface p-7 lg:col-span-3">
            <SectionLabel>Dinamika</SectionLabel>
            <h3 className="mt-2 font-display text-[17px] font-bold text-ink">
              O'tgan baholashlar bo'yicha o'zgarish
            </h3>
            <div className="mt-5 h-[220px]">
              {trendData.length > 1 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#F0F1F5" vertical={false} />
                    <XAxis
                      dataKey="quarter"
                      tick={{ fontFamily: "Public Sans", fontSize: 12, fill: "#8A93A3" }}
                      axisLine={{ stroke: "#E7E9EE" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontFamily: "JetBrains Mono", fontSize: 11, fill: "#8A93A3" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{ fontFamily: "Public Sans", fontSize: 13, borderRadius: 10, border: "1px solid #E7E9EE" }}
                    />
                    <Line type="monotone" dataKey="health" name="Salomatlik" stroke="#0E3374" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="growth" name="O'sish" stroke="#2451FF" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center font-body text-[13.5px] text-ink-faint">
                  Dinamikani ko'rish uchun kamida 2 marta baholash kerak
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-7 lg:col-span-2">
            <SectionLabel>Yo'nalishlar</SectionLabel>
            <h3 className="mt-2 font-display text-[17px] font-bold text-ink">Bo'limlar bo'yicha ball</h3>
            <div className="mt-5 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.category_scores} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={82}
                    tick={{ fontFamily: "Public Sans", fontSize: 11.5, fill: "#4B5468" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ fontFamily: "Public Sans", fontSize: 13, borderRadius: 10, border: "1px solid #E7E9EE" }}
                  />
                  <Bar dataKey="score" fill="#2451FF" radius={[0, 6, 6, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Priority matrix + profit leak */}
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <PriorityMatrix items={report.priority_items} />

          <div className="rounded-2xl border border-line bg-surface p-7">
            <div className="flex items-start justify-between">
              <div>
                <SectionLabel>Foyda yo'qotish tahlili</SectionLabel>
                <h3 className="mt-2 font-display text-[19px] font-bold text-ink">
                  Qayerda pul yo'qotyapsiz
                </h3>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal-danger-soft">
                <TrendingDown className="h-5 w-5 text-signal-danger" strokeWidth={1.75} />
              </span>
            </div>

            <div className="mt-6 space-y-4">
              {report.profit_leaks.map((leak) => (
                <div key={leak.label} className="flex items-start justify-between gap-4 border-b border-line-soft pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-body text-[14px] font-medium text-ink">{leak.label}</p>
                    <p className="mt-0.5 font-body text-[12.5px] text-ink-faint">{leak.note}</p>
                  </div>
                  <span className="shrink-0 font-mono-data text-[14.5px] font-semibold text-signal-danger">
                    −${leak.amount}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-surface-alt px-4 py-3">
              <span className="font-body text-[13.5px] font-medium text-ink-soft">Jami oylik yo'qotish</span>
              <span className="font-mono-data text-[17px] font-bold text-signal-danger">−${totalLeak}</span>
            </div>
          </div>
        </div>

        {/* Capital flow + roadmap */}
        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          <div className="rounded-2xl border border-line bg-surface p-7 lg:col-span-2">
            <SectionLabel>Kapital aylanmasi</SectionLabel>
            <h3 className="mt-2 font-display text-[17px] font-bold text-ink">
              Pul aylanish davri
            </h3>
            <div className="mt-6 flex items-end gap-3">
              <span className="font-mono-data text-[40px] font-semibold leading-none text-ink">
                {report.capital_flow_days ?? "—"}
              </span>
              <span className="mb-1.5 font-body text-[13px] text-ink-faint">kun</span>
            </div>
            {previous && (
              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono-data text-[12.5px] font-medium ${
                    capitalDelta >= 0 ? "bg-signal-success-soft text-signal-success" : "bg-signal-danger-soft text-signal-danger"
                  }`}
                >
                  {capitalDelta >= 0 ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />}
                  {Math.abs(capitalDelta)} kun
                </span>
                <span className="font-body text-[12.5px] text-ink-faint">
                  oldingi tahlildan ({previous.capital_flow_days} kun)
                </span>
              </div>
            )}
            <p className="mt-4 font-body text-[13.5px] leading-relaxed text-ink-soft">
              Pulingiz tovarga aylanib, qaytib kelish tezligi — ombor va savdo
              aylanmasi qanchalik samarali ishlayotganini ko'rsatadi.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-7 lg:col-span-3">
            <SectionLabel>90 kunlik reja</SectionLabel>
            <h3 className="mt-2 font-display text-[17px] font-bold text-ink">Keyingi qadamlar</h3>
            <div className="mt-5 grid gap-6 sm:grid-cols-3">
              {report.roadmap.map((phase) => (
                <div key={phase.phase}>
                  <span className="font-mono-data text-[12px] font-semibold text-electric">
                    {phase.phase}
                  </span>
                  <p className="mt-1 font-display text-[14.5px] font-bold text-ink">{phase.title}</p>
                  <ul className="mt-3 space-y-2">
                    {phase.items.map((item) => (
                      <li key={item} className="font-body text-[13px] leading-snug text-ink-soft">
                        <span className="mr-1.5 text-electric">·</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Progress tracking + reassessment */}
        <div className="mt-5 grid gap-5 lg:grid-cols-5">
          <div className="rounded-2xl border border-line bg-surface p-7 lg:col-span-3">
            <SectionLabel>Progress kuzatuvi</SectionLabel>
            <h3 className="mt-2 font-display text-[17px] font-bold text-ink">
              {previous ? "Oldingi tahlil bilan solishtirish" : "Birinchi tahlil natijalari"}
            </h3>
            {!previous && (
              <p className="mt-2 font-body text-[13px] text-ink-faint">
                Solishtirish keyingi baholashdan so'ng shu yerda paydo bo'ladi.
              </p>
            )}
            <div className="mt-5 divide-y divide-line-soft">
              {progressRows.map((row) => {
                const delta = row.invert ? row.from - row.to : row.to - row.from;
                return (
                  <div key={row.label} className="flex items-center justify-between py-3.5">
                    <span className="font-body text-[14px] text-ink-soft">{row.label}</span>
                    <div className="flex items-center gap-3 font-mono-data text-[14px]">
                      {previous && (
                        <>
                          <span className="text-ink-faint">{row.from}{row.unit}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-ink-faint" />
                        </>
                      )}
                      <span className="font-semibold text-ink">{row.to}{row.unit}</span>
                      {previous && (
                        <span
                          className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[12px] font-medium ${
                            delta >= 0 ? "bg-signal-success-soft text-signal-success" : "bg-signal-danger-soft text-signal-danger"
                          }`}
                        >
                          {delta >= 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                          {Math.abs(delta)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-2">
            <ReassessmentCard lastDiagnosisAt={latest.diagnosis.created_at} extraUnlocked={profile?.extra_unlocked ?? false} />
          </div>
        </div>

        {/* Final CTA */}
        <div className="mt-5 rounded-2xl bg-deepblue p-9 text-center sm:p-12">
          <p className="mx-auto max-w-[600px] font-body text-[14.5px] leading-relaxed text-white/70">
            Ushbu O'sish Xaritasi professional <span className="text-white">MARKETPLACE DECODE
            SISTEM</span> asosida qurilgan, Internet savdosi Sun'iy Intellekti{" "}
            <span className="text-white">KAI</span> tomonidan tayyorlandi.
          </p>
          <p className="mx-auto mt-3 max-w-[600px] font-body text-[14.5px] leading-relaxed text-white/70">
            Ma'lumotlaringiz shaxsan KAI va DECODE tizimlari asoschilari tomonidan
            ham tahlil qilinishini xohlaysizmi?
          </p>
          <Button asChild className="mt-6 h-12 rounded-full bg-white px-8 font-body text-[15px] font-semibold text-deepblue hover:bg-electric hover:text-white">
            <a href="https://t.me/itszephyrr" target="_blank" rel="noopener noreferrer">
              Shaxsiy tahlil so'rash — $49
            </a>
          </Button>
        </div>
      </main>
    </div>
  );
}
