import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigation } from "@/lib/navigation";

const NODES = [
  { label: "SEO", x: 50, y: 6 },
  { label: "Marketing", x: 87, y: 25 },
  { label: "Reklama", x: 87, y: 68 },
  { label: "Ombor", x: 50, y: 90 },
  { label: "Logistika", x: 13, y: 68 },
  { label: "Moliya", x: 13, y: 25 },
];

const CENTER = { x: 50, y: 47 };

function shrink(from: { x: number; y: number }, to: { x: number; y: number }, amount: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  const ratio = (len - amount) / len;
  return { x: from.x + dx * ratio, y: from.y + dy * ratio };
}

function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[440px]">
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {NODES.map((n) => {
          const end = shrink(CENTER, n, 9);
          const start = shrink(n, CENTER, 7);
          return (
            <line
              key={n.label}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="#D8DEEA"
              strokeWidth="0.5"
            />
          );
        })}
      </svg>

      {NODES.map((n) => (
        <div
          key={n.label}
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 font-body text-[11.5px] font-semibold text-ink-soft shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
        >
          {n.label}
        </div>
      ))}

      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-[7px] shadow-[0_20px_40px_-16px_rgba(14,42,82,0.35)]"
        style={{
          left: `${CENTER.x}%`,
          top: `${CENTER.y}%`,
          width: "44%",
          background: "conic-gradient(#2451FF 0% 74%, #E7E9EE 74% 100%)",
        }}
      >
        <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-surface text-center">
          <span className="font-mono-data text-[13px] font-medium uppercase tracking-wide text-ink-faint">
            Salomatlik
          </span>
          <span className="font-mono-data text-[42px] font-semibold leading-none text-deepblue">
            74
          </span>
          <span className="mt-1 font-body text-[11px] text-ink-faint">/ 100 ball</span>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const { navigate } = useNavigation();
  return (
    <section id="top" className="relative overflow-hidden pt-16 lg:pt-20">
      <div className="mx-auto grid max-w-[1240px] items-center gap-16 px-6 pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:pb-32">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-electric" />
            <span className="font-body text-[13px] font-medium text-ink-soft">
              Marketplace Intellekt Platformasi
            </span>
          </div>

          <h1 className="mt-7 font-display text-[38px] font-extrabold leading-[1.12] tracking-tight text-ink sm:text-[46px] lg:text-[52px]">
            Oyiga $1 mlndan ortiq daromad qilsangiz ham,{" "}
            <span className="text-electric">hali ochilmagan o'sish imkoniyatlari</span>{" "}
            bor.
          </h1>

          <p className="mt-6 max-w-[520px] font-body text-[17px] leading-relaxed text-ink-soft">
            DECODE baholovidan o'ting va marketpleysdagi biznesingiz uchun
            shaxsan sizga moslashtirilgan O'sish Xaritasini oling — 15
            yo'nalish, 50 dan ortiq savol, konsalting darajasidagi tahlil.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button
              onClick={() => navigate("register")}
              className="h-13 group rounded-full bg-deepblue px-7 py-3.5 font-body text-[15px] font-semibold text-white hover:bg-electric"
            >
              Baholashni boshlash
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
            <span className="font-body text-[13.5px] text-ink-faint">
              ~15 daqiqa &nbsp;•&nbsp; Bepul boshlanadi &nbsp;•&nbsp; Istalgan vaqt davom ettiring
            </span>
          </div>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}
