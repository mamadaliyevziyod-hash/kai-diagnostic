import { Quote } from "lucide-react";

const SLOTS = [
  { role: "Uzum sotuvchisi", cat: "Oziq-ovqat kategoriyasi" },
  { role: "Wildberries sotuvchisi", cat: "Kiyim-kechak kategoriyasi" },
  { role: "Yandex Market sotuvchisi", cat: "Maishiy texnika kategoriyasi" },
];

export function Testimonials() {
  return (
    <section className="border-t border-line-soft bg-surface-alt/60 py-24 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="max-w-[600px]">
          <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
            Mijozlar
          </span>
          <h2 className="mt-3 font-display text-[32px] font-bold leading-tight tracking-tight text-ink lg:text-[38px]">
            Mijozlarimiz fikri
          </h2>
          <p className="mt-4 font-body text-[16px] leading-relaxed text-ink-soft">
            Biz hali yo'lning boshida turibmiz — birinchi mijozlarimizning
            natijalari va fikrlari tez orada shu yerda joylashadi.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {SLOTS.map((slot) => (
            <div
              key={slot.role}
              className="rounded-2xl border border-dashed border-line bg-surface/60 p-8"
            >
              <Quote className="h-5 w-5 text-ink-faint" strokeWidth={1.75} />
              <p className="mt-5 font-body text-[14.5px] leading-relaxed text-ink-faint">
                Fikr tez orada qo'shiladi.
              </p>
              <div className="mt-6 border-t border-line-soft pt-4">
                <p className="font-body text-[13.5px] font-semibold text-ink-soft">
                  {slot.role}
                </p>
                <p className="font-body text-[13px] text-ink-faint">{slot.cat}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
