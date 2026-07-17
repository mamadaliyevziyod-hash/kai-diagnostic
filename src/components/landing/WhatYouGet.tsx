import { Compass, Radar, Route } from "lucide-react";

const ITEMS = [
  {
    icon: Compass,
    title: "O'sish Xaritasi",
    en: "Growth Blueprint",
    desc: "Biznesingizning barcha yo'nalishlari — moliyadan marketingga — bo'yicha ustuvorlashtirilgan, amaliy strategik reja.",
  },
  {
    icon: Radar,
    title: "Foyda Yo'qotish Tahlili",
    en: "Profit Leak Analysis",
    desc: "Ombordan reklama byudjetigacha — qayerda va nima sababdan pul yo'qotayotganingizni aniq raqamlarda ko'rsatadi.",
  },
  {
    icon: Route,
    title: "90 Kunlik O'sish Rejasi",
    en: "90-Day Growth Roadmap",
    desc: "Keyingi chorak uchun aniq harakatlar ketma-ketligi: nimani, qachon va nima uchun qilish kerakligi.",
  },
];

export function WhatYouGet() {
  return (
    <section className="border-t border-line-soft bg-surface-alt/60 py-24 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="max-w-[560px]">
          <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
            Natija
          </span>
          <h2 className="mt-3 font-display text-[32px] font-bold leading-tight tracking-tight text-ink lg:text-[38px]">
            Nimalarga ega bo'lasiz
          </h2>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {ITEMS.map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl border border-line bg-surface p-8 transition-shadow hover:shadow-[0_16px_40px_-20px_rgba(14,42,82,0.25)]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-deepblue-soft">
                <item.icon className="h-5 w-5 text-deepblue" strokeWidth={1.75} />
              </div>
              <h3 className="mt-6 font-display text-[19px] font-bold text-ink">
                {item.title}
              </h3>
              <p className="mt-2.5 font-body text-[14.5px] leading-relaxed text-ink-soft">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
