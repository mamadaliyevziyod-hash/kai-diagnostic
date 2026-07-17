import { logoNavy as logoMark } from "@/assets/brand/logoData";
import { useNavigation } from "@/lib/navigation";

export function DashboardHeader({ company }: { company: string }) {
  const { navigate } = useNavigation();
  return (
    <header className="sticky top-0 z-40 border-b border-line-soft bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-6 lg:px-8">
        <button onClick={() => navigate("landing")} className="flex items-center gap-2">
          <img src={logoMark} alt="KAI" className="h-6 w-6" />
          <span className="font-display text-[15px] font-bold tracking-tight text-ink">KAI</span>
        </button>

        <div className="flex items-center gap-3 rounded-full border border-line bg-surface px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-signal-success" />
          <span className="font-body text-[13px] font-medium text-ink-soft">{company}</span>
        </div>
      </div>
    </header>
  );
}
