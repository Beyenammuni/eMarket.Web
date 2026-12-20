import { useCallback, useEffect, useState } from "react";
import {
  addCustomerAllergy,
  getCustomerHealthProfile,
  removeCustomerAllergy,
  revokeHealthProfileConsent,
  setCustomerDietaryPreferences,
  setCustomerNutritionGoals,
  type AllergenType,
  type CustomerHealthProfile,
  type DietaryPreference,
  type NutritionGoal,
} from "../../api/customer-health.api";

const allergens: Array<[AllergenType, string]> = [
  [1, "Gluten içeren tahıllar"], [2, "Kabuklular"], [3, "Yumurta"], [4, "Balık"],
  [5, "Yer fıstığı"], [6, "Soya"], [7, "Süt"], [8, "Sert kabuklu yemişler"],
  [9, "Kereviz"], [10, "Hardal"], [11, "Susam"], [12, "Sülfitler"],
  [13, "Acı bakla"], [14, "Yumuşakçalar"],
];
const diets: Array<[DietaryPreference, string]> = [
  [1, "Vejetaryen"], [2, "Vegan"], [3, "Pesketaryen"], [4, "Glutensiz"], [5, "Laktozsuz"],
];
const goals: Array<[NutritionGoal, string]> = [
  [1, "Dengeli beslenme"], [2, "Kalori alımını yönetme"], [3, "Protein artırma"],
  [4, "Lif artırma"], [5, "İlave şekeri azaltma"], [6, "Sodyumu azaltma"],
];

export default function CustomerHealthProfilePage() {
  const [profile, setProfile] = useState<CustomerHealthProfile | null>(null);
  const [selectedDiets, setSelectedDiets] = useState<DietaryPreference[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<NutritionGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCustomerHealthProfile();
      setProfile(data);
      setSelectedDiets(data.dietaryPreferences ?? []);
      setSelectedGoals(data.nutritionGoals ?? []);
    } catch {
      setError("Sağlık profili yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const toggle = <T extends number>(items: T[], value: T, setter: (next: T[]) => void) => {
    setter(items.includes(value) ? items.filter(x => x !== value) : [...items, value]);
  };

  const savePreferences = async () => {
    setSaving(true); setError(""); setNotice("");
    try {
      await setCustomerDietaryPreferences(selectedDiets);
      await setCustomerNutritionGoals(selectedGoals);
      setNotice("Beslenme tercihleri ve hedefleri kaydedildi.");
      await load();
    } catch {
      setError("Kaydetme başarısız. Aktif sağlık profili izniniz olduğundan emin olun.");
    } finally { setSaving(false); }
  };

  const changeAllergy = async (value: AllergenType, checked: boolean) => {
    setError(""); setNotice("");
    try {
      if (checked) await addCustomerAllergy(value);
      else await removeCustomerAllergy(value);
      await load();
    } catch {
      setError("Alerji bilgisi kaydedilemedi. Bu işlem için aktif sağlık profili izni gerekir.");
    }
  };

  const revoke = async () => {
    if (!window.confirm("Sağlık profili iznini geri çekmek istiyor musunuz? Backend, kayıtlı alerji ve beslenme tercihlerini de temizler.")) return;
    setSaving(true); setError(""); setNotice("");
    try { await revokeHealthProfileConsent(); setNotice("İzin geri çekildi ve sağlık profili verileri temizlendi."); await load(); }
    catch { setError("İzin geri çekilemedi."); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="p-8 text-sm text-gray-500">Sağlık profiliniz yükleniyor...</div>;

  return (
    <main className="pazora-health-page mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Sağlık ve Beslenme Profilim</h1>
        <p className="mt-2 text-sm text-gray-500">Alerjileriniz ve beslenme tercihlerinizi yönetin. Bu bilgiler yalnızca kişisel beslenme analizlerinde kullanılır.</p>
      </header>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">Açık rıza durumu</h2>
            <p className="mt-1 text-sm text-gray-500">{profile?.hasActiveConsent ? `Aktif izin · Sürüm ${profile.consentVersion ?? "belirtilmemiş"}` : "Aktif izin bulunmuyor. Kişisel sağlık analizi devre dışıdır."}</p>
          </div>
          <span className={profile?.hasActiveConsent ? "rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700" : "rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"}>{profile?.hasActiveConsent ? "Aktif" : "İzin yok"}</span>
        </div>
        {!profile?.hasActiveConsent && <p className="mt-3 text-xs leading-5 text-gray-500">İzin, açıklaması ve sürümü Backend tarafından belirlenen açık rıza metni gösterildikten sonra alınmalıdır. Bu ekranda metin tanımlı olmadığı için sizin adınıza izin verilmiyor.</p>}
        {profile?.hasActiveConsent && <button type="button" disabled={saving} onClick={() => void revoke()} className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-50">Açık rızayı geri çek</button>}
      </section>
      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Alerjiler</h2>
        <p className="mt-1 text-xs text-gray-500">Değişiklikler için aktif açık rıza gerekir.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {allergens.map(([value, label]) => <label key={value} className="flex items-center gap-3 text-sm text-gray-700"><input type="checkbox" disabled={!profile?.hasActiveConsent || saving} checked={profile?.allergies.includes(value) ?? false} onChange={e => void changeAllergy(value, e.target.checked)} className="h-4 w-4 accent-green-700" />{label}</label>)}
        </div>
      </section>
      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Beslenme tercihleri</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {diets.map(([value, label]) => <label key={value} className="flex items-center gap-3 text-sm text-gray-700"><input type="checkbox" disabled={!profile?.hasActiveConsent || saving} checked={selectedDiets.includes(value)} onChange={() => toggle(selectedDiets, value, setSelectedDiets)} className="h-4 w-4 accent-green-700" />{label}</label>)}
        </div>
      </section>
      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Beslenme hedefleri</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {goals.map(([value, label]) => <label key={value} className="flex items-center gap-3 text-sm text-gray-700"><input type="checkbox" disabled={!profile?.hasActiveConsent || saving} checked={selectedGoals.includes(value)} onChange={() => toggle(selectedGoals, value, setSelectedGoals)} className="h-4 w-4 accent-green-700" />{label}</label>)}
        </div>
      </section>
      {profile?.hasActiveConsent && <div className="flex justify-end"><button type="button" disabled={saving} onClick={() => void savePreferences()} className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Kaydediliyor..." : "Tercihleri kaydet"}</button></div>}
    </main>
  );
}
