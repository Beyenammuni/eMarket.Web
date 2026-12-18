import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, Leaf, Package, RefreshCw, TicketPercent } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getMerchantSurplusOpportunities,
  type MerchantSurplusOpportunity,
} from "../../api/merchant-surplus.api";

const numberFormat = new Intl.NumberFormat("tr-TR");

function ConfidenceLabel({ value }: { value: string }) {
  const moderate = value === "Moderate";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${moderate ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
      {moderate ? "Orta güven" : "Düşük güven"}
    </span>
  );
}

function OpportunityCard({ item }: { item: MerchantSurplusOpportunity }) {
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-gray-900">{item.productName}</h2>
          <p className="mt-1 text-sm text-gray-500">{item.signal}</p>
        </div>
        <ConfidenceLabel value={item.confidence} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Mevcut stok</p>
          <p className="mt-1 text-xl font-bold text-gray-900">{numberFormat.format(item.availableUnits)}</p>
        </div>
        <div className="rounded-xl bg-gray-50 p-3">
          <p className="text-xs text-gray-500">14 günlük tahmini talep</p>
          <p className="mt-1 text-xl font-bold text-gray-900">{numberFormat.format(item.estimated14DayDemand)}</p>
        </div>
        <div className="rounded-xl bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Tahmini stok kapsamı</p>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {item.estimatedStockCoverDays == null ? "—" : `${numberFormat.format(item.estimatedStockCoverDays)} gün`}
          </p>
        </div>
        <div className="col-span-2 rounded-xl bg-amber-50 p-3 sm:col-span-1">
          <p className="text-xs text-amber-800">İncelenecek fazla miktar</p>
          <p className="mt-1 text-xl font-bold text-amber-900">{numberFormat.format(item.estimatedExcessUnits)}</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Önerilen inceleme</p>
        <p className="mt-1 text-sm leading-6 text-gray-700">{item.recommendedAction}</p>
      </div>

      {item.requiresExpiryReview && (
        <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-amber-700">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          İndirim veya bağış kararı vermeden önce parti/son kullanma tarihi, saklama koşulları ve gerçek şube stoğu manuel doğrulanmalıdır.
        </p>
      )}
      <Link
        to={`/promotions?surplusProductId=${encodeURIComponent(item.productId)}`}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
      >
        Bu ürün için kampanya taslağı oluştur <ArrowRight size={16} />
      </Link>
    </article>
  );
}

export default function MerchantSurplusPage() {
  const [items, setItems] = useState<MerchantSurplusOpportunity[]>([]);
  const [asOfUtc, setAsOfUtc] = useState("");
  const [method, setMethod] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");
      const result = await getMerchantSurplusOpportunities();
      setItems(result.opportunities ?? []);
      setAsOfUtc(result.asOfUtc);
      setMethod(result.method);
    } catch {
      setError("Fazla stok fırsatları yüklenemedi. Mağaza yetkinizi ve bağlantınızı kontrol edip tekrar deneyin.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Leaf size={22} />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Fazla Stok Fırsatları</h1>
              <p className="mt-1 text-sm text-gray-500">Eldeki stoğu satış geçmişiyle karşılaştırıp inceleme fırsatlarını belirleyin.</p>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void load(true)}
          disabled={loading || refreshing}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Yenile
        </button>
      </header>

      <section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
        <div className="flex items-start gap-3">
          <Leaf size={20} className="mt-0.5 shrink-0 text-emerald-700" />
          <div>
            <h2 className="font-semibold text-emerald-950">Amaç: elde kalma riskini erken fark etmek</h2>
            <p className="mt-1 text-sm leading-6 text-emerald-900/80">
              Bu ekran, mevcut stok ile son 30 günlük satış hızını karşılaştırır. Sonuçlar mağaza yöneticisinin incelemesi için karar destek sinyalidir; otomatik indirim veya bağış yapmaz.
            </p>
          </div>
        </div>
      </section>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white py-16 text-sm text-gray-500">
          <RefreshCw size={18} className="animate-spin text-emerald-600" />
          Fırsatlar hesaplanıyor...
        </div>
      ) : error ? null : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <Package size={30} className="mx-auto text-gray-400" />
          <h2 className="mt-3 font-semibold text-gray-900">Şu anda incelenecek fırsat bulunamadı</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-500">
            Bu, stok ve satış verilerinde mevcut kurallara uyan bir fazla stok sinyali bulunmadığı anlamına gelir. Ürünlerin gerçek stok ve satış kayıtlarının güncel olduğundan emin olun.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
            <span>{items.length} inceleme fırsatı</span>
            {asOfUtc && <span>Hesaplama: {new Date(asOfUtc).toLocaleString("tr-TR")}</span>}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {items.map((item) => <OpportunityCard key={item.productId} item={item} />)}
          </div>
        </>
      )}

      <section className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Sonraki adım: değerlendirme ve kampanya</h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Ürünün son kullanma tarihi ve saklama koşulları doğrulandıktan sonra mağaza yöneticisi uygun bir kampanya oluşturabilir. Öneri listesi tek başına ürünün bozulmaya yakın olduğunu kanıtlamaz.
        </p>
        <Link to="/promotions" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
          Kampanya yönetimine git <TicketPercent size={16} /> <ArrowRight size={16} />
        </Link>
      </section>

      <p className="text-xs leading-5 text-gray-400">
        Hesaplama yöntemi: {method || "Son 30 günlük satış ortalaması ve 14 günlük planlama ufku."}
        {" "}Tahmin doğruluğu ölçülmemiştir. Bu ekran henüz son kullanma tarihlerini izlemez ve önlenen gıda atığını ölçmez.
      </p>
    </div>
  );
}
