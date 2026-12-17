import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, HeartPulse, RefreshCw, ShieldCheck, Wallet } from "lucide-react";
import {
  analyzeSmartBasket,
  getSmartBasketNutrition,
  type SmartBasketAlternativesResponse,
  type SmartBasketNutritionResponse,
} from "../../api/smart-basket.api";
import {
  getNutritionRecommendations,
  type NutritionRecommendation,
} from "../../api/customer-health.api";

type LoadState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
};

const initialState = <T,>(): LoadState<T> => ({
  data: null,
  error: null,
  loading: true,
});

const formatNumber = (value: number) =>
  new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(value);

export default function SmartBasketPanel() {
  const [nutrition, setNutrition] = useState<LoadState<SmartBasketNutritionResponse>>(initialState());
  const [analysis, setAnalysis] = useState<LoadState<SmartBasketAlternativesResponse>>({
    data: null,
    error: null,
    loading: false,
  });
  const [budget, setBudget] = useState("500");
  const [budgetResults, setBudgetResults] = useState<NutritionRecommendation[] | null>(null);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetError, setBudgetError] = useState("");

  const load = useCallback(async () => {
    setNutrition((current) => ({ ...current, loading: true, error: null }));
    setAnalysis({ data: null, error: null, loading: false });

    try {
      const nutritionResponse = await getSmartBasketNutrition();
      setNutrition({ data: nutritionResponse, error: null, loading: false });

      // The panel is not relevant for baskets that contain no food products.
      if (!nutritionResponse.hasFoodItems) {
        return;
      }

      // The personal endpoint now returns an explicit consent state instead of
      // failing the entire panel with HTTP 400 when consent has not been granted.
      setAnalysis((current) => ({ ...current, loading: true, error: null }));
      try {
        const analysisResponse = await analyzeSmartBasket();
        setAnalysis({ data: analysisResponse, error: null, loading: false });
      } catch {
        setAnalysis({
          data: null,
          error: "Kişisel analiz şu anda alınamadı. Lütfen daha sonra tekrar deneyin.",
          loading: false,
        });
      }
    } catch {
      setNutrition({
        data: null,
        error: "Sepetinizin besin değerleri alınamadı. Lütfen tekrar deneyin.",
        loading: false,
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const findNutritionBasket = async () => {
    const amount = Number(budget);
    if (!Number.isFinite(amount) || amount <= 0) {
      setBudgetError("Lütfen sıfırdan büyük geçerli bir bütçe girin.");
      return;
    }

    setBudgetLoading(true);
    setBudgetError("");
    setBudgetResults(null);
    try {
      const recommendations = await getNutritionRecommendations(20, amount);
      setBudgetResults(recommendations);
    } catch {
      setBudgetError("Kişisel öneriler alınamadı. Sağlık profilinizde açık rıza bulunduğunu kontrol edin.");
    } finally {
      setBudgetLoading(false);
    }
  };

  // Wait until the backend identifies the basket contents; do not flash the
  // nutrition panel for a non-food cart during the initial request.
  if (!nutrition.data && nutrition.loading) {
    return null;
  }

  // Do not render anything for a basket without food products.
  if (nutrition.data && !nutrition.data.hasFoodItems) {
    return null;
  }

  const totals = nutrition.data?.nutrition.totals;
  const nutrients = totals
    ? [
        ["Enerji", `${formatNumber(totals.energyKcal)} kcal`],
        ["Protein", `${formatNumber(totals.proteinGrams)} g`],
        ["Karbonhidrat", `${formatNumber(totals.carbohydratesGrams)} g`],
        ["Şeker", `${formatNumber(totals.sugarsGrams)} g`],
        ["Yağ", `${formatNumber(totals.fatGrams)} g`],
        ["Doymuş yağ", `${formatNumber(totals.saturatedFatGrams)} g`],
        ["Lif", `${formatNumber(totals.fiberGrams)} g`],
        ["Tuz", `${formatNumber(totals.saltGrams)} g`],
      ]
    : [];

  const consentRequired =
    nutrition.data?.personalAnalysisRequiresConsent ??
    analysis.data?.personalAnalysisRequiresConsent ??
    false;

  return (
    <section className="space-y-5 border border-emerald-100 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-emerald-50 text-emerald-700">
            <HeartPulse size={22} />
          </div>
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-emerald-700">PAZORA SMART BASKET</p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">Akıllı Sepet Analizi</h2>
            <p className="mt-1 text-sm text-gray-500">Besin değerleri, alerjenler ve beslenme uyumu.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={nutrition.loading || analysis.loading}
          className="inline-flex items-center gap-2 border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={15} /> Yenile
        </button>
      </div>

      {nutrition.loading && <p className="text-sm text-gray-500">Besin değerleri hesaplanıyor...</p>}
      {nutrition.error && <p role="alert" className="text-sm text-red-600">{nutrition.error}</p>}

      {totals && (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-gray-900">Sepetin toplam besin değerleri</h3>
            <span className="text-xs text-gray-500">{nutrition.data?.nutrition.calculatedItemCount} ürün hesaplandı</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {nutrients.map(([label, value]) => (
              <div key={label} className="bg-gray-50 p-3">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="mt-1 text-lg font-bold text-gray-900">{value}</p>
              </div>
            ))}
          </div>
          {(nutrition.data?.nutrition.uncalculatedItems.length ?? 0) > 0 && (
            <div className="mt-4 space-y-2 border border-amber-200 bg-amber-50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-amber-800">
                <AlertTriangle size={16} /> Hesaplamaya dahil edilmeyen ürünler
              </p>
              {nutrition.data?.nutrition.uncalculatedItems.map((item) => (
                <p key={item.productId} className="text-xs leading-5 text-amber-800">
                  <strong>{item.productName}:</strong> {item.reason}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="space-y-4 border border-emerald-100 bg-emerald-50/40 p-4">
        <div className="flex items-center gap-2">
          <Wallet size={18} className="text-emerald-700" />
          <h3 className="font-bold text-gray-900">Beslenme hedeflerine ve bütçene uygun sepet</h3>
        </div>
        <p className="text-xs leading-5 text-gray-600">
          Yalnızca stokta bulunan, besin profili doğrulanmış ve sağlık tercihleriyle uyumlu ürünler değerlendirilir. Girilen bütçe, önerilen ürünlerin toplamını sınırlar.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="flex-1">
            <span className="mb-1 block text-xs font-medium text-gray-600">Toplam bütçe (₺)</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              className="w-full border border-gray-200 bg-white px-3 py-2 text-sm"
            />
          </label>
          <button
            type="button"
            onClick={() => void findNutritionBasket()}
            disabled={consentRequired || budgetLoading}
            className="self-end bg-[#176B4D] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {budgetLoading ? "Öneriler aranıyor..." : "Akıllı sepet oluştur"}
          </button>
        </div>
        {consentRequired && <p className="text-xs text-amber-800">Bu kişiselleştirilmiş öneri için sağlık profilinde açık rıza gerekir.</p>}
        {budgetError && <p role="alert" className="text-sm text-red-700">{budgetError}</p>}
        {budgetResults && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-800">{budgetResults.length} ürün önerildi</p>
            {budgetResults.length === 0 ? (
              <p className="bg-white p-3 text-sm text-gray-600">Bu bütçede uygun ve doğrulanmış ürün bulunamadı.</p>
            ) : (
              <div className="divide-y divide-gray-100 border border-gray-200 bg-white">
                {budgetResults.map((product) => (
                  <article key={product.productId} className="flex flex-wrap items-start justify-between gap-3 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900">{product.productName}</p>
                      <p className="mt-1 text-xs text-gray-500">Kaynak: {product.dataSource}</p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-gray-600">
                        {product.reasons.map((reason, index) => <li key={index}>{reason}</li>)}
                      </ul>
                    </div>
                    <span className="text-sm font-bold text-emerald-800">
                      {product.price.toLocaleString("tr-TR")} {product.currency === 0 ? "₺" : String(product.currency)}
                    </span>
                  </article>
                ))}
                <p className="p-3 text-xs font-semibold text-gray-700">
                  Toplam: {budgetResults.reduce((sum, item) => sum + item.price, 0).toLocaleString("tr-TR")} ₺
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {consentRequired && (
        <div role="status" className="border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-semibold">Kişisel sağlık analizi için açık rıza gerekli.</p>
          <p className="mt-1 leading-6">
            Besin değerleri hesaplanmaya devam eder. Alerjen, beslenme tercihi ve kişisel alternatif analizi yalnızca sağlık profiliniz için açık rıza verdiğinizde kullanılabilir.
          </p>
        </div>
      )}

      {analysis.loading && <p className="text-sm text-gray-500">Alerjen ve beslenme uyumu kontrol ediliyor...</p>}
      {analysis.error && (
        <div role="status" className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {analysis.error}
        </div>
      )}

      {analysis.data && !consentRequired && (
        <>
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-bold text-gray-900">
              <ShieldCheck size={18} className="text-emerald-700" /> Ürün güvenliği ve uyumu
            </h3>
            <div className="divide-y divide-gray-100 border border-gray-100">
              {analysis.data.items.map((item) => (
                <div key={item.productId} className="flex flex-wrap items-start justify-between gap-3 p-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.productName}</p>
                    <p className="mt-1 text-xs text-gray-600">Alerjen: {item.allergenStatus}</p>
                    <p className="mt-1 text-xs text-gray-600">
                      Beslenme uyumu: {item.dietaryStatuses.length ? item.dietaryStatuses.join(", ") : "Kayıtlı tercih yok"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Besin verisi: {item.isNutritionDataVerified ? "Doğrulanmış" : "Doğrulanmamış"} ·
                      {" "}Stok: {item.isAvailable ? "Mevcut" : "Mevcut değil"}
                    </p>
                  </div>
                  <span className={item.needsReview
                    ? "inline-flex items-center gap-1 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800"
                    : "inline-flex items-center gap-1 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800"}>
                    {item.needsReview ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}
                    {item.needsReview ? "Kontrol gerekli" : "Uygun görünüyor"}
                  </span>
                </div>
              ))}
              {analysis.data.items.length === 0 && (
                <p className="p-4 text-sm text-gray-500">Analiz edilecek gıda ürünü bulunamadı.</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-bold text-gray-900">Güvenli ürün alternatifleri</h3>
            {analysis.data.safeAlternatives.length === 0 ? (
              <p className="border border-gray-100 bg-gray-50 p-4 text-sm text-gray-500">
                Şu anda uygun ve doğrulanmış alternatif bulunamadı.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {analysis.data.safeAlternatives.map((product) => (
                  <article key={product.productId} className="border border-gray-200 p-4">
                    <p className="font-semibold text-gray-900">{product.productName}</p>
                    <p className="mt-2 text-xs text-gray-500">Veri kaynağı: {product.dataSource}</p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-gray-600">
                      {product.reasons.map((reason, index) => <li key={index}>{reason}</li>)}
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </div>
          <p className="text-xs leading-5 text-gray-500">{analysis.data.nutritionTotalsNote}</p>
        </>
      )}
    </section>
  );
}
