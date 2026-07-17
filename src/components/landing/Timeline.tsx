const POINTS = [
  {
    time: "15 daq",
    title: "Baholashni to'ldirasiz",
    desc: "Savollar bo'limlarga bo'lingan, javoblar avtomatik saqlanadi — istalgan vaqt to'xtatib, davom ettirasiz.",
  },
  {
    time: "24 soat",
    title: "Hisobot tayyor bo'ladi",
    desc: "AI tahlili yakunlanadi: ustuvorliklar, xavflar va O'sish Xaritasi bilan to'liq hisobot.",
  },
  {
    time: "Har chorak",
    title: "Progress kuzatiladi",
    desc: "Qayta baholanadi, ko'rsatkichlar avvalgi natija bilan solishtiriladi — o'sish real raqamlarda ko'rinadi.",
  },
];

export function Timeline() {
  return (
    <section className="border-t border-line-soft py-24 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="max-w-[560px]">
          <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
            Muddat
          </span>
          <h2 className="mt-3 font-display text-[32px] font-bold leading-tight tracking-tight text-ink lg:text-[38px]">
            Qancha vaqt talab qiladi
          </h2>
        </div>

        <div className="relative mt-16">
          <div className="absolute left-[15px] top-0 h-full w-px bg-line lg:left-0 lg:top-[7px] lg:h-px lg:w-full" />
          <div className="grid gap-10 lg:grid-cols-3 lg:gap-8">
            {POINTS.map((p) => (
              <div key={p.time} className="relative pl-10 lg:pl-0 lg:pt-9">
                <span className="absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 border-electric bg-surface lg:top-0" />
                <span className="font-mono-data text-[15px] font-semibold text-deepblue">
                  {p.time}
                </span>
                <h3 className="mt-2 font-display text-[17px] font-bold text-ink">
                  {p.title}
                </h3>
                <p className="mt-2 font-body text-[14.5px] leading-relaxed text-ink-soft">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
