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
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import Card from "../../shared/ui/Card";
import Badge from "../../shared/ui/Badge";
import { Checkbox } from "../../shared/ui/Input";
import { Banner, LoadingState } from "../../shared/ui/States";

const ALLERGENS: Array<[AllergenType, string]> = [
  [1, "Gluten içeren tahıllar"], [2, "Kabuklular"], [3, "Yumurta"], [4, "Balık"],
  [5, "Yer fıstığı"], [6, "Soya"], [7, "Süt"], [8, "Sert kabuklu yemişler"],
  [9, "Kereviz"], [10, "Hardal"], [11, "Susam"], [12, "Sülfitler"],
  [13, "Acı bakla"], [14, "Yumuşakçalar"],
];
const DIETS: Array<[DietaryPreference, string]> = [
  [1, "Vejetaryen"], [2, "Vegan"], [3, "Pesketaryen"], [4, "Glutensiz"], [5, "Laktozsuz"],
];
const GOALS: Array<[NutritionGoal, string]> = [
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

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = <T extends number>(items: T[], value: T, setter: (next: T[]) => void) => {
    setter(items.includes(value) ? items.filter((x) => x !== value) : [...items, value]);
  };

  const savePreferences = async () => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await setCustomerDietaryPreferences(selectedDiets);
      await setCustomerNutritionGoals(selectedGoals);
      setNotice("Beslenme tercihleri ve hedefleri kaydedildi.");
      await load();
    } catch {
      setError("Kaydetme başarısız. Aktif sağlık profili izniniz olduğundan emin olun.");
    } finally {
      setSaving(false);
    }
  };

  const changeAllergy = async (value: AllergenType, checked: boolean) => {
    setError("");
    setNotice("");
    try {
      if (checked) await addCustomerAllergy(value);
      else await removeCustomerAllergy(value);
      await load();
    } catch {
      setError("Alerji bilgisi kaydedilemedi. Bu işlem için aktif sağlık profili izni gerekir.");
    }
  };

  const revoke = async () => {
    if (
      !window.confirm(
        "Sağlık profili iznini geri çekmek istiyor musunuz? Backend, kayıtlı alerji ve beslenme tercihlerini de temizler.",
      )
    )
      return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await revokeHealthProfileConsent();
      setNotice("İzin geri çekildi ve sağlık profili verileri temizlendi.");
      await load();
    } catch {
      setError("İzin geri çekilemedi.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Sağlık profiliniz yükleniyor..." />;

  const hasConsent = Boolean(profile?.hasActiveConsent);

  return (
    <PageMotion className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Sağlık ve Beslenme Profilim
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Alerjileriniz ve beslenme tercihlerinizi yönetin. Bu bilgiler yalnızca kişisel
          beslenme analizlerinde kullanılır.
        </p>
      </header>

      {error && <Banner tone="danger">{error}</Banner>}
      {notice && <Banner tone="ok">{notice}</Banner>}

      {/* Consent status */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Açık rıza durumu</h2>
            <p className="mt-1 text-[13px] leading-5 text-ink-muted">
              {hasConsent
                ? `Aktif izin · Sürüm ${profile?.consentVersion ?? "belirtilmemiş"}`
                : "Aktif izin bulunmuyor. Kişisel sağlık analizi devre dışıdır."}
            </p>
          </div>
          <Badge tone={hasConsent ? "ok" : "warn"} dot>
            {hasConsent ? "Aktif" : "İzin yok"}
          </Badge>
        </div>

        {!hasConsent && (
          <p className="border-t border-line px-5 py-4 text-xs leading-5 text-ink-muted sm:px-6">
            İzin, açıklaması ve sürümü Backend tarafından belirlenen açık rıza metni
            gösterildikten sonra alınmalıdır. Bu ekranda metin tanımlı olmadığı için sizin
            adınıza izin verilmiyor.
          </p>
        )}

        {hasConsent && (
          <div className="border-t border-line px-5 py-4 sm:px-6">
            <Button variant="danger-ghost" size="sm" disabled={saving} onClick={() => void revoke()}>
              Açık rızayı geri çek
            </Button>
          </div>
        )}
      </Card>

      {/* Allergies */}
      <Card
        title="Alerjiler"
        description="Değişiklikler için aktif açık rıza gerekir."
        scale="panel"
      >
        <div className="grid gap-2.5 p-5 sm:grid-cols-2 sm:p-6">
          {ALLERGENS.map(([value, label]) => (
            <Checkbox
              key={value}
              disabled={!hasConsent || saving}
              checked={profile?.allergies.includes(value) ?? false}
              onChange={(event) => void changeAllergy(value, event.target.checked)}
              label={label}
            />
          ))}
        </div>
      </Card>

      {/* Dietary preferences */}
      <Card title="Beslenme tercihleri" scale="panel">
        <div className="grid gap-2.5 p-5 sm:grid-cols-2 sm:p-6">
          {DIETS.map(([value, label]) => (
            <Checkbox
              key={value}
              disabled={!hasConsent || saving}
              checked={selectedDiets.includes(value)}
              onChange={() => toggle(selectedDiets, value, setSelectedDiets)}
              label={label}
            />
          ))}
        </div>
      </Card>

      {/* Nutrition goals */}
      <Card title="Beslenme hedefleri" scale="panel">
        <div className="grid gap-2.5 p-5 sm:grid-cols-2 sm:p-6">
          {GOALS.map(([value, label]) => (
            <Checkbox
              key={value}
              disabled={!hasConsent || saving}
              checked={selectedGoals.includes(value)}
              onChange={() => toggle(selectedGoals, value, setSelectedGoals)}
              label={label}
            />
          ))}
        </div>
      </Card>

      {hasConsent && (
        <div className="flex justify-end">
          <Button size="lg" loading={saving} onClick={() => void savePreferences()}>
            {saving ? "Kaydediliyor..." : "Tercihleri kaydet"}
          </Button>
        </div>
      )}
    </PageMotion>
  );
}
