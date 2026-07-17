// Supabase Edge Function: generate-report
//
// Called via  supabase.functions.invoke("generate-report", { body: { diagnosisId } })
// after a user finishes the assessment. Runs SERVER-SIDE only, using the
// service role key -- this is the one place the OpenAI key and unrestricted
// DB access are allowed to live. Never move this logic into the browser.
//
// Setup:
//   supabase functions deploy generate-report
//   supabase secrets set OPENAI_API_KEY=sk-...
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const QUESTION_LABELS: Record<string, string> = {
  "b1": "Biznesingiz necha yildan beri marketpleyslarda faoliyat yuritmoqda?",
  "b2": "Biznesingiz qanday tashkil etilgan?",
  "b3": "Marketpleys savdosi umumiy daromadingizning necha foizini tashkil qiladi?",
  "b4": "Mijozlaringiz asosan qaysi hududda joylashgan?",
  "f1": "Sof foyda marjangiz taxminan qancha?",
  "f2": "Moliyaviy hisobotlarni qanday yuritasiz?",
  "f3": "Naqd pul aylanmasi (cash flow) muammosi tez-tez uchraydimi?",
  "f4": "Kredit yoki investitsiya mablag'idan foydalanasizmi?",
  "p1": "Eng ko'p sotiladigan 3 ta mahsulot umumiy savdoning necha foizini beradi?",
  "p2": "Yangi mahsulotni qanchalik tez-tez qo'shasiz?",
  "p3": "Mahsulot kartochkalarida professional foto/video bormi?",
  "p4": "O'rtacha chek (AOV) qancha?",
  "mp1": "Nechta marketpleysda faol sotasiz?",
  "mp2": "Marketpleys komissiyasidan keyingi sof marjani hisoblab turasizmi?",
  "mp3": "Marketpleysdagi reyting/baho ko'rsatkichingiz qancha?",
  "mp4": "Marketpleys qoida buzilishi yoki bloklanish holati bo'lganmi?",
  "mk1": "Marketingga oylik byudjetning necha foizini ajratasiz?",
  "mk2": "Brendingiz uchun kontent strategiyasi bormi?",
  "mk3": "Mijozlar bazasini (email/Telegram/telefon) yuritasizmi?",
  "s1": "Mahsulot sarlavha va tavsiflarini kalit so'zlar bo'yicha optimallashtirasizmi?",
  "s2": "Raqobatchilaringizning SEO holatini kuzatib borasizmi?",
  "s3": "Organik (pullik bo'lmagan) qidiruvdan tushayotgan savdo ulushi qancha?",
  "a1": "Reklama xarajatining savdoga nisbati (ACOS/DRR) qancha?",
  "a2": "Reklama kampaniyalarini kim boshqaradi?",
  "a3": "Kreativ/bannerlarni qanchalik tez-tez yangilaysiz?",
  "o1": "Buyurtmalarni qayta ishlash vaqti o'rtacha qancha?",
  "o2": "Qaytarish (vozvrat) darajasi qancha?",
  "o3": "Jarayonlar qanday boshqariladi?",
  "o4": "Mijozning savoliga javob berish tezligi qanday?",
  "l1": "Yetkazib berish vaqti o'rtacha necha kun?",
  "l2": "Logistika xarajati sotuv narxining necha foizini tashkil qiladi?",
  "l3": "Bir nechta hududiy ombordan foydalanasizmi?",
  "i1": "Ombordagi mahsulot yiliga necha marta aylanadi?",
  "i2": "Stok tugashi (out-of-stock) muammosi tez-tez bo'ladimi?",
  "i3": "Sotilmay qolgan / eskirgan tovar ulushi qancha?",
  "t1": "Marketpleys yo'nalishida nechta shtatdagi xodim ishlaydi?",
  "t2": "Jamoada kim uchun aniq KPI/maqsadlar belgilangan?",
  "t3": "Xodimlar aylanmasi (turnover) qanday?",
  "g1": "So'nggi 12 oyda savdo hajmi qanday o'zgardi?",
  "g2": "O'sishga eng ko'p nima to'sqinlik qilyapti?",
  "g3": "Yangi marketpleys yoki hududga chiqishni rejalashtiryapsizmi?",
  "gl1": "Keyingi 90 kun uchun eng muhim maqsadingiz nima?",
  "gl2": "6 oy ichida qaysi ko'rsatkichni eng ko'p yaxshilashni xohlaysiz?",
  "gl3": "Ushbu maqsadlarga kim mas'ul?",
  "pr1": "Hozirgi eng katta og'riqli nuqtangiz nima?",
  "pr2": "Ushbu muammo qachondan beri davom etyapti?",
  "pr3": "Buni hal qilish uchun avval nima qilib ko'rgansiz?",
  "st1": "Biznesingiz uchun yozma strategik reja bormi?",
  "st2": "Raqobatchilaringizni qanchalik yaqindan kuzatib borasiz?",
  "st3": "Tashqi maslahat/konsultatsiyadan foydalanganmisiz?",
};

