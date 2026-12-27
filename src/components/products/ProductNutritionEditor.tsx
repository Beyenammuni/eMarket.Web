import { useEffect, useState } from "react";
import { Upload, Save, BadgeCheck, ShieldAlert } from "lucide-react";
import { Input, Select, Textarea } from "../../shared/ui/Input";
import Button from "../../shared/ui/Button";
import { Banner, LoadingState } from "../../shared/ui/States";
import { formatDate } from "../../shared/lib/format";
import {
  getProductNutrition,
  importProductNutritionByBarcode,
  updateProductNutrition,
  type ProductNutritionProfile,
} from "../../api/backend-extended.api";

type Props = {
  productId: string;
  businessId: string;
};

type FormState = {
  measurementBasis: 1 | 2;
  energyKcal: string;
  protein: string;
  carbohydrates: string;
  sugars: string;
  addedSugars: string;
  fat: string;
  saturatedFat: string;
  transFat: string;
  fiber: string;
  salt: string;
  sodiumMg: string;
  potassiumMg: string;
  phosphorusMg: string;
  cholesterolMg: string;
  ingredients: string;
};

const emptyForm: FormState = {
  measurementBasis: 1,
  energyKcal: "",
  protein: "",
  carbohydrates: "",
  sugars: "",
  addedSugars: "",
  fat: "",
  saturatedFat: "",
  transFat: "",
  fiber: "",
  salt: "",
  sodiumMg: "",
  potassiumMg: "",
  phosphorusMg: "",
  cholesterolMg: "",
  ingredients: "",
};

const fields: Array<{ key: Exclude<keyof FormState, "measurementBasis" | "ingredients">; label: string; unit: string }> = [
  { key: "energyKcal", label: "Enerji", unit: "kcal" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "carbohydrates", label: "Karbonhidrat", unit: "g" },
  { key: "sugars", label: "Şekerler", unit: "g" },
  { key: "addedSugars", label: "İlave şeker", unit: "g" },
  { key: "fat", label: "Yağ", unit: "g" },
  { key: "saturatedFat", label: "Doymuş yağ", unit: "g" },
  { key: "transFat", label: "Trans yağ", unit: "g" },
  { key: "fiber", label: "Lif", unit: "g" },
  { key: "salt", label: "Tuz", unit: "g" },
  { key: "sodiumMg", label: "Sodyum", unit: "mg" },
  { key: "potassiumMg", label: "Potasyum", unit: "mg" },
  { key: "phosphorusMg", label: "Fosfor", unit: "mg" },
  { key: "cholesterolMg", label: "Kolesterol", unit: "mg" },
];

function toForm(profile: ProductNutritionProfile): FormState {
  const value = (input: number | null | undefined) => input == null ? "" : String(input);
  return {
    measurementBasis: profile.measurementBasis === 2 || profile.measurementBasis === "Per100Milliliters" ? 2 : 1,
    energyKcal: value(profile.energyKcal),
    protein: value(profile.protein),
    carbohydrates: value(profile.carbohydrates),
    sugars: value(profile.sugars),
    addedSugars: value(profile.addedSugars),
    fat: value(profile.fat),
    saturatedFat: value(profile.saturatedFat),
    transFat: value(profile.transFat),
    fiber: value(profile.fiber),
    salt: value(profile.salt),
    sodiumMg: value(profile.sodiumMg),
    potassiumMg: value(profile.potassiumMg),
    phosphorusMg: value(profile.phosphorusMg),
    cholesterolMg: value(profile.cholesterolMg),
    ingredients: profile.ingredients ?? "",
  };
}

