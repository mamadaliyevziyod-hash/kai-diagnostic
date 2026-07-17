import { useState } from "react";
import { Lock, ShieldCheck, TrendingUp, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useNavigation } from "@/lib/navigation";
import { useAuth } from "@/lib/auth";
import { updateProfile } from "@/lib/data";

const TELEGRAM_URL = "https://t.me/itszephyrr";
const COOLDOWN_DAYS = 90;

function daysBetween(a: Date, b: Date) {
  return Math.floor((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

interface ReassessmentCardProps {
  lastDiagnosisAt: string; // ISO date of the most recent completed diagnosis
  extraUnlocked: boolean;
}

export function ReassessmentCard({ lastDiagnosisAt, extraUnlocked }: ReassessmentCardProps) {
  const { navigate } = useNavigation();
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [consuming, setConsuming] = useState(false);

  const today = new Date();
  const elapsed = daysBetween(new Date(lastDiagnosisAt), today);
  const daysLeft = Math.max(0, COOLDOWN_DAYS - elapsed);
  const isFree = daysLeft === 0 || extraUnlocked;

  const nextFreeDate = new Date(lastDiagnosisAt);
  nextFreeDate.setDate(nextFreeDate.getDate() + COOLDOWN_DAYS);
  const nextFreeLabel = nextFreeDate.toLocaleDateString("uz-UZ", { day: "numeric", month: "long" });

  const startAssessment = async () => {
    if (extraUnlocked && session) {
      setConsuming(true);
      await updateProfile(session.user.id, { extra_unlocked: false });
      setConsuming(false);
    }
    navigate("assessment");
  };

  return (
    <div className="rounded-2xl border border-line bg-surface p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
            Keyingi tahlil
          </span>
          <h3 className="mt-2 font-display text-[19px] font-bold text-ink">
            {extraUnlocked
              ? "Qo'shimcha tahlil imkoniyati ochilgan"
              : isFree
              ? "Bepul qayta baholash mavjud"
              : `${daysLeft} kundan keyin bepul bo'ladi`}
          </h3>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-deepblue-soft">
          {isFree ? (
            <TrendingUp className="h-5 w-5 text-deepblue" strokeWidth={1.75} />
          ) : (
            <Lock className="h-5 w-5 text-deepblue" strokeWidth={1.75} />
          )}
        </span>
      </div>

      <div className="mt-5 space-y-2.5">
        <p className="flex items-start gap-2 font-body text-[13.5px] leading-relaxed text-ink-soft">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal-success" />
          Har 90 kunda bir marta tahlil qilish real o'sish tendensiyasini aniq ko'rsatadi.
        </p>
        <p className="flex items-start gap-2 font-body text-[13.5px] leading-relaxed text-ink-soft">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal-success" />
          Bu, shuningdek, tez-tez qayta kiritish natijasida ma'lumotlar chalkashib ketishining oldini oladi.
        </p>
      </div>

      {isFree ? (
        <Button
          onClick={startAssessment}
          disabled={consuming}
          className="mt-6 h-11 w-full rounded-full bg-deepblue font-body text-[14.5px] font-semibold text-white hover:bg-electric"
        >
          {extraUnlocked && <Sparkles className="mr-1.5 h-4 w-4" />}
          Qayta baholashni boshlash
        </Button>
      ) : (
        <>
          <p className="mt-5 font-body text-[13px] text-ink-faint">
            Keyingi bepul tahlil: <span className="font-mono-data text-ink-soft">{nextFreeLabel}</span>
          </p>
          <Button
            onClick={() => setOpen(true)}
            variant="outline"
            className="mt-3 h-11 w-full rounded-full border-line font-body text-[14.5px] font-semibold text-ink-soft hover:bg-surface-alt"
          >
            Muddatidan oldin qayta tahlil — $19
          </Button>
        </>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[440px] rounded-2xl border-line bg-surface">
          <DialogHeader>
            <DialogTitle className="font-display text-[19px] font-bold text-ink">
              Muddatidan oldin qayta baholash
            </DialogTitle>
            <DialogDescription className="font-body text-[14px] leading-relaxed text-ink-soft">
              Keyingi bepul tahlilingizga {daysLeft} kun qoldi. $19 evaziga bu muddatni
              o'tkazib yuborishingiz mumkin — to'lov to'g'ridan-to'g'ri KAI jamoasi bilan,
              Telegram orqali amalga oshiriladi.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl bg-surface-alt p-4">
            <div className="flex items-center justify-between">
              <span className="font-body text-[14px] text-ink-soft">Muddatidan oldin tahlil</span>
              <span className="font-mono-data text-[16px] font-semibold text-ink">$19</span>
            </div>
            <p className="mt-2 font-body text-[12.5px] leading-relaxed text-ink-faint">
              Telegram'da to'lovni tasdiqlaganingizdan so'ng, jamoamiz hisobingizga
              qo'shimcha tahlil imkoniyatini shaxsan ochib beradi.
            </p>
          </div>

          <DialogFooter>
            <Button asChild className="h-11 w-full rounded-full bg-deepblue font-body text-[14.5px] font-semibold text-white hover:bg-electric">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                <Send className="mr-2 h-4 w-4" />
                Telegram orqali bog'lanish
              </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
