import { useState } from "react";
import { ArrowRight, Loader2, LogIn, Mail } from "lucide-react";
import { OnboardingHeader } from "@/components/landing/OnboardingHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigation } from "@/lib/navigation";
import { useAuth } from "@/lib/auth";

export function LoginPage() {
  const { navigate } = useNavigation();
  const { signInWithPassword, sendOtp, verifyOtp } = useAuth();
  const [mode, setMode] = useState<"password" | "otp-request" | "otp-verify">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loginWithPassword = async () => {
    setLoading(true);
    setError("");
    const { error: err } = await signInWithPassword(email, password);
    setLoading(false);
    if (err) {
      setError("Email yoki parol noto'g'ri.");
      return;
    }
    navigate("dashboard");
  };

  const requestCode = async () => {
    setLoading(true);
    setError("");
    const { error: err } = await sendOtp(email);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    setMode("otp-verify");
  };

  const verifyCode = async () => {
    setLoading(true);
    setError("");
    const { error: err } = await verifyOtp(email, code.trim());
    setLoading(false);
    if (err) {
      setError("Kod noto'g'ri yoki muddati o'tgan.");
      return;
    }
    navigate("dashboard");
  };

  return (
    <div className="min-h-screen bg-canvas">
      <OnboardingHeader active="register" />
      <main className="mx-auto max-w-[420px] px-6 py-20">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-deepblue-soft">
          <LogIn className="h-5 w-5 text-deepblue" strokeWidth={1.75} />
        </span>
        <h1 className="mt-5 text-center font-display text-[26px] font-bold tracking-tight text-ink">
          Kirish
        </h1>

        {mode === "password" && (
          <div className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="login-email" className="font-body text-[13.5px] text-ink-soft">Email</Label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alisher@company.uz"
                className="h-11 rounded-[10px] font-body text-[15px]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-pw" className="font-body text-[13.5px] text-ink-soft">Parol</Label>
              <Input
                id="login-pw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 rounded-[10px] font-body text-[15px]"
              />
            </div>
            {error && <p className="font-body text-[13px] text-signal-danger">{error}</p>}
            <Button
              onClick={loginWithPassword}
              disabled={loading || !email || !password}
              className="h-12 w-full rounded-full bg-deepblue font-body text-[15px] font-semibold text-white hover:bg-electric disabled:opacity-40"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <>Kirish <ArrowRight className="ml-1.5 h-4 w-4" /></>
              )}
            </Button>
            <button
              onClick={() => { setMode("otp-request"); setError(""); }}
              className="w-full text-center font-body text-[13.5px] text-ink-faint hover:text-ink-soft"
            >
              Parolni unutdingizmi? Kod orqali kiring
            </button>
          </div>
        )}

        {mode === "otp-request" && (
          <div className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="otp-email" className="font-body text-[13.5px] text-ink-soft">Email</Label>
              <Input
                id="otp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alisher@company.uz"
                className="h-11 rounded-[10px] font-body text-[15px]"
              />
            </div>
            {error && <p className="font-body text-[13px] text-signal-danger">{error}</p>}
            <Button
              onClick={requestCode}
              disabled={loading || !email}
              className="h-12 w-full rounded-full bg-deepblue font-body text-[15px] font-semibold text-white hover:bg-electric disabled:opacity-40"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <><Mail className="mr-1.5 h-4 w-4" /> Kodni yuborish</>
              )}
            </Button>
            <button
              onClick={() => { setMode("password"); setError(""); }}
              className="w-full text-center font-body text-[13.5px] text-ink-faint hover:text-ink-soft"
            >
              ← Parol bilan kirishga qaytish
            </button>
          </div>
        )}

        {mode === "otp-verify" && (
          <div className="mt-8 space-y-5 text-center">
            <p className="font-body text-[14.5px] leading-relaxed text-ink-soft">
              <span className="font-medium text-ink">{email}</span> manziliga
              6 xonali kod yubordik.
            </p>
            <Input
              value={code}
              onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }}
              placeholder="000000"
              className="h-14 rounded-[10px] text-center font-mono-data text-[24px] tracking-[0.4em]"
            />
            {error && <p className="font-body text-[13px] text-signal-danger">{error}</p>}
            <Button
              onClick={verifyCode}
              disabled={loading || code.length !== 6}
              className="h-12 w-full rounded-full bg-deepblue font-body text-[15px] font-semibold text-white hover:bg-electric disabled:opacity-40"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Tasdiqlash"}
            </Button>
          </div>
        )}

        <p className="mt-8 text-center font-body text-[13.5px] text-ink-soft">
          Hisobingiz yo'qmi?{" "}
          <button onClick={() => navigate("register")} className="font-semibold text-electric hover:underline">
            Ro'yxatdan o'tish
          </button>
        </p>
      </main>
    </div>
  );
}
