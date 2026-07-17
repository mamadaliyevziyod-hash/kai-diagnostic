import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { logoWhite as logoMark } from "@/assets/brand/logoData";
import { useNavigation } from "@/lib/navigation";

export function Footer() {
  const { navigate } = useNavigation();
  return (
    <footer className="bg-deepblue">
      <div className="mx-auto max-w-[1240px] px-6 py-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-10 border-b border-white/10 pb-16 lg:flex-row lg:items-end">
          <div>
            <h2 className="max-w-[440px] font-display text-[28px] font-bold leading-tight text-white lg:text-[32px]">
              Biznesingizdagi yashirin imkoniyatlarni ko'rishga tayyormisiz?
            </h2>
            <p className="mt-3 max-w-[440px] font-body text-[15px] text-white/60">
              Baholashni hoziroq boshlang — birinchi natijani 24 soat ichida ko'rasiz.
            </p>
          </div>
          <Button
            onClick={() => navigate("register")}
            className="h-13 shrink-0 rounded-full bg-white px-7 py-3.5 font-body text-[15px] font-semibold text-deepblue hover:bg-electric hover:text-white"
          >
            Baholashni boshlash
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-col items-start justify-between gap-8 pt-12 md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <img src={logoMark} alt="KAI" className="h-8 w-8" />
            <div>
              <p className="font-display text-[15px] font-bold text-white">KAI</p>
              <p className="font-body text-[12px] text-white/50">Marketplace Intellekt Platformasi</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-x-7 gap-y-2">
            <a href="#metodologiya" className="font-body text-[13.5px] text-white/60 hover:text-white">
              Metodologiya
            </a>
            <a href="#faq" className="font-body text-[13.5px] text-white/60 hover:text-white">
              Savollar
            </a>
            <span className="font-body text-[13.5px] text-white/40">
              DECODE metodologiyasi asosida
            </span>
            <button onClick={() => navigate("admin")} className="font-body text-[12px] text-white/25 hover:text-white/50">
              Jamoa uchun
            </button>
          </nav>

          <p className="font-body text-[13px] text-white/40">
            KAI — COGNIT mahsuloti. © 2026 COGNIT.
          </p>
        </div>
      </div>
    </footer>
  );
}
