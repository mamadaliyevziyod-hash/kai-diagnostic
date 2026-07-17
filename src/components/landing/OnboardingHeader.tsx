import { logoNavy as logoMark } from "@/assets/brand/logoData";
import { useNavigation } from "@/lib/navigation";

const STEPS = [
  { key: "register", label: "Ro'yxatdan o'tish" },
  { key: "company-setup", label: "Kompaniya" },
  { key: "assessment", label: "Baholash" },
] as const;

export function OnboardingHeader({ active }: { active: (typeof STEPS)[number]["key"] }) {
  const { navigate } = useNavigation();
  const activeIndex = STEPS.findIndex((s) => s.key === active);

  return (
    <header className="border-b border-line-soft">
      <div className="mx-auto flex h-16 max-w-[720px] items-center justify-between px-6">
        <button onClick={() => navigate("landing")} className="flex items-center gap-2">
          <img src={logoMark} alt="KAI" className="h-6 w-6" />
          <span className="font-display text-[15px] font-bold tracking-tight text-ink">KAI</span>
        </button>

        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  i <= activeIndex ? "bg-electric" : "bg-line"
                }`}
              />
              <span
                className={`hidden font-body text-[12.5px] sm:block ${
                  i === activeIndex ? "font-semibold text-ink" : "text-ink-faint"
                }`}
              >
                {s.label}
              </span>
              {i < STEPS.length - 1 && <span className="mx-1 h-px w-4 bg-line" />}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