const SECTION_LABELS: Record<string, string> = {
  "business": "Biznes",
  "finance": "Moliya",
  "products": "Mahsulotlar",
  "marketplace": "Marketpleys",
  "marketing": "Marketing",
  "seo": "SEO",
  "advertising": "Reklama",
  "operations": "Operatsiyalar",
  "logistics": "Logistika",
  "inventory": "Ombor",
  "team": "Jamoa",
  "growth": "O'sish",
  "goals": "Maqsadlar",
  "problems": "Muammolar",
  "strategy": "Strategiya",
};

const REPORT_JSON_SHAPE = `{
  "health_score": number (0-100, overall marketplace health),
  "growth_score": number (0-100, growth trajectory and momentum),
  "executive_summary": string (3-5 sentences, McKinsey-style, no AI-sounding filler, in Uzbek),
  "category_scores": [{ "name": string, "score": number (0-100) }] (one per business section reflected in the answers),
  "profit_leaks": [{ "label": string, "amount": number (estimated monthly USD loss), "note": string }] (3-5 items),
  "priority_items": [{ "label": string, "impact": number (0-100), "effort": number (0-100) }] (5-7 items for an impact/effort matrix),
  "roadmap": [{ "phase": string (e.g. "1-30 kun"), "title": string, "items": string[] }] (exactly 3 phases: 1-30, 30-60, 60-90 kun),
  "capital_flow_days": number (estimated cash conversion cycle in days)
}`;

serve(async (req) => {
  try {
    const { diagnosisId } = await req.json();
    if (!diagnosisId) {
      return new Response(JSON.stringify({ error: "diagnosisId is required" }), { status: 400 });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    await supabaseAdmin.from("diagnoses").update({ status: "analyzing" }).eq("id", diagnosisId);

    const { data: diagnosis } = await supabaseAdmin
      .from("diagnoses")
      .select("*, profiles(*)")
      .eq("id", diagnosisId)
      .single();

    const { data: answers } = await supabaseAdmin
      .from("answers")
      .select("section_id, question_id, value")
      .eq("diagnosis_id", diagnosisId);

    const profile = diagnosis?.profiles;

    const answerLines = (answers ?? [])
      .map((a: any) => {
        const section = SECTION_LABELS[a.section_id] ?? a.section_id;
        const question = QUESTION_LABELS[a.question_id] ?? a.question_id;
        return `[${section}] ${question} -> ${(a.value ?? []).join(", ")}`;
      })
      .join("\n");

    const prompt = `Sen KAI'san -- MARKETPLACE DECODE SISTEM asosida qurilgan, internet-savdo bo'yicha professional konsalting darajasidagi Sun'iy Intellektsan.

Quyida bir marketpleys sotuvchisining 15 bo'limli DECODE baholash so'rovnomasiga bergan javoblari keltirilgan. Shu javoblar asosida McKinsey darajasidagi, professional, umumiy gaplarsiz, aniq va amaliy tahlil yoz.

BIZNES PROFILI:
Brend: ${profile?.brand ?? "noma'lum"}
Asosiy marketpleys: ${profile?.primary_marketplace ?? "noma'lum"}
Oylik daromad: ${profile?.revenue ?? "noma'lum"}
Kategoriyalar: ${(profile?.categories ?? []).join(", ")}

JAVOBLAR:
${answerLines}

Faqat quyidagi JSON formatida javob ber, boshqa hech qanday matn qo'shma:
${REPORT_JSON_SHAPE}

Barcha matn maydonlari O'ZBEK TILIDA bo'lsin.`;

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        temperature: 0.4,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!openaiRes.ok) {
      throw new Error(`OpenAI error: ${openaiRes.status} ${await openaiRes.text()}`);
    }

    const openaiData = await openaiRes.json();
    const parsed = JSON.parse(openaiData.choices[0].message.content);

    const { error: insertError } = await supabaseAdmin.from("reports").upsert(
      {
        diagnosis_id: diagnosisId,
        health_score: parsed.health_score,
        growth_score: parsed.growth_score,
        executive_summary: parsed.executive_summary,
        category_scores: parsed.category_scores,
        profit_leaks: parsed.profit_leaks,
        priority_items: parsed.priority_items,
        roadmap: parsed.roadmap,
        capital_flow_days: parsed.capital_flow_days,
        raw_ai_response: openaiData,
      },
      { onConflict: "diagnosis_id" }
    );
    if (insertError) throw insertError;

    await supabaseAdmin.from("diagnoses").update({ status: "completed" }).eq("id", diagnosisId);

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
