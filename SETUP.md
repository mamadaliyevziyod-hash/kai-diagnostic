# KAI / DECODE — Demo'dan ishga tushirilgan mahsulotgacha

Bu fayl hozirgi holat (claude.ai ichidagi frontend demo) bilan haqiqiy,
jonli mahsulot o'rtasidagi bosqichlarni tavsiflaydi.

## 0. Hozirgi holat

- Kod: React + TypeScript + Tailwind, `kai-landing-source.zip` ichida.
- Ma'lumot: artifact'ning vaqtinchalik `window.storage` xotirasida (faqat
  claude.ai ichida ishlaydi, haqiqiy loyihada ishlamaydi).
- Auth: demo rejimida — kod ekranda ko'rsatiladi, hech qayerga yuborilmaydi.
- To'lov: yo'q — barcha to'lovlar Telegram orqali qo'lda.

---

## 1-bosqich: Supabase loyihasi (baza)

1. https://supabase.com → **New project**. Region: Frankfurt yoki Singapore
   (O'zbekistonga eng yaqinlari).
2. Loyiha yaratilgach: **Project Settings → API** — bu yerdan ikkita narsa kerak:
   - `Project URL`
   - `anon public` kaliti
3. **SQL Editor** ga o'ting, `supabase/schema.sql` faylining butun mazmunini
   joylashtirib, **Run** bosing. Bu `companies` va `assessments` jadvallarini
   va xavfsizlik qoidalarini (RLS) yaratadi.
4. Loyihada:
   ```bash
   npm install @supabase/supabase-js
   cp .env.example .env
   # .env ichiga Project URL va anon key'ni joylashtiring
   ```
5. `src/lib/supabase.ts` allaqachon tayyor — `supabase.from('companies').insert(...)`
   kabi chaqiruvlar shu yerdan ishlaydi.
6. `src/lib/storage.ts` dagi funksiyalarni (`saveCompany`, `getCompany`,
   `listCompanies`, `saveAssessment`, `listAssessments`, `grantExtraUnlock`)
   xuddi shu imzo (signature) bilan Supabase chaqiruvlariga almashtiring —
   qolgan kod (sahifalar) o'zgarishsiz ishlayveradi, chunki ular faqat shu
   funksiyalarni chaqiradi.

**Muhim xavfsizlik eslatmasi:** schema `anon` kalit bilan faqat yozishga
(`insert`) ruxsat beradi, o'qishga emas. Demak, hozirgi Ichki panel (Admin)
kabi "hammasini o'qish" ishi endi **anon key bilan ishlamaydi** — bu ataylab
shunday, chunki aks holda har kim boshqalarning biznes ma'lumotlarini
ko'ra oladi. Admin sahifasi endi kichik bir backend route yoki Supabase
Edge Function orqali, **service role** kaliti bilan (faqat serverda,
brauzerga hech qachon chiqarilmaydi) ishlashi kerak.

---

## 2-bosqich: Tasdiqlash (Email yoki SMS)

### Variant A — Email OTP (Supabase Auth, tayyor funksiya)

```ts
// Kod yuborish:
await supabase.auth.signInWithOtp({ email });

// Kod tekshirish:
await supabase.auth.verifyOtp({ email, token, type: "email" });
```

⚠️ **Muhim moslama:** standart holatda Supabase kod o'rniga "magic link"
(bosiladigan havola) yuboradi. Raqamli kod yuborishi uchun:
- **Authentication → Email Templates → Confirm signup / Magic Link**
  shablonida havola o'rniga `{{ .Token }}` ni qo'ying.
- Standart Supabase email xizmati juda cheklangan (soatiga 2 ta email) —
  productionga chiqishdan oldin **Custom SMTP** ulash kerak (masalan,
  Resend, SendGrid, yoki oddiy Gmail SMTP).

### Variant B — SMS OTP orqali eskiz.uz

Supabase eskiz.uz'ni tayyor provayder sifatida bilmaydi (faqat Twilio/
MessageBird/Vonage tayyor), shuning uchun "Send SMS Hook" orqali ulanadi:

1. https://eskiz.uz da hisob oching, tasdiqlang (faqat yuridik shaxslar
   uchun), balans to'ldiring (1 SMS ≈ 95 so'm).
