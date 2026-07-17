export type QuestionType = "single" | "multi";

export interface Question {
  id: string;
  label: string;
  type: QuestionType;
  options: string[];
}

export interface Section {
  id: string;
  title: string;
  icon: string; // lucide icon name, resolved in the component
  questions: Question[];
}

export const SECTIONS: Section[] = [
  {
    id: "business",
    title: "Biznes",
    icon: "Building2",
    questions: [
      { id: "b1", type: "single", label: "Biznesingiz necha yildan beri marketpleyslarda faoliyat yuritmoqda?", options: ["1 yildan kam", "1–2 yil", "2–5 yil", "5 yildan ko'p"] },
      { id: "b2", type: "single", label: "Biznesingiz qanday tashkil etilgan?", options: ["Yakka tartibdagi tadbirkor", "MChJ", "Norasmiylashtirilmagan"] },
      { id: "b3", type: "single", label: "Marketpleys savdosi umumiy daromadingizning necha foizini tashkil qiladi?", options: ["25% gacha", "25–50%", "50–75%", "75–100%"] },
      { id: "b4", type: "single", label: "Mijozlaringiz asosan qaysi hududda joylashgan?", options: ["Toshkent", "Boshqa yirik shaharlar", "Butun O'zbekiston bo'ylab", "Xalqaro"] },
    ],
  },
  {
    id: "finance",
    title: "Moliya",
    icon: "Wallet",
    questions: [
      { id: "f1", type: "single", label: "Sof foyda marjangiz taxminan qancha?", options: ["5% gacha", "5–15%", "15–30%", "30%+"] },
      { id: "f2", type: "single", label: "Moliyaviy hisobotlarni qanday yuritasiz?", options: ["Excel / qo'lda", "Buxgalteriya dasturi", "Maxsus BI tizim", "Yuritmayman"] },
      { id: "f3", type: "single", label: "Naqd pul aylanmasi (cash flow) muammosi tez-tez uchraydimi?", options: ["Doim", "Ba'zan", "Kamdan-kam", "Yo'q"] },
      { id: "f4", type: "single", label: "Kredit yoki investitsiya mablag'idan foydalanasizmi?", options: ["Ha, faol", "Ha, lekin minimal", "Yo'q"] },
    ],
  },
  {
    id: "products",
    title: "Mahsulotlar",
    icon: "Package",
    questions: [
      { id: "p1", type: "single", label: "Eng ko'p sotiladigan 3 ta mahsulot umumiy savdoning necha foizini beradi?", options: ["20% gacha", "20–50%", "50–80%", "80%+"] },
      { id: "p2", type: "single", label: "Yangi mahsulotni qanchalik tez-tez qo'shasiz?", options: ["Har hafta", "Har oy", "Har chorak", "Kamdan-kam"] },
      { id: "p3", type: "single", label: "Mahsulot kartochkalarida professional foto/video bormi?", options: ["Barchasida", "Ko'pchiligida", "Ozida", "Deyarli yo'q"] },
      { id: "p4", type: "single", label: "O'rtacha chek (AOV) qancha?", options: ["$10 gacha", "$10–30", "$30–100", "$100+"] },
    ],
  },
  {
    id: "marketplace",
    title: "Marketpleys",
    icon: "Store",
    questions: [
      { id: "mp1", type: "single", label: "Nechta marketpleysda faol sotasiz?", options: ["1 ta", "2 ta", "3 ta", "4 tadan ko'p"] },
      { id: "mp2", type: "single", label: "Marketpleys komissiyasidan keyingi sof marjani hisoblab turasizmi?", options: ["Har mahsulot uchun", "Umumiy holda", "Yo'q"] },
      { id: "mp3", type: "single", label: "Marketpleysdagi reyting/baho ko'rsatkichingiz qancha?", options: ["4.8+", "4.5–4.8", "4.0–4.5", "4.0 dan past"] },
      { id: "mp4", type: "single", label: "Marketpleys qoida buzilishi yoki bloklanish holati bo'lganmi?", options: ["Yo'q, hech qachon", "Bir marta bo'lgan", "Tez-tez bo'ladi"] },
    ],
  },
  {
    id: "marketing",
    title: "Marketing",
    icon: "Megaphone",
    questions: [
      { id: "mk1", type: "single", label: "Marketingga oylik byudjetning necha foizini ajratasiz?", options: ["5% gacha", "5–15%", "15–30%", "30%+"] },
      { id: "mk2", type: "single", label: "Brendingiz uchun kontent strategiyasi bormi?", options: ["Ha, aniq reja bilan", "Vaqti-vaqti bilan", "Yo'q"] },
      { id: "mk3", type: "single", label: "Mijozlar bazasini (email/Telegram/telefon) yuritasizmi?", options: ["Ha, faol ishlatiladi", "Bor, lekin ishlatilmaydi", "Yo'q"] },
    ],
  },
  {
    id: "seo",
    title: "SEO",
    icon: "Search",
    questions: [
      { id: "s1", type: "single", label: "Mahsulot sarlavha va tavsiflarini kalit so'zlar bo'yicha optimallashtirasizmi?", options: ["Doimiy", "Ba'zan", "Yo'q"] },
      { id: "s2", type: "single", label: "Raqobatchilaringizning SEO holatini kuzatib borasizmi?", options: ["Ha, muntazam", "Kamdan-kam", "Yo'q"] },
      { id: "s3", type: "single", label: "Organik (pullik bo'lmagan) qidiruvdan tushayotgan savdo ulushi qancha?", options: ["50%+", "25–50%", "10–25%", "10% dan kam"] },
    ],
  },
  {
    id: "advertising",
    title: "Reklama",
    icon: "Target",
    questions: [
      { id: "a1", type: "single", label: "Reklama xarajatining savdoga nisbati (ACOS/DRR) qancha?", options: ["10% gacha", "10–20%", "20–35%", "35%+ yoki bilmayman"] },
      { id: "a2", type: "single", label: "Reklama kampaniyalarini kim boshqaradi?", options: ["Ichki mutaxassis", "Agentlik", "O'zim", "Boshqarilmaydi"] },
      { id: "a3", type: "single", label: "Kreativ/bannerlarni qanchalik tez-tez yangilaysiz?", options: ["Muntazam", "Kamdan-kam", "Hech qachon"] },
    ],
  },
  {
    id: "operations",
    title: "Operatsiyalar",
    icon: "Settings2",
    questions: [
      { id: "o1", type: "single", label: "Buyurtmalarni qayta ishlash vaqti o'rtacha qancha?", options: ["24 soatgacha", "1–2 kun", "3–5 kun", "5 kundan ko'p"] },
      { id: "o2", type: "single", label: "Qaytarish (vozvrat) darajasi qancha?", options: ["5% gacha", "5–10%", "10–20%", "20%+"] },
      { id: "o3", type: "single", label: "Jarayonlar qanday boshqariladi?", options: ["Maxsus dastur", "Excel jadvallar", "Xotira / qog'oz"] },
      { id: "o4", type: "single", label: "Mijozning savoliga javob berish tezligi qanday?", options: ["1 soat ichida", "Bir kun ichida", "Bir necha kunda"] },
    ],
  },
  {
    id: "logistics",
    title: "Logistika",
    icon: "Truck",
    questions: [
      { id: "l1", type: "single", label: "Yetkazib berish vaqti o'rtacha necha kun?", options: ["1–2 kun", "3–5 kun", "6–10 kun", "10 kundan ko'p"] },
      { id: "l2", type: "single", label: "Logistika xarajati sotuv narxining necha foizini tashkil qiladi?", options: ["10% gacha", "10–20%", "20–30%", "30%+"] },
      { id: "l3", type: "single", label: "Bir nechta hududiy ombordan foydalanasizmi?", options: ["Ha", "Yo'q, faqat bitta"] },
    ],
  },
  {
    id: "inventory",
    title: "Ombor",
    icon: "Boxes",
    questions: [
      { id: "i1", type: "single", label: "Ombordagi mahsulot yiliga necha marta aylanadi?", options: ["6+ marta", "3–6 marta", "1–3 marta", "1 martadan kam"] },
      { id: "i2", type: "single", label: "Stok tugashi (out-of-stock) muammosi tez-tez bo'ladimi?", options: ["Doim", "Ba'zan", "Kamdan-kam"] },
      { id: "i3", type: "single", label: "Sotilmay qolgan / eskirgan tovar ulushi qancha?", options: ["5% gacha", "5–15%", "15–30%", "30%+"] },
    ],
  },
  {
    id: "team",
    title: "Jamoa",
    icon: "Users",
    questions: [
      { id: "t1", type: "single", label: "Marketpleys yo'nalishida nechta shtatdagi xodim ishlaydi?", options: ["1", "2–3", "4–10", "10 dan ko'p"] },
      { id: "t2", type: "single", label: "Jamoada kim uchun aniq KPI/maqsadlar belgilangan?", options: ["Barcha uchun", "Faqat rahbariyat", "Yo'q"] },
      { id: "t3", type: "single", label: "Xodimlar aylanmasi (turnover) qanday?", options: ["Past", "O'rtacha", "Yuqori"] },
    ],
  },
  {
    id: "growth",
    title: "O'sish",
    icon: "TrendingUp",
    questions: [
      { id: "g1", type: "single", label: "So'nggi 12 oyda savdo hajmi qanday o'zgardi?", options: ["50%+ o'sdi", "10–50% o'sdi", "O'zgarmadi", "Pasaydi"] },
      { id: "g2", type: "single", label: "O'sishga eng ko'p nima to'sqinlik qilyapti?", options: ["Byudjet", "Vaqt / resurs", "Bilim / strategiya", "Raqobat"] },
      { id: "g3", type: "single", label: "Yangi marketpleys yoki hududga chiqishni rejalashtiryapsizmi?", options: ["Ha, aniq reja bor", "Ko'rib chiqyapmiz", "Yo'q"] },
    ],
  },
  {
    id: "goals",
    title: "Maqsadlar",
    icon: "Flag",
    questions: [
      { id: "gl1", type: "single", label: "Keyingi 90 kun uchun eng muhim maqsadingiz nima?", options: ["Savdoni oshirish", "Marjani yaxshilash", "Yangi bozorga chiqish", "Jarayonlarni tizimlashtirish"] },
      { id: "gl2", type: "single", label: "6 oy ichida qaysi ko'rsatkichni eng ko'p yaxshilashni xohlaysiz?", options: ["Daromad", "Foyda", "Marketpleys reytingi", "Operatsion samaradorlik"] },
      { id: "gl3", type: "single", label: "Ushbu maqsadlarga kim mas'ul?", options: ["Men shaxsan", "Jamoa a'zosi", "Hali belgilanmagan"] },
    ],
  },
  {
    id: "problems",
    title: "Muammolar",
    icon: "AlertTriangle",
    questions: [
      { id: "pr1", type: "single", label: "Hozirgi eng katta og'riqli nuqtangiz nima?", options: ["Past marja", "Reklama narxi qimmat", "Ombor / logistika", "Vaqt yetishmasligi", "Raqobat"] },
      { id: "pr2", type: "single", label: "Ushbu muammo qachondan beri davom etyapti?", options: ["1 oydan kam", "1–6 oy", "6 oydan ko'p"] },
      { id: "pr3", type: "single", label: "Buni hal qilish uchun avval nima qilib ko'rgansiz?", options: ["Hech narsa", "O'zim urinib ko'rdim", "Konsultant / agentlik jalb qildim"] },
    ],
  },
  {
    id: "strategy",
    title: "Strategiya",
    icon: "Compass",
    questions: [
      { id: "st1", type: "single", label: "Biznesingiz uchun yozma strategik reja bormi?", options: ["Ha, batafsil", "Umumiy tasavvur bor", "Yo'q"] },
      { id: "st2", type: "single", label: "Raqobatchilaringizni qanchalik yaqindan kuzatib borasiz?", options: ["Muntazam tahlil qilaman", "Vaqti-vaqti bilan", "Kuzatmayman"] },
      { id: "st3", type: "single", label: "Tashqi maslahat/konsultatsiyadan foydalanganmisiz?", options: ["Ha, muntazam", "Bir marta", "Hech qachon"] },
    ],
  },
];

export const TOTAL_QUESTIONS = SECTIONS.reduce((sum, s) => sum + s.questions.length, 0);
