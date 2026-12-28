import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, HeartPulse, RefreshCw, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";
import { formatMoney } from "../../shared/lib/format";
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

type FulfillmentPresentation = {
  label: string;
  description: string;
  className: string;
};

function getFulfillmentPresentation(status: number | string): FulfillmentPresentation {
  if (status === 0 || status === "Available") {
    return {
      label: "Sepet karşılanabilir",
      description: "Bu mağazada tüm ürünleri birlikte karşılayabilecek uygun şube var.",
      className: "border-ok/20 bg-ok-soft text-ok",
    };
  }

  if (status === 1 || status === "Unavailable") {
    return {
      label: "Tek şubede karşılanamıyor",
      description: "Ürünlerin tamamı aynı aktif şubede yeterli stokta görünmüyor.",
      className: "border-warn/20 bg-warn-soft text-warn",
    };
  }

  if (status === 2 || status === "InventoryNotReported") {
    return {
      label: "Stok bilgisi eksik",
      description: "Bu mağaza için gerekli stok kayıtları henüz bildirilmemiş.",
      className: "border-line bg-mist text-ink-muted",
    };
  }

  return {
    label: "Durum doğrulanamadı",
    description: "Stok uygunluğu şu anda doğrulanamıyor.",
    className: "border-line bg-mist text-ink-muted",
  };
}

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
    <Card scale="panel" className="gap-0">
      <header className="flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pine-50 text-pine-600">
            <HeartPulse size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-600">
              Pazora Smart Basket
            </p>
            <h2 className="mt-0.5 text-lg font-bold tracking-tight text-ink">
              Akıllı Sepet Analizi
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-ink-muted">
              Besin değerleri, alerjenler ve beslenme uyumu.
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<RefreshCw size={14} />}
          onClick={() => void load()}
          disabled={nutrition.loading || analysis.loading}
        >
          Yenile
        </Button>
      </header>

      <div className="flex flex-col gap-6 px-5 pb-6 sm:px-6">
        {nutrition.loading && (
          <p className="text-sm text-ink-muted">Besin değerleri hesaplanıyor...</p>
        )}
        {nutrition.error && (
          <Banner tone="danger">{nutrition.error}</Banner>
        )}

        {totals && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15px] font-bold tracking-tight text-ink">
                Sepetin toplam besin değerleri
              </h3>
              <span className="text-xs font-medium text-ink-muted">
                {nutrition.data?.nutrition.calculatedItemCount} ürün hesaplandı
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {nutrients.map(([label, value]) => (
                <div key={label} className="rounded-[12px] border border-line bg-mist px-3.5 py-3">
                  <p className="text-xs font-medium text-ink-muted">{label}</p>
                  <p className="mt-1 text-[17px] font-bold tracking-tight text-ink">{value}</p>
                </div>
              ))}
            </div>
            {(nutrition.data?.nutrition.uncalculatedItems.length ?? 0) > 0 && (
              <Banner tone="warn" className="mt-4">
                <p className="font-bold">Hesaplamaya dahil edilmeyen ürünler</p>
                <div className="mt-1.5 flex flex-col gap-1">
                  {nutrition.data?.nutrition.uncalculatedItems.map((item) => (
                    <p key={item.productId} className="text-xs leading-5">
                      <strong>{item.productName}:</strong> {item.reason}
                    </p>
                  ))}
                </div>
              </Banner>
            )}
          </div>
        )}

        {(nutrition.data?.businessFulfillment?.length ?? 0) > 0 && (
          <section aria-labelledby="basket-fulfillment-heading" className="flex flex-col gap-3">
            <div>
              <h3 id="basket-fulfillment-heading" className="text-[15px] font-bold tracking-tight text-ink">
                Mağaza bazında teslimat uygunluğu
              </h3>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                Her mağaza için tüm sepet ürünlerinin aynı aktif şubeden karşılanıp karşılanamayacağı kontrol edilir.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {nutrition.data?.businessFulfillment?.map((business, index) => {
                const presentation = getFulfillmentPresentation(business.status);
                return (
                  <article
                    key={business.businessId}
                    className={`rounded-[12px] border p-4 ${presentation.className}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold">{business.businessName || `Mağaza ${index + 1}`}</p>
                      <span className="text-xs font-semibold">{presentation.label}</span>
                    </div>
                    <p className="mt-2 text-xs leading-5">{presentation.description}</p>
                    {business.status === 0 || business.status === "Available" ? (
                      <p className="mt-2 text-xs font-semibold">
                        Uygun şube sayısı: {business.eligibleBranchCount}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
            <p className="text-[11px] leading-5 text-ink-faint">
              Kesin şube ve teslimat seçimi ödeme adımında yapılır. Bu kontrol, farklı şubelerdeki stokları birleştirmez.
            </p>
          </section>
        )}

        <div className="flex flex-col gap-4 rounded-[16px] border border-pine-200 bg-pine-50/50 p-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <Wallet size={18} className="text-pine-600" aria-hidden="true" />
            <h3 className="text-[15px] font-bold tracking-tight text-ink">
              Beslenme hedeflerine ve bütçene uygun sepet
            </h3>
          </div>
          <p className="text-xs leading-5 text-ink-muted">
            Yalnızca stokta bulunan, besin profili doğrulanmış ve sağlık tercihleriyle uyumlu
            ürünler değerlendirilir. Girilen bütçe, önerilen ürünlerin toplamını sınırlar.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              label="Toplam bütçe (₺)"
              containerClassName="sm:flex-1"
            />
            <Button
              onClick={() => void findNutritionBasket()}
              disabled={consentRequired || budgetLoading}
              icon={!budgetLoading ? <Sparkles size={15} /> : undefined}
              loading={budgetLoading}
              className="sm:mb-0"
            >
              {budgetLoading ? "Öneriler aranıyor..." : "Akıllı sepet oluştur"}
            </Button>
          </div>
          {consentRequired && (
            <p className="text-xs font-medium text-warn">
              Bu kişiselleştirilmiş öneri için sağlık profilinde açık rıza gerekir.
            </p>
          )}
          {budgetError && <Banner tone="danger">{budgetError}</Banner>}
          {budgetResults && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-ink-soft">
                {budgetResults.length} ürün önerildi
              </p>
              {budgetResults.length === 0 ? (
                <p className="rounded-[12px] border border-line bg-paper p-3 text-sm text-ink-muted">
                  Bu bütçede uygun ve doğrulanmış ürün bulunamadı.
                </p>
              ) : (
                <div className="divide-y divide-line overflow-hidden rounded-[12px] border border-line bg-paper">
                  {budgetResults.map((product) => (
                    <article
                      key={product.productId}
                      className="flex flex-wrap items-start justify-between gap-3 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink">{product.productName}</p>
                        <p className="mt-1 text-xs text-ink-muted">
                          Kaynak: {product.dataSource}
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-ink-soft">
                          {product.reasons.map((reason, index) => (
                            <li key={index}>{reason}</li>
                          ))}
                        </ul>
                      </div>
                      <span className="text-sm font-bold text-pine-700">
                        {product.currency === 0
                          ? formatMoney(product.price)
                          : `${product.price.toLocaleString("tr-TR")} ${String(product.currency)}`}
                      </span>
                    </article>
                  ))}
                  <p className="bg-mist p-3 text-xs font-bold text-ink-soft">
                    Toplam:{" "}
                    {formatMoney(
                      budgetResults.reduce((sum, item) => sum + item.price, 0),
                    )}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {consentRequired && (
          <Banner tone="warn">
            <p className="font-bold">Kişisel sağlık analizi için açık rıza gerekli.</p>
            <p className="mt-1 leading-6">
              Besin değerleri hesaplanmaya devam eder. Alerjen, beslenme tercihi ve kişisel
              alternatif analizi yalnızca sağlık profiliniz için açık rıza verdiğinizde
              kullanılabilir.
            </p>
          </Banner>
        )}

        {analysis.loading && (
          <p className="text-sm text-ink-muted">Alerjen ve beslenme uyumu kontrol ediliyor...</p>
        )}
        {analysis.error && <Banner tone="warn">{analysis.error}</Banner>}

        {analysis.data && !consentRequired && (
          <>
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
                <ShieldCheck size={18} className="text-pine-600" aria-hidden="true" />
                Ürün güvenliği ve uyumu
              </h3>
              <div className="divide-y divide-line overflow-hidden rounded-[12px] border border-line bg-paper">
                {analysis.data.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex flex-wrap items-start justify-between gap-3 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.productName}</p>
                      <p className="mt-1 text-xs text-ink-muted">
                        Alerjen: {item.allergenStatus}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        Beslenme uyumu:{" "}
                        {item.dietaryStatuses.length
                          ? item.dietaryStatuses.join(", ")
                          : "Kayıtlı tercih yok"}
                      </p>
                      <p className="mt-1 text-xs text-ink-faint">
                        Besin verisi: {item.isNutritionDataVerified ? "Doğrulanmış" : "Doğrulanmamış"} ·
                        {" "}Stok: {item.isAvailable ? "Mevcut" : "Mevcut değil"}
                      </p>
                    </div>
                    <span
                      className={
                        item.needsReview
                          ? "inline-flex items-center gap-1 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn"
                          : "inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok"
                      }
                    >
                      {item.needsReview ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}
                      {item.needsReview ? "Kontrol gerekli" : "Uygun görünüyor"}
                    </span>
                  </div>
                ))}
                {analysis.data.items.length === 0 && (
                  <p className="p-4 text-sm text-ink-muted">
                    Analiz edilecek gıda ürünü bulunamadı.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-[15px] font-bold tracking-tight text-ink">
                Güvenli ürün alternatifleri
              </h3>
              {analysis.data.safeAlternatives.length === 0 ? (
                <p className="rounded-[12px] border border-line bg-mist p-4 text-sm text-ink-muted">
                  Şu anda uygun ve doğrulanmış alternatif bulunamadı.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {analysis.data.safeAlternatives.map((product) => (
                    <article
                      key={product.productId}
                      className="rounded-[12px] border border-line bg-paper p-4"
                    >
                      <p className="font-semibold text-ink">{product.productName}</p>
                      <p className="mt-2 text-xs text-ink-muted">
                        Veri kaynağı: {product.dataSource}
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-ink-soft">
                        {product.reasons.map((reason, index) => (
                          <li key={index}>{reason}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              )}
            </div>
            <p className="text-xs leading-5 text-ink-faint">
              {analysis.data.nutritionTotalsNote}
            </p>
          </>
        )}
      </div>
    </Card>
  );
}