export default function ProductNutritionEditor({ productId, businessId }: Props) {
  const [profile, setProfile] = useState<ProductNutritionProfile | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [barcode, setBarcode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getProductNutrition(productId, businessId);
      setProfile(result);
      setForm(toForm(result));
    } catch (e) {
      setProfile(null);
      const status = (e as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setError("Bu ürün için henüz besin profili bulunmuyor. Barkod ile içe aktararak başlayabilirsiniz.");
      } else {
        setError("Besin bilgileri yüklenemedi. Mağaza yetkisini ve API bağlantısını kontrol edin.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [productId, businessId]);

  const handleImport = async () => {
    if (!barcode.trim()) {
      setError("Lütfen ürün barkodunu girin.");
      return;
    }
    setImporting(true);
    setError("");
    setNotice("");
    try {
      await importProductNutritionByBarcode(productId, barcode.trim(), businessId);
      setNotice("Besin verisi içe aktarıldı. Kaydetmeden önce değerleri kontrol edin.");
      await load();
    } catch {
      setError("Barkod için doğrulanabilir besin verisi bulunamadı.");
    } finally {
      setImporting(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    const numeric = (key: keyof FormState) => {
      const raw = form[key];
      if (typeof raw !== "string" || raw.trim() === "") return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
    };
    for (const field of fields) {
      const raw = form[field.key];
      if (raw !== "" && (!Number.isFinite(Number(raw)) || Number(raw) < 0)) {
        setError(`${field.label}: sıfır veya daha büyük geçerli bir sayı girin.`);
        return;
      }
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await updateProductNutrition(productId, {
        productId,
        measurementBasis: form.measurementBasis,
        energyKcal: numeric("energyKcal"),
        protein: numeric("protein"),
        carbohydrates: numeric("carbohydrates"),
        sugars: numeric("sugars"),
        addedSugars: numeric("addedSugars"),
        fat: numeric("fat"),
        saturatedFat: numeric("saturatedFat"),
        transFat: numeric("transFat"),
        fiber: numeric("fiber"),
        salt: numeric("salt"),
        sodiumMg: numeric("sodiumMg"),
        potassiumMg: numeric("potassiumMg"),
        phosphorusMg: numeric("phosphorusMg"),
        cholesterolMg: numeric("cholesterolMg"),
        ingredients: form.ingredients.trim() || null,
      }, businessId);
      setNotice("Besin bilgileri kaydedildi. Manuel değişiklikler doğrulamayı sıfırlar.");
      await load();
    } catch {
      setError("Besin bilgileri kaydedilemedi. Alanları ve mağaza yetkisini kontrol edin.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="flex flex-col gap-5 border-t border-line pt-5">
      <div>
        <h3 className="text-[15px] font-bold tracking-tight text-ink">Besin Değerleri</h3>
        <p className="mt-1 text-sm text-ink-muted">
          Değerleri 100 g veya 100 ml bazında girin. Bilinmeyen alanları boş bırakın; tahmini değer kullanmayın.
        </p>
      </div>

      {loading ? (
        <LoadingState label="Besin profili yükleniyor..." />
      ) : (
        <>
          {!profile && (
            <div className="flex flex-col gap-3 rounded-[12px] border border-warn/25 bg-warn-soft/60 p-4">
              <p className="text-sm text-warn">{error}</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={barcode}
                  onChange={e => setBarcode(e.target.value)}
                  placeholder="Ürün barkodu"
                  aria-label="Ürün barkodu"
                  containerClassName="min-w-0 flex-1"
                />
                <Button
                  type="button"
                  icon={<Upload size={16} />}
                  loading={importing}
                  disabled={importing}
                  onClick={() => void handleImport()}
                >
                  Barkoddan içe aktar
                </Button>
              </div>
            </div>
          )}

          {profile && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
                    profile.isVerified ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"
                  }`}
                >
                  {profile.isVerified ? <BadgeCheck size={13} aria-hidden="true" /> : <ShieldAlert size={13} aria-hidden="true" />}
                  {profile.isVerified ? "Doğrulanmış veri" : "Doğrulanmamış veri"}
                </span>
                <span className="text-ink-muted">Kaynak: {profile.dataSource || "Belirtilmemiş"}</span>
                {profile.lastVerifiedAt && (
                  <span className="text-ink-muted">Son doğrulama: {formatDate(profile.lastVerifiedAt)}</span>
                )}
              </div>

              <Select
                label="Ölçüm temeli"
                value={form.measurementBasis}
                onChange={e => setForm(s => ({ ...s, measurementBasis: Number(e.target.value) as 1 | 2 }))}
                options={[
                  { value: 1, label: "100 gram başına" },
                  { value: 2, label: "100 mililitre başına" },
                ]}
                containerClassName="max-w-xs"
              />

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map(field => (
                  <Input
                    key={field.key}
                    type="number"
                    min="0"
                    step="any"
                    label={`${field.label} (${field.unit})`}
                    value={form[field.key]}
                    onChange={e => setForm(s => ({ ...s, [field.key]: e.target.value }))}
                  />
                ))}
              </div>

              <Textarea
                label="İçindekiler"
                rows={3}
                maxLength={4000}
                value={form.ingredients}
                onChange={e => setForm(s => ({ ...s, ingredients: e.target.value }))}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-xl text-xs text-ink-muted">
                  Manuel düzenleme mevcut doğrulamayı iptal eder. Doğrulama yalnızca yetkili incelemeden sonra yapılmalıdır.
                </p>
                <Button
                  type="button"
                  icon={<Save size={16} />}
                  loading={saving}
                  disabled={saving}
                  onClick={() => void handleSave()}
                >
                  Kaydet
                </Button>
              </div>
            </>
          )}
        </>
      )}

      {error && profile && <Banner tone="danger">{error}</Banner>}
      {notice && <Banner tone="ok">{notice}</Banner>}
    </section>
  );
}
