import { useState } from "react";
import { ArrowRight, Mail, ShieldCheck, Loader2, KeyRound } from "lucide-react";
import { OnboardingHeader } from "@/components/landing/OnboardingHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigation } from "@/lib/navigation";
import { useAppData } from "@/lib/app-data";
import { useAuth } from "@/lib/auth";
import { updateProfile } from "@/lib/data";
import { supabase } from "@/lib/supabase";

const POSITIONS = ["Asoschi / CEO", "Marketing rahbari", "Operatsion menejer", "Boshqa"];
const MARKETPLACES = ["Uzum Market", "Wildberries", "Yandex Market", "Ozon", "ZoodMall", "Boshqa"];
const REVENUES = ["$10k – $50k / oy", "$50k – $200k / oy", "$200k – $1M / oy", "$1M – $5M / oy", "$5M+ / oy"];
const COUNTRIES = ["O'zbekiston", "Qozog'iston", "Rossiya", "Qirg'iziston", "Boshqa"];

export function RegisterPage() {
  const { navigate } = useNavigation();
  const { registration, setRegistration } = useAppData();
  const { sendOtp, verifyOtp, setPassword: savePassword } = useAuth();
  const [step, setStep] = useState<"form" | "verify" | "password">("form");
  const [enteredCode, setEnteredCode] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const canContinue = registration.name.trim().length > 1 && registration.email.trim().length > 3;

  const sendCode = async () => {
    setSending(true);
    setError("");
    const { error: err } = await sendOtp(registration.email);
    setSending(false);
    if (err) {
      setError(err);
      return;
    }
    setStep("verify");
  };

  const verify = async () => {
    setVerifying(true);
    setError("");
    const { error: authError } = await verifyOtp(registration.email, enteredCode.trim());
    if (authError) {
      setVerifying(false);
      setError("Kod noto'g'ri yoki muddati o'tgan. Qaytadan urinib ko'ring.");
      return;
    }
    // Session now exists — fetch it to get the auth.uid() and save the
    // fields collected on this screen into the freshly auto-created profile row.
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (userId) {
      await updateProfile(userId, {
        full_name: registration.name,
        phone: registration.phone,
        email: registration.email,
        position: registration.position,
        primary_marketplace: registration.marketplace,
        revenue: registration.revenue,
        country: registration.country,
      });
    }
    setVerifying(false);
    setStep("password");
  };

  const finishWithPassword = async () => {
    if (pw.length >= 6) {
      setSavingPw(true);
      await savePassword(pw);
      setSavingPw(false);
    }
    navigate("company-setup");
  };

  if (step === "verify") {
    return (
      <div className="min-h-screen bg-canvas">
        <OnboardingHeader active="register" />
        <main className="mx-auto max-w-[440px] px-6 py-20 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-deepblue-soft">
            <Mail className="h-5 w-5 text-deepblue" strokeWidth={1.75} />
          </span>
          <h1 className="mt-5 font-display text-[24px] font-bold tracking-tight text-ink">
            Emailingizni tasdiqlang
          </h1>
          <p className="mt-2 font-body text-[14.5px] leading-relaxed text-ink-soft">
            <span className="font-medium text-ink">{registration.email}</span> manziliga
            6 xonali tasdiqlash kodi yubordik.
          </p>

          <Input
            value={enteredCode}
            onChange={(e) => {
              setEnteredCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setError("");
            }}
            placeholder="000000"
            className="mt-6 h-14 rounded-[10px] text-center font-mono-data text-[24px] tracking-[0.4em]"
          />
          {error && <p className="mt-2 font-body text-[13px] text-signal-danger">{error}</p>}

          <Button
            onClick={verify}
            disabled={enteredCode.length !== 6 || verifying}
            className="mt-6 h-12 w-full rounded-full bg-deepblue font-body text-[15px] font-semibold text-white hover:bg-electric disabled:opacity-40"
          >
            {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <>
                Tasdiqlash
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </>
            )}
          </Button>
          <button
            onClick={sendCode}
            disabled={sending}
            className="mt-4 font-body text-[13.5px] text-ink-faint hover:text-ink-soft disabled:opacity-50"
          >
            {sending ? "Yuborilmoqda…" : "Kodni qayta yuborish"}
          </button>
        </main>
      </div>
    );
  }

  if (step === "password") {
    return (
      <div className="min-h-screen bg-canvas">
        <OnboardingHeader active="register" />
        <main className="mx-auto max-w-[440px] px-6 py-20 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-deepblue-soft">
            <KeyRound className="h-5 w-5 text-deepblue" strokeWidth={1.75} />
          </span>
          <h1 className="mt-5 font-display text-[24px] font-bold tracking-tight text-ink">
            Parol o'rnating
          </h1>
          <p className="mt-2 font-body text-[14.5px] leading-relaxed text-ink-soft">
            Ixtiyoriy — keyingi safar kod kutmasdan, to'g'ridan-to'g'ri
            email va parol bilan kirishingiz uchun.
          </p>

          <Input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Kamida 6 ta belgi"
            className="mt-6 h-12 rounded-[10px] font-body text-[15px]"
          />

          <Button
            onClick={finishWithPassword}
            disabled={savingPw}
            className="mt-4 h-12 w-full rounded-full bg-deepblue font-body text-[15px] font-semibold text-white hover:bg-electric disabled:opacity-40"
          >
            {savingPw ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <>
                {pw.length >= 6 ? "Parolni saqlash va davom etish" : "O'tkazib yuborish"}
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </>
            )}
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <OnboardingHeader active="register" />

      <main className="mx-auto max-w-[560px] px-6 py-16 lg:py-20">
        <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
          1-qadam
        </span>
        <h1 className="mt-3 font-display text-[30px] font-bold tracking-tight text-ink">
          Boshlaymiz
        </h1>
        <p className="mt-2 font-body text-[15px] text-ink-soft">
          Sizni va biznesingizni biroz tanib olaylik — bu atigi bir necha daqiqa.
        </p>

        <div className="mt-10 space-y-6 rounded-2xl border border-line bg-surface p-7 sm:p-9">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name" className="font-body text-[13.5px] text-ink-soft">
                To'liq ism
              </Label>
              <Input
                id="name"
                value={registration.name}
                onChange={(e) => setRegistration({ name: e.target.value })}
                placeholder="Alisher Karimov"
                className="h-11 rounded-[10px] font-body text-[15px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="font-body text-[13.5px] text-ink-soft">
                Telefon raqam
              </Label>
              <Input
                id="phone"
                type="tel"
                value={registration.phone}
                onChange={(e) => setRegistration({ phone: e.target.value })}
                placeholder="+998 90 123 45 67"
                className="h-11 rounded-[10px] font-body text-[15px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="font-body text-[13.5px] text-ink-soft">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={registration.email}
                onChange={(e) => setRegistration({ email: e.target.value })}
                placeholder="alisher@company.uz"
                className="h-11 rounded-[10px] font-body text-[15px]"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="company" className="font-body text-[13.5px] text-ink-soft">
                Kompaniya nomi
              </Label>
              <Input
                id="company"
                value={registration.company}
                onChange={(e) => setRegistration({ company: e.target.value })}
                placeholder="Masalan, Andalus Trade LLC"
                className="h-11 rounded-[10px] font-body text-[15px]"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-body text-[13.5px] text-ink-soft">Lavozim</Label>
              <Select value={registration.position} onValueChange={(v) => setRegistration({ position: v })}>
                <SelectTrigger className="h-11 rounded-[10px] font-body text-[15px]">
                  <SelectValue placeholder="Tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {POSITIONS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-body text-[13.5px] text-ink-soft">Asosiy marketpleys</Label>
              <Select value={registration.marketplace} onValueChange={(v) => setRegistration({ marketplace: v })}>
                <SelectTrigger className="h-11 rounded-[10px] font-body text-[15px]">
                  <SelectValue placeholder="Tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {MARKETPLACES.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-body text-[13.5px] text-ink-soft">Oylik daromad</Label>
              <Select value={registration.revenue} onValueChange={(v) => setRegistration({ revenue: v })}>
                <SelectTrigger className="h-11 rounded-[10px] font-body text-[15px]">
                  <SelectValue placeholder="Tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {REVENUES.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-body text-[13.5px] text-ink-soft">Davlat</Label>
              <Select value={registration.country} onValueChange={(v) => setRegistration({ country: v })}>
                <SelectTrigger className="h-11 rounded-[10px] font-body text-[15px]">
                  <SelectValue placeholder="Tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            disabled={!canContinue || sending}
            onClick={sendCode}
            className="h-12 w-full rounded-full bg-deepblue font-body text-[15px] font-semibold text-white hover:bg-electric disabled:opacity-40"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="mr-1.5 h-4 w-4" />
                Tasdiqlash kodini olish
              </>
            )}
          </Button>
        </div>

        <p className="mt-5 text-center font-body text-[13px] text-ink-faint">
          Davom etish orqali siz Foydalanish shartlari va Maxfiylik siyosatiga rozilik bildirasiz.
        </p>
        <p className="mt-3 text-center font-body text-[13.5px] text-ink-soft">
          Allaqachon ro'yxatdan o'tganmisiz?{" "}
          <button onClick={() => navigate("login")} className="font-semibold text-electric hover:underline">
            Kirish
          </button>
        </p>
      </main>
    </div>
  );
}
