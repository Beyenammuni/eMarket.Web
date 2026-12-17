import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, LoaderCircle, Save, Upload } from "lucide-react";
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
    <section className="space-y-5 border-t border-[#E5EEE8] pt-5">
      <div>
        <h3 className="font-semibold text-[#173C2B]">Besin Değerleri</h3>
        <p className="mt-1 text-sm text-[#82958A]">Değerleri 100 g veya 100 ml bazında girin. Bilinmeyen alanları boş bırakın; tahmini değer kullanmayın.</p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-6 text-sm text-gray-500"><LoaderCircle className="animate-spin" size={18} /> Besin profili yükleniyor...</div>
      ) : (
        <>
          {!profile && (
            <div className="space-y-3 border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-900">{error}</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input value={barcode} onChange={e => setBarcode(e.target.value)} placeholder="Ürün barkodu" className="min-w-0 flex-1 border border-amber-200 bg-white px-3 py-2 text-sm" />
                <button type="button" disabled={importing} onClick={() => void handleImport()} className="inline-flex items-center justify-center gap-2 bg-[#176B45] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                  {importing ? <LoaderCircle size={16} className="animate-spin" /> : <Upload size={16} />} Barkoddan içe aktar
                </button>
              </div>
            </div>
          )}

          {profile && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={profile.isVerified ? "border border-green-200 bg-green-50 px-2 py-1 text-green-800" : "border border-amber-200 bg-amber-50 px-2 py-1 text-amber-800"}>
                  {profile.isVerified ? "Doğrulanmış veri" : "Doğrulanmamış veri"}
                </span>
                <span className="text-gray-500">Kaynak: {profile.dataSource || "Belirtilmemiş"}</span>
                {profile.lastVerifiedAt && <span className="text-gray-500">Son doğrulama: {new Date(profile.lastVerifiedAt).toLocaleDateString("tr-TR")}</span>}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label className="text-sm font-medium text-gray-700">Ölçüm temeli</label>
                <select value={form.measurementBasis} onChange={e => setForm(s => ({ ...s, measurementBasis: Number(e.target.value) as 1 | 2 }))} className="border border-gray-200 bg-white px-3 py-2 text-sm">
                  <option value={1}>100 gram başına</option>
                  <option value={2}>100 mililitre başına</option>
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map(field => (
                  <label key={field.key} className="space-y-1 text-sm">
                    <span className="block text-gray-700">{field.label} ({field.unit})</span>
                    <input type="number" min="0" step="any" value={form[field.key]} onChange={e => setForm(s => ({ ...s, [field.key]: e.target.value }))} className="w-full border border-gray-200 px-3 py-2 outline-none focus:border-[#176B45]" />
                  </label>
                ))}
              </div>
              <label className="block space-y-1 text-sm">
                <span className="text-gray-700">İçindekiler</span>
                <textarea rows={3} maxLength={4000} value={form.ingredients} onChange={e => setForm(s => ({ ...s, ingredients: e.target.value }))} className="w-full border border-gray-200 px-3 py-2 outline-none focus:border-[#176B45]" />
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-xl text-xs text-gray-500">Manuel düzenleme mevcut doğrulamayı iptal eder. Doğrulama yalnızca yetkili incelemeden sonra yapılmalıdır.</p>
                <button type="button" disabled={saving} onClick={() => void handleSave()} className="inline-flex items-center gap-2 bg-[#176B45] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
                  {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />} Kaydet
                </button>
              </div>
            </>
          )}
        </>
      )}

      {error && profile && <p className="flex items-start gap-2 text-sm text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</p>}
      {notice && <p className="flex items-start gap-2 text-sm text-green-700"><CheckCircle2 size={17} className="mt-0.5 shrink-0" />{notice}</p>}
    </section>
  );
}
