import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "Baholash qancha vaqt oladi?",
    a: "O'rtacha 15–20 daqiqa. Istalgan vaqt to'xtatib, keyinroq davom ettirishingiz mumkin — barcha javoblar avtomatik saqlanadi.",
  },
  {
    q: "Ma'lumotlarim xavfsizmi?",
    a: "Ha. Barcha ma'lumotlar shifrlangan holda saqlanadi va faqat sizning shaxsiy hisobotingizni tayyorlash uchun ishlatiladi.",
  },
  {
    q: "AI tahlili qanchalik aniq?",
    a: "AI tizimi javoblaringizni DECODE metodologiyasi asosida tahlil qilib, konsalting darajasidagi hisobot yaratadi. Yakuniy qarorlar har doim sizning qo'lingizda qoladi.",
  },
  {
    q: "Konsultatsiya majburiymi?",
    a: "Yo'q. Hisobot va Dashboard mustaqil foydalanish uchun to'liq yetarli. Konsultatsiya — xohlaganlar uchun ixtiyoriy qo'shimcha xizmat.",
  },
  {
    q: "Narxi qancha?",
    a: "Narxlar biznesingiz hajmi va tanlangan paketga qarab belgilanadi. Ro'yxatdan o'tish jarayonida sizga mos variant taklif qilinadi.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="border-t border-line-soft py-24 lg:py-28">
      <div className="mx-auto max-w-[860px] px-6 lg:px-8">
        <div className="text-center">
          <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
            Savollar
          </span>
          <h2 className="mt-3 font-display text-[32px] font-bold leading-tight tracking-tight text-ink lg:text-[38px]">
            Ko'p so'raladigan savollar
          </h2>
        </div>

        <Accordion type="single" collapsible className="mt-14 w-full">
          {FAQS.map((item, i) => (
            <AccordionItem
              key={item.q}
              value={`item-${i}`}
              className="border-line-soft py-1.5"
            >
              <AccordionTrigger className="font-display text-[16px] font-semibold text-ink hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="font-body text-[14.5px] leading-relaxed text-ink-soft">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
