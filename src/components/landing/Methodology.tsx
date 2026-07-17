const STEPS = [
  {
    n: "01",
    title: "Baholash",
    desc: "15 yo'nalish bo'yicha tuzilgan savollar: moliya, marketing, SEO, logistika, jamoa va boshqalar.",
  },
  {
    n: "02",
    title: "AI Tahlili",
    desc: "Javoblaringiz DECODE metodologiyasi asosida, konsalting darajasida tahlil qilinadi.",
  },
  {
    n: "03",
    title: "Hisobot",
    desc: "Muammolar, imkoniyatlar va yashirin xavflarni aniq ko'rsatadigan professional hisobot.",
  },
  {
    n: "04",
    title: "Kuzatuv",
    desc: "Har chorakda qayta baholanadi — natijalar avvalgisi bilan solishtirib boriladi.",
  },
];

export function Methodology() {
  return (
    <section id="metodologiya" className="py-24 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="max-w-[600px]">
          <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
            Metodologiya
          </span>
          <h2 className="mt-3 font-display text-[32px] font-bold leading-tight tracking-tight text-ink lg:text-[38px]">
            DECODE qanday ishlaydi
          </h2>
          <p className="mt-4 font-body text-[16px] leading-relaxed text-ink-soft">
            50 dan ortiq chuqur savolni, biznesingiz uchun aniq va
            ustuvorlashtirilgan strategiyaga aylantiruvchi tizimli yondashuv.
          </p>
        </div>

        <div id="jarayon" className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="pointer-events-none absolute left-0 right-0 top-[13px] hidden h-px bg-line lg:block" />
          {STEPS.map((step) => (
            <div key={step.n} className="relative">
              <span className="font-mono-data text-[13px] font-semibold text-electric">
                {step.n}
              </span>
              <div className="mt-3 h-px w-8 bg-line lg:hidden" />
              <h3 className="mt-4 font-display text-[18px] font-bold text-ink">
                {step.title}
              </h3>
              <p className="mt-2 font-body text-[14.5px] leading-relaxed text-ink-soft">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