2. `supabase/functions/eskiz-sms-hook/index.ts` faylini joylang:
   ```bash
   supabase functions deploy eskiz-sms-hook
   supabase secrets set ESKIZ_EMAIL=... ESKIZ_PASSWORD=...
   ```
3. **Authentication → Hooks → Send SMS hook** → yoqing → HTTPS →
   deploy qilingan function URL'ini kiriting.
4. Ishga tushirishdan oldin bu hook'ning aniq so'rov/javob formatini joriy
   Supabase hujjatlaridan tekshirib chiqing — bu qism versiyalar orasida
   o'zgarishi mumkin, function ichidagi format boshlang'ich nuqta xolos.

**Tavsiya:** boshlash uchun Variant A (email) ancha oson va arzon (Supabase
bepul email bilan boshlanadi). Eskiz.uz'ni keyinroq, telefon raqami asosiy
identifikator bo'lishini xohlasangiz qo'shing.

---

## 3-bosqich: Ishga tushirish (Launch)

1. **GitHub**: `kai-landing-source.zip`'ni oching, yangi repo yarating,
   kodni push qiling.
2. **Vercel** (eng oson yo'l): https://vercel.com → **New Project** →
   GitHub repo'ni tanlang → Vercel Vite loyihasini avtomatik taniydi.
   - Environment Variables bo'limiga `.env` dagi ikkala qiymatni qo'shing
     (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
   - Deploy — 1-2 daqiqada `xxx.vercel.app` manzili tayyor bo'ladi.
3. **Domen**: Vercel loyihasida **Settings → Domains** → o'z domeningizni
   (masalan, kai.uz yoki cognit.uz) kiriting, domen provayderingizda
   ko'rsatilgan DNS yozuvlarini qo'shing.
4. To'lov (Payme/Click) va haqiqiy AI tahlilini ulash — bular alohida,
   keyingi bosqich sifatida qoladi.

---

## 4-bosqich: Ichki panel (Admin) va Kirish tizimi

1. `schema-v2.sql`ni qayta ishga tushiring (endi `is_admin` ustuni ham bor —
   `if not exists`/`add column` mantig'i bilan yozilgan, xavfsiz qayta ishga
   tushiriladi) — yoki eski bazangizga qo'lda qo'shing:
   ```sql
   alter table profiles add column if not exists is_admin boolean not null default false;
   ```
2. Admin funksiyasini deploy qiling (qo'shimcha secret kerak emas — Supabase
   `SUPABASE_URL`/`ANON_KEY`/`SERVICE_ROLE_KEY`ni Edge Function'larga
   avtomatik beradi):
   ```bash
   supabase functions deploy admin-api
   ```
3. O'zingizni admin qiling — avval saytda oddiy foydalanuvchi sifatida bir
   marta ro'yxatdan o'ting (profil qatori yaratilishi uchun), keyin SQL
   Editor'da:
   ```sql
   update profiles set is_admin = true where email = 'sizning@emailingiz.com';
   ```
4. Saytda **footer → "Jamoa uchun"** → Ichki panel. Kirmagan bo'lsangiz
   "Kirish" tugmasi chiqadi (oddiy foydalanuvchi login'i bilan bir xil) —
   kirgach, agar `is_admin = true` bo'lsa, barcha kompaniyalar ro'yxati,
   ularning javoblari va "qo'shimcha tahlil berish" tugmasi ko'rinadi.

**Login / parol:** Ro'yxatdan o'tishda (email tasdiqlangandan keyin) parol
o'rnatish taklif qilinadi — ixtiyoriy. O'rnatilsa, keyingi safar
`/login`'da email + parol bilan kirish mumkin; parolni eslay olmasa —
"Kod orqali kiring" tugmasi orqali eski OTP usuliga o'tadi. Ikkalasi ham
bitta haqiqiy Supabase Auth hisobiga olib boradi — alohida "username"
tizimi yo'q, email asosiy identifikator.



1. Supabase schema + `storage.ts`'ni ulash — bu eng katta amaliy foyda beradi
   (haqiqiy, yo'qolmaydigan ma'lumot).
2. Email OTP (Variant A) — tez va arzon.
3. Vercel'ga chiqarish + domen — endi haqiqiy havola bilan odamlarga
   yuborishingiz mumkin.
4. Admin panelni service-role orqali xavfsizlashtirish.
5. SMS (eskiz.uz) — agar telefon raqami email'dan muhimroq bo'lsa.
