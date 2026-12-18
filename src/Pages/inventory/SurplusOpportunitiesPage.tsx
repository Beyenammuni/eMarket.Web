import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Leaf,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { getMyBusinesses, type Business } from "../../api/businesses.api";
import {
  getMerchantSurplusOpportunities,
  type MerchantSurplusOpportunity,
} from "../../api/merchant-surplus.api";

function ConfidenceLabel({ value }: { value: string }) {
  const moderate = value === "Moderate";

  return (
    <span
      className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-medium ${
        moderate
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
    >
      {moderate ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
      {moderate ? "Orta kanıt" : "Düşük kanıt"}
    </span>
  );
}

function OpportunityCard({
  opportunity,
}: {
  opportunity: MerchantSurplusOpportunity;
}) {
  return (
    <article className="border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900">
              {opportunity.productName}
            </h2>
            <ConfidenceLabel value={opportunity.confidence} />
          </div>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {opportunity.signal}
          </p>
        </div>
        <div className="shrink-0 border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs font-medium text-amber-800">İncelenecek tahmini fazla</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-amber-900">
            {opportunity.estimatedExcessUnits.toLocaleString("tr-TR")}
            <span className="ml-1 text-xs font-medium">adet</span>
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="border border-gray-100 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Mevcut kullanılabilir stok</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {opportunity.availableUnits.toLocaleString("tr-TR")} adet
          </p>
        </div>
        <div className="border border-gray-100 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">14 günlük talep tahmini</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {opportunity.estimated14DayDemand.toLocaleString("tr-TR")} adet
          </p>
        </div>
        <div className="border border-gray-100 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Stok kapsamı</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {opportunity.estimatedStockCoverDays === null
              ? "Hesaplanamadı"
              : `~${opportunity.estimatedStockCoverDays.toLocaleString("tr-TR")} gün`}
          </p>
        </div>
      </div>

      <div className="mt-4 border-l-2 border-emerald-600 bg-emerald-50/60 px-4 py-3">
        <p className="text-xs font-semibold text-emerald-900">Önerilen inceleme</p>
        <p className="mt-1 text-sm leading-6 text-emerald-950">
          {opportunity.recommendedAction}
        </p>
      </div>

      <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-amber-800">
        <ShieldAlert size={15} className="mt-0.5 shrink-0" />
        <span>
          İşlem yapmadan önce gerçek şube stoğunu, parti/lot miktarını, son kullanma
          tarihini ve saklama koşullarını doğrulayın.
        </span>
      </div>
    </article>
  );
}

export default function SurplusOpportunitiesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [opportunities, setOpportunities] = useState<MerchantSurplusOpportunity[]>([]);
  const [calculatedAt, setCalculatedAt] = useState("");
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  const loadOpportunities = useCallback(async () => {
    if (!businessId) {
      setOpportunities([]);
      setHasLoaded(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await getMerchantSurplusOpportunities(businessId);
      setOpportunities(result.opportunities);
      setCalculatedAt(result.asOfUtc);
      setHasLoaded(true);
    } catch {
      setError(
        "Fazla stok fırsatları yüklenemedi. İşletme yetkinizi ve API bağlantısını kontrol edip tekrar deneyin."
      );
      setOpportunities([]);
      setHasLoaded(false);
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      try {
        const result = await getMyBusinesses();
        if (cancelled) return;
        setBusinesses(result);
        setBusinessId(result[0]?.id ?? "");
      } catch {
        if (!cancelled) {
          setError("İşletmeleriniz yüklenemedi.");
        }
      } finally {
        if (!cancelled) setLoadingBusinesses(false);
      }
    }

    void loadBusinesses();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    void loadOpportunities();
  }, [loadOpportunities]);

  const totalExcess = opportunities.reduce(
    (sum, item) => sum + item.estimatedExcessUnits,
    0
  );

  return (
    <div className="min-h-full space-y-6 bg-gray-50/50 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">Mağaza yönetimi / Akıllı stok</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight text-gray-900">
            <Leaf className="text-emerald-700" size={25} />
            Fazla Stok Fırsatları
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            Satış geçmişi ve mevcut stoktan hareketle yönetici incelemesi gerektiren
            ürünleri belirleyin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOpportunities()}
          disabled={loading || !businessId}
          className="inline-flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-emerald-700 hover:text-emerald-700 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Yenile
        </button>
      </header>

      <section className="border border-gray-200 bg-white p-4 sm:p-5">
        <label htmlFor="surplus-business" className="mb-2 block text-sm font-medium text-gray-700">
          Mağaza
        </label>
        <select
          id="surplus-business"
          value={businessId}
          disabled={loadingBusinesses || businesses.length === 0}
          onChange={(event) => setBusinessId(event.target.value)}
          className="w-full max-w-md border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700 disabled:bg-gray-50"
        >
          {businesses.length === 0 && <option value="">Mağaza bulunamadı</option>}
          {businesses.map((business) => (
            <option key={business.id} value={business.id}>
              {business.name}
            </option>
          ))}
        </select>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">İnceleme bekleyen ürün</p>
              <p className="mt-2 text-3xl font-semibold text-gray-900 tabular-nums">
                {loading ? "—" : opportunities.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center bg-emerald-50 text-emerald-700">
              <TrendingUp size={22} />
            </div>
          </div>
        </div>
        <div className="border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tahmini fazla miktar</p>
              <p className="mt-2 text-3xl font-semibold text-amber-700 tabular-nums">
                {loading ? "—" : totalExcess.toLocaleString("tr-TR")}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center bg-amber-50 text-amber-700">
              <AlertTriangle size={22} />
            </div>
          </div>
        </div>
      </section>

      <section className="border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 shrink-0 text-amber-800" size={19} />
          <div>
            <h2 className="text-sm font-semibold text-amber-950">
              Bu ekran karar destek aracıdır; son kullanma tarihi tespiti yapmaz.
            </h2>
            <p className="mt-1 text-sm leading-6 text-amber-900">
              Hesaplama son 30 günlük satış hızını ve 14 günlük planlama aralığını
              kullanır. Sonuçlar gıda israfının gerçekleştiğini veya önlendiğini
              kanıtlamaz. Otomatik indirim, bağış ya da stok değişikliği yapılmaz.
              Kampanya oluşturmadan önce ürün ve lot güvenliğini mağaza içinde doğrulayın.
            </p>
            <p className="mt-2 text-xs font-medium text-amber-900">
              Son hesaplama: {calculatedAt ? new Date(calculatedAt).toLocaleString("tr-TR") : "—"}
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loadingBusinesses || loading ? (
        <div className="flex items-center gap-3 border border-gray-200 bg-white px-5 py-8 text-sm text-gray-500">
          <RefreshCw size={18} className="animate-spin text-emerald-700" />
          Fazla stok sinyalleri hesaplanıyor...
        </div>
      ) : !businessId ? (
        <div className="border border-gray-200 bg-white px-5 py-12 text-center">
          <Leaf className="mx-auto mb-3 text-gray-300" size={30} />
          <h2 className="font-semibold text-gray-800">Aktif mağaza bulunamadı</h2>
          <p className="mt-1 text-sm text-gray-500">
            Bu ekranı kullanmak için erişiminiz olan bir mağaza gerekir.
          </p>
        </div>
      ) : hasLoaded && opportunities.length === 0 ? (
        <div className="border border-gray-200 bg-white px-5 py-12 text-center">
          <CheckCircle2 className="mx-auto mb-3 text-emerald-600" size={30} />
          <h2 className="font-semibold text-gray-800">İncelenecek fırsat bulunamadı</h2>
          <p className="mt-1 text-sm text-gray-500">
            Mevcut stok ve satış sinyallerine göre inceleme gerektiren ürün tespit edilmedi.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {opportunities.map((opportunity) => (
            <OpportunityCard key={opportunity.productId} opportunity={opportunity} />
          ))}
        </div>
      )}

      <footer className="flex items-start gap-2 text-xs leading-5 text-gray-500">
        <Clock3 size={14} className="mt-0.5 shrink-0" />
        <span>
          Öneriler geçmiş verilere dayanır; kampanya veya bağış kararı vermeden önce
          güncel fiziksel stok, şube, varyant ve son kullanma tarihi doğrulanmalıdır.
        </span>
      </footer>
    </div>
  );
}
