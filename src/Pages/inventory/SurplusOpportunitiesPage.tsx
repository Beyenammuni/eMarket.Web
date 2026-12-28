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
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { Select } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatCount, formatDateTime } from "../../shared/lib/format";
import { getMyBusinesses, type Business } from "../../api/businesses.api";
import {
  getMerchantSurplusOpportunities,
  type MerchantSurplusOpportunity,
} from "../../api/merchant-surplus.api";

function ConfidenceLabel({ value }: { value: string }) {
  const moderate = value === "Moderate";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
        moderate
          ? "bg-ok-soft text-ok"
          : "bg-warn-soft text-warn"
      }`}
    >
      {moderate ? <CheckCircle2 size={13} aria-hidden="true" /> : <AlertTriangle size={13} aria-hidden="true" />}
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
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-ink">
              {opportunity.productName}
            </h2>
            <ConfidenceLabel value={opportunity.confidence} />
          </div>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            {opportunity.signal}
          </p>
        </div>
        <div className="shrink-0 rounded-[12px] border border-warn/25 bg-warn-soft px-4 py-3">
          <p className="text-xs font-medium text-warn">İncelenecek tahmini fazla</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">
            {formatCount(opportunity.estimatedExcessUnits)}
            <span className="ml-1 text-xs font-medium">adet</span>
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-[12px] border border-line bg-mist p-3">
          <p className="text-xs text-ink-muted">Mevcut kullanılabilir stok</p>
          <p className="mt-1 text-[17px] font-semibold text-ink">
            {formatCount(opportunity.availableUnits)} adet
          </p>
        </div>
        <div className="rounded-[12px] border border-line bg-mist p-3">
          <p className="text-xs text-ink-muted">14 günlük talep tahmini</p>
          <p className="mt-1 text-[17px] font-semibold text-ink">
            {formatCount(opportunity.estimated14DayDemand)} adet
          </p>
        </div>
        <div className="rounded-[12px] border border-line bg-mist p-3">
          <p className="text-xs text-ink-muted">Stok kapsamı</p>
          <p className="mt-1 text-[17px] font-semibold text-ink">
            {opportunity.estimatedStockCoverDays === null
              ? "Hesaplanamadı"
              : `~${formatCount(opportunity.estimatedStockCoverDays)} gün`}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-r-[10px] border-l-[3px] border-pine-600 bg-pine-50/60 px-4 py-3">
        <p className="text-xs font-semibold text-pine-800">Önerilen inceleme</p>
        <p className="mt-1 text-sm leading-6 text-ink-soft">
          {opportunity.recommendedAction}
        </p>
      </div>

      <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-warn">
        <ShieldAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          İşlem yapmadan önce gerçek şube stoğunu, parti/lot miktarını, son kullanma
          tarihini ve saklama koşullarını doğrulayın.
        </span>
      </div>
    </Card>
  );
}

export default function SurplusOpportunitiesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [opportunities, setOpportunities] = useState<MerchantSurplusOpportunity[]>([]);
  const [calculatedAt, setCalculatedAt] = useState("");
  const [inventoryDiagnostics, setInventoryDiagnostics] = useState({
    excludedUntrackedStockUnits: 0,
    productsWithExcludedUntrackedStock: 0,
    lotInventoryMismatchUnits: 0,
  });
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
      setInventoryDiagnostics({
        excludedUntrackedStockUnits: result.excludedUntrackedStockUnits ?? 0,
        productsWithExcludedUntrackedStock: result.productsWithExcludedUntrackedStock ?? 0,
        lotInventoryMismatchUnits: result.lotInventoryMismatchUnits ?? 0,
      });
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
    <div className="mx-auto flex min-h-full w-full max-w-[1440px] flex-col gap-6">
      <PageHeader
        eyebrow="Mağaza yönetimi / Akıllı stok"
        title={
          <span className="flex items-center gap-2.5">
            <Leaf className="text-pine-600" size={25} aria-hidden="true" />
            Fazla Stok Fırsatları
          </span>
        }
        description="Satış geçmişi ve mevcut stoktan hareketle yönetici incelemesi gerektiren ürünleri belirleyin."
        actions={
          <Button
            variant="secondary"
            icon={<RefreshCw size={15} className={loading ? "animate-spin" : ""} />}
            onClick={() => void loadOpportunities()}
            disabled={loading || !businessId}
          >
            Yenile
          </Button>
        }
      />

      <Select
        label="Mağaza"
        value={businessId}
        disabled={loadingBusinesses || businesses.length === 0}
        onChange={(event) => setBusinessId(event.target.value)}
        options={businesses.map((business) => ({ value: business.id, label: business.name }))}
        containerClassName="max-w-md"
      />

      <section className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="İnceleme bekleyen ürün"
          value={loading ? "—" : String(opportunities.length)}
          icon={TrendingUp}
        />
        <StatCard
          label="Tahmini fazla miktar"
          value={loading ? "—" : formatCount(totalExcess)}
          icon={AlertTriangle}
          tone="warn"
        />
      </section>

      <Banner tone="warn">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 shrink-0" size={19} aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold">
              Bu ekran karar destek aracıdır; son kullanma tarihi tespiti yapmaz.
            </h2>
            <p className="mt-1 text-[13px] leading-6">
              Hesaplama son 30 günlük satış hızını ve 14 günlük planlama aralığını
              kullanır. Sonuçlar gıda israfının gerçekleştiğini veya önlendiğini
              kanıtlamaz. Otomatik indirim, bağış ya da stok değişikliği yapılmaz.
              Fazla stok hesabı yalnızca depolaması doğrulanmış, bloke edilmemiş ve süresi geçmemiş lotları kullanır; lot kaydı olmayan stok hesaba katılmaz. Kampanya oluşturmadan önce ürün ve lot güvenliğini mağaza içinde doğrulayın.
            </p>
            <p className="mt-2 text-xs font-medium">
              Son hesaplama: {calculatedAt ? formatDateTime(calculatedAt) : "—"}
            </p>
          </div>
        </div>
      </Banner>

      {(inventoryDiagnostics.excludedUntrackedStockUnits > 0 ||
        inventoryDiagnostics.lotInventoryMismatchUnits > 0) && (
        <Banner tone="warn">
          <p className="font-semibold">Bazı stok kayıtları fazla stok hesabına dahil edilmedi.</p>
          <p className="mt-1 text-xs leading-5">
            Lot kaydı bulunmayan, depolaması doğrulanmamış, bloke edilmiş veya süresi geçmiş stoklar satılabilir stok sayılmaz.
            Hariç tutulan miktar: {formatCount(inventoryDiagnostics.excludedUntrackedStockUnits)} adet
            ({inventoryDiagnostics.productsWithExcludedUntrackedStock} ürün).
            {inventoryDiagnostics.lotInventoryMismatchUnits > 0
              ? ` Lot kayıtları ile şube stok toplamı arasında ${formatCount(inventoryDiagnostics.lotInventoryMismatchUnits)} adet fark var; kayıtları mutabık hale getirin.`
              : ""}
          </p>
        </Banner>
      )}

      {error && <Banner tone="danger">{error}</Banner>}

      {loadingBusinesses || loading ? (
        <LoadingState label="Fazla stok sinyalleri hesaplanıyor..." />
      ) : !businessId ? (
        <Card>
          <EmptyState
            icon={<Leaf size={24} aria-hidden="true" />}
            title="Aktif mağaza bulunamadı"
            description="Bu ekranı kullanmak için erişiminiz olan bir mağaza gerekir."
          />
        </Card>
      ) : hasLoaded && opportunities.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CheckCircle2 size={24} className="text-ok" aria-hidden="true" />}
            title="İncelenecek fırsat bulunamadı"
            description="Mevcut stok ve satış sinyallerine göre inceleme gerektiren ürün tespit edilmedi."
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {opportunities.map((opportunity) => (
            <OpportunityCard key={opportunity.productId} opportunity={opportunity} />
          ))}
        </div>
      )}

      <footer className="flex items-start gap-2 text-xs leading-5 text-ink-muted">
        <Clock3 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          Öneriler geçmiş verilere dayanır; kampanya veya bağış kararı vermeden önce
          güncel fiziksel stok, şube, varyant ve son kullanma tarihi doğrulanmalıdır.
        </span>
      </footer>
    </div>
  );
}
