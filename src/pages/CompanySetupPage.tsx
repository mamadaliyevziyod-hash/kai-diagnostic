import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { OnboardingHeader } from "@/components/landing/OnboardingHeader";
import { ChipGroup } from "@/components/shared/ChipGroup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigation } from "@/lib/navigation";
import { useAppData } from "@/lib/app-data";
import { useAuth } from "@/lib/auth";
import { updateProfile } from "@/lib/data";

const CATEGORIES = ["Kiyim-kechak", "Oziq-ovqat", "Elektronika", "Go'zallik", "Uy-ro'zg'or", "Bolalar", "Sport", "Boshqa"];
const MARKETPLACES = ["Uzum Market", "Wildberries", "Yandex Market", "Ozon", "ZoodMall"];
const CHANNELS = ["Instagram", "Telegram", "Google Ads", "Marketpleys ichki reklamasi", "Blogger / Influencer", "Hech biri"];
const SKU_RANGES = ["50 tagacha", "50 – 200", "200 – 1000", "1000+"];
const TEAM_RANGES = ["1 – 5", "6 – 15", "16 – 50", "50+"];
const WAREHOUSE = ["O'z ombori", "Marketpleys fulfillment (FBO)", "Aralash model", "Ombor yo'q / dropshipping"];
const GOALS = ["Sotuvni oshirish", "Foyda marjasini yaxshilash", "Yangi marketpleysga chiqish", "Ombor va logistikani optimallashtirish", "Reklama samaradorligini oshirish"];

export function CompanySetupPage() {
  const { navigate } = useNavigation();
  const { companyProfile, setCompanyProfile } = useAppData();
  const { session } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canContinue = companyProfile.brand.trim().length > 1 && companyProfile.marketplaces.length > 0;

  const handleContinue = async () => {
    if (!session) {
      setError("Sessiya topilmadi — avval emailingizni tasdiqlang.");
      return;
    }
    setSaving(true);
    const { error: err } = await updateProfile(session.user.id, {
      brand: companyProfile.brand,
      categories: companyProfile.categories,
      marketplaces: companyProfile.marketplaces,
      sku_range: companyProfile.skuRange,
      team_range: companyProfile.teamRange,
      warehouse: companyProfile.warehouse,
      channels: companyProfile.channels,
      goal: companyProfile.goal,
    });
    setSaving(false);
    if (err) {
      setError(err);
      return;
    }
    navigate("assessment");
  };

  return (
    <div className="min-h-screen bg-canvas">
      <OnboardingHeader active="company-setup" />

      <main className="mx-auto max-w-[640px] px-6 py-16 lg:py-20">
        <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
          2-qadam
        </span>
        <h1 className="mt-3 font-display text-[30px] font-bold tracking-tight text-ink">
          Biznesingiz haqida
        </h1>
        <p className="mt-2 font-body text-[15px] text-ink-soft">
          Bu ma'lumotlar tahlilni sizning aniq holatingizga moslashtirish uchun ishlatiladi.
        </p>

        <div className="mt-10 space-y-9 rounded-2xl border border-line bg-surface p-7 sm:p-9">
          <div className="space-y-2">
            <Label htmlFor="brand" className="font-body text-[13.5px] text-ink-soft">
              Brend nomi
            </Label>
            <Input
              id="brand"
              value={companyProfile.brand}
              onChange={(e) => setCompanyProfile({ brand: e.target.value })}
              placeholder="Masalan, Andalus Home"
              className="h-11 max-w-sm rounded-[10px] font-body text-[15px]"
            />
          </div>

          <div className="space-y-3">
            <Label className="font-body text-[13.5px] text-ink-soft">Mahsulot kategoriyalari</Label>
            <ChipGroup options={CATEGORIES} value={companyProfile.categories} onChange={(v) => setCompanyProfile({ categories: v })} />
          </div>

          <div className="space-y-3">
            <Label className="font-body text-[13.5px] text-ink-soft">Faol marketpleyslar</Label>
            <ChipGroup options={MARKETPLACES} value={companyProfile.marketplaces} onChange={(v) => setCompanyProfile({ marketplaces: v })} />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="font-body text-[13.5px] text-ink-soft">SKU soni</Label>
              <Select value={companyProfile.skuRange} onValueChange={(v) => setCompanyProfile({ skuRange: v })}>
                <SelectTrigger className="h-11 rounded-[10px] font-body text-[15px]">
                  <SelectValue placeholder="Tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {SKU_RANGES.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-body text-[13.5px] text-ink-soft">Xodimlar soni</Label>
              <Select value={companyProfile.teamRange} onValueChange={(v) => setCompanyProfile({ teamRange: v })}>
                <SelectTrigger className="h-11 rounded-[10px] font-body text-[15px]">
                  <SelectValue placeholder="Tanlang" />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_RANGES.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-body text-[13.5px] text-ink-soft">Ombor / inventar modeli</Label>
            <Select value={companyProfile.warehouse} onValueChange={(v) => setCompanyProfile({ warehouse: v })}>
              <SelectTrigger className="h-11 max-w-sm rounded-[10px] font-body text-[15px]">
                <SelectValue placeholder="Tanlang" />
              </SelectTrigger>
              <SelectContent>
                {WAREHOUSE.map((w) => (
                  <SelectItem key={w} value={w}>{w}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="font-body text-[13.5px] text-ink-soft">Marketing kanallari</Label>
            <ChipGroup options={CHANNELS} value={companyProfile.channels} onChange={(v) => setCompanyProfile({ channels: v })} />
          </div>

          <div className="space-y-3">
            <Label className="font-body text-[13.5px] text-ink-soft">
              Shu chorak uchun asosiy maqsad
            </Label>
            <ChipGroup
              options={GOALS}
              value={companyProfile.goal ? [companyProfile.goal] : []}
              onChange={(v) => setCompanyProfile({ goal: v[0] ?? "" })}
              multi={false}
            />
          </div>

          {error && <p className="font-body text-[13px] text-signal-danger">{error}</p>}

          <Button
            disabled={!canContinue || saving}
            onClick={handleContinue}
            className="h-12 w-full rounded-full bg-deepblue font-body text-[15px] font-semibold text-white hover:bg-electric disabled:opacity-40"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <>
                Baholashni boshlash
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
