import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Wallet,
  Package,
  Store,
  Megaphone,
  Search,
  Target,
  Settings2,
  Truck,
  Boxes,
  Users,
  TrendingUp,
  Flag,
  AlertTriangle,
  Compass,
  Check,
  Loader2,
} from "lucide-react";
import { logoNavy as logoMark } from "@/assets/brand/logoData";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/shared/ChipGroup";
import { SECTIONS, TOTAL_QUESTIONS } from "@/data/assessmentSections";
import { useNavigation } from "@/lib/navigation";
import { useAppData } from "@/lib/app-data";
import { useAuth } from "@/lib/auth";
import { createDiagnosis, upsertAnswer, setDiagnosisStatus, requestReportGeneration } from "@/lib/data";

const ICONS: Record<string, React.ElementType> = {
  Building2, Wallet, Package, Store, Megaphone, Search, Target,
  Settings2, Truck, Boxes, Users, TrendingUp, Flag, AlertTriangle, Compass,
};

export function AssessmentPage() {
  const { navigate } = useNavigation();
  const { answers, setAnswer } = useAppData();
  const { session } = useAuth();
  const [sectionIndex, setSectionIndex] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [diagnosisId, setDiagnosisId] = useState<string | null>(null);

  // Create the diagnosis row once, as soon as the user lands on the assessment.
  useEffect(() => {
    if (!session || diagnosisId) return;
    createDiagnosis(session.user.id).then(({ diagnosis }) => {
      if (diagnosis) setDiagnosisId(diagnosis.id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const section = SECTIONS[sectionIndex];
  const Icon = ICONS[section.icon];
  const isLast = sectionIndex === SECTIONS.length - 1;

  const answeredCount = Object.keys(answers).filter((k) => answers[k]?.length).length;
  const progressPct = Math.round((answeredCount / TOTAL_QUESTIONS) * 100);
  const remainingQuestions = TOTAL_QUESTIONS - answeredCount;
  const remainingMinutes = Math.max(1, Math.round((remainingQuestions * 18) / 60));

  const handleAnswer = (questionId: string, sectionId: string, value: string[]) => {
    setAnswer(questionId, value);
    if (diagnosisId) upsertAnswer(diagnosisId, sectionId, questionId, value); // fire-and-forget autosave
  };

  const goNext = async () => {
    if (isLast) {
      setProcessing(true);
      if (diagnosisId) {
        await setDiagnosisStatus(diagnosisId, "completed");
        await requestReportGeneration(diagnosisId); // kicks off the OpenAI Edge Function
      }
      // We don't block on the AI call finishing (it can take a while) — the
      // Dashboard is responsible for polling/showing a "tayyorlanmoqda" state
      // until the report row exists.
      setTimeout(() => navigate("dashboard"), 1800);
      return;
    }
    setSectionIndex((i) => Math.min(i + 1, SECTIONS.length - 1));
    window.scrollTo({ top: 0 });
  };

  const goBack = () => {
    if (sectionIndex === 0) {
      navigate("company-setup");
      return;
    }
    setSectionIndex((i) => Math.max(i - 1, 0));
    window.scrollTo({ top: 0 });
  };

  if (processing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6">
        <img src={logoMark} alt="KAI" className="h-10 w-10 animate-pulse" />
        <div className="mt-7 flex items-center gap-2.5">
          <Loader2 className="h-4 w-4 animate-spin text-electric" />
          <p className="font-body text-[15px] text-ink-soft">
            DECODE tahlili ishga tushirilmoqda…
          </p>
        </div>
        <p className="mt-2 font-mono-data text-[13px] text-ink-faint">
          {TOTAL_QUESTIONS} ta javob KAI'ga yuborildi
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas pb-28">
      <header className="sticky top-0 z-50 border-b border-line-soft bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto max-w-[720px] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-deepblue-soft">
                <Icon className="h-4 w-4 text-deepblue" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-body text-[11px] uppercase tracking-wide text-ink-faint">
                  Bo'lim {sectionIndex + 1} / {SECTIONS.length}
                </p>
                <p className="font-display text-[15px] font-bold text-ink">{section.title}</p>
              </div>
            </div>
            <p className="font-mono-data text-[12.5px] text-ink-faint">
              ~{remainingMinutes} daq qoldi
            </p>
          </div>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-line-soft">
            <div
              className="h-full rounded-full bg-electric transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[720px] px-6 py-12">
        <div className="space-y-10">
          {section.questions.map((q, qi) => (
            <div key={q.id} className="rounded-2xl border border-line bg-surface p-7 sm:p-8">
              <span className="font-mono-data text-[12px] text-ink-faint">
                {sectionIndex + 1}.{qi + 1}
              </span>
              <h2 className="mt-2 font-display text-[19px] font-bold leading-snug text-ink">
                {q.label}
              </h2>
              <div className="mt-5">
                <ChipGroup
                  options={q.options}
                  value={answers[q.id] ?? []}
                  onChange={(v) => handleAnswer(q.id, section.id, v)}
                  multi={q.type === "multi"}
                />
              </div>
            </div>
          ))}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[720px] items-center justify-between gap-4 px-6 py-4">
          <button
            onClick={goBack}
            className="flex items-center gap-1.5 font-body text-[14px] font-medium text-ink-soft hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Orqaga
          </button>
          <div className="hidden items-center gap-1.5 font-body text-[12.5px] text-ink-faint sm:flex">
            <Check className="h-3.5 w-3.5 text-signal-success" />
            Javoblar avtomatik saqlanadi
          </div>
          <Button
            onClick={goNext}
            className="h-11 rounded-full bg-deepblue px-6 font-body text-[14.5px] font-semibold text-white hover:bg-electric"
          >
            {isLast ? "Baholashni yakunlash" : "Keyingi bo'lim"}
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
