import { Button } from "@/components/ui/button";
import { logoNavy as logoMark } from "@/assets/brand/logoData";
import { useNavigation } from "@/lib/navigation";

export function Nav() {
  const { navigate } = useNavigation();
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6 lg:px-8">
        <button onClick={() => navigate("landing")} className="flex items-center gap-2">
          <img src={logoMark} alt="KAI" className="h-7 w-7" />
          <span className="font-display text-[17px] font-bold tracking-tight text-ink">
            KAI
          </span>
        </button>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#metodologiya" className="font-body text-[14.5px] text-ink-soft transition-colors hover:text-ink">
            Metodologiya
          </a>
          <a href="#jarayon" className="font-body text-[14.5px] text-ink-soft transition-colors hover:text-ink">
            Qanday ishlaydi
          </a>
          <a href="#faq" className="font-body text-[14.5px] text-ink-soft transition-colors hover:text-ink">
            Savollar
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a href="#faq" onClick={(e) => { e.preventDefault(); navigate("login"); }} className="hidden font-body text-[14.5px] text-ink-soft transition-colors hover:text-ink sm:block">
            Kirish
          </a>
          <Button
            onClick={() => navigate("register")}
            className="h-10 rounded-full bg-deepblue px-5 font-body text-[14px] font-semibold text-white hover:bg-electric"
          >
            Baholashni boshlash
          </Button>
        </div>
      </div>
    </header>
  );
}
