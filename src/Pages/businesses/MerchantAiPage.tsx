import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BrainCircuit, Boxes, CalendarDays, CheckCircle2, LockKeyhole, Sparkles, Store, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import Card from "../../shared/ui/Card";
import { Select } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatCount, formatMoney } from "../../shared/lib/format";
import { getMyBusinesses, getSellerPlanFeatures, type Business, type SellerPlanFeatures } from "../../api/businesses.api";
import { getMerchantAiInsights, type MerchantAiInsights } from "../../api/merchant-ai.api";
import MerchantAiChatPanel from "./MerchantAiChatPanel";
import MerchantReplenishmentPanel from "./MerchantReplenishmentPanel";
import MerchantDemandBacktestPanel from "./MerchantDemandBacktestPanel";

const number = (value: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(value || 0);
const qualitySeverityLabel = (severity: number) => severity === 2 ? "Hata" : severity === 1 ? "Uyarı" : "Bilgi";
const qualitySeverityClass = (severity: number) => severity === 2 ? "border-red-200 bg-red-50 text-red-800" : severity === 1 ? "border-amber-200 bg-amber-50 text-amber-800" : "border-slate-200 bg-slate-50 text-slate-700";
const dateRange = (days: number) => {
  const to = new Date();
  const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000);
  return { fromUtc: from.toISOString(), toUtc: to.toISOString() };
};

export default function MerchantAiPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [features, setFeatures] = useState<SellerPlanFeatures | null>(null);
  const [insights, setInsights] = useState<MerchantAiInsights | null>(null);
  const [days, setDays] = useState(30);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMyBusinesses().then(items => {
      if (!active) return;
      const available = items.filter(item => item.status?.toLowerCase() === "active");
      setBusinesses(available);
      setBusinessId(available[0]?.id ?? "");
    }).catch(() => {
      if (active) setError("Mağaza bilgileri yüklenemedi.");
    }).finally(() => {
      if (active) setLoadingBusinesses(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!businessId) { setFeatures(null); setInsights(null); return; }
    let active = true;
    setLoading(true);
    setError("");
    setInsights(null);
    getSellerPlanFeatures(businessId).then(async planFeatures => {
      if (!active) return;
      setFeatures(planFeatures);
      if (!planFeatures.ai?.merchantAssistant) return;
      const range = dateRange(days);
      const result = await getMerchantAiInsights(businessId, range.fromUtc, range.toUtc);
      if (active) setInsights(result);
    }).catch((e) => {
      if (active) {
        const status = (e as { response?: { status?: number } })?.response?.status;
        setError(status === 403
          ? "Bu özellik için aktif Pazora PRO aboneliği ve mağaza görüntüleme yetkisi gerekir."
          : "Yapay zekâ içgörüleri alınamadı. Lütfen tekrar deneyin.");
      }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [businessId, days]);

  const summary = insights?.salesSummary;
  const operational = insights?.operationalInsights;
  const topProducts = useMemo(() => insights?.topProducts ?? [], [insights]);

  if (loadingBusinesses) {
    return <LoadingState label="Mağazalarınız yükleniyor…" className="min-h-72" />;
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-7">
      <PageHeader
        eyebrow={
          <span className="flex items-center gap-2">
            <Sparkles size={14} aria-hidden="true" /> PAZORA INTELLIGENCE
          </span>
        }
        title="Yapay zekâ işletme asistanı"
        description="Satış, ürün ve stok verilerinizi analiz edin; talep sinyallerini ve operasyonel fırsatları tek ekranda görün."
        actions={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label="Mağaza seçin"
              value={businessId}
              onChange={e => setBusinessId(e.target.value)}
              leadingIcon={<Store size={16} />}
              options={businesses.map(b => ({ value: b.id, label: b.name }))}
              className="sm:min-w-52"
            />
            <Select
              aria-label="Analiz dönemi"
              value={days}
              onChange={e => setDays(Number(e.target.value))}
              leadingIcon={<CalendarDays size={16} />}
              options={[
                { value: 7, label: "Son 7 gün" },
                { value: 30, label: "Son 30 gün" },
                { value: 90, label: "Son 90 gün" },
              ]}
            />
          </div>
        }
      />

      {!businesses.length && (
        <Card>
          <EmptyState
            icon={<Store size={24} aria-hidden="true" />}
            title="Henüz aktif mağazanız yok"
            description="AI analizini kullanmak için önce bir mağaza oluşturun."
            action={<Link to="/businesses"><Button>Mağaza oluştur</Button></Link>}
          />
        </Card>
      )}

      {error && <Banner tone="danger">{error}</Banner>}

      {businessId && features && !features.ai?.merchantAssistant && (
        <div className="relative overflow-hidden rounded-[20px] border border-sand-300 bg-sand-50/60 p-8 shadow-soft sm:p-10">
          <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-sand-100 blur-3xl" />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-sand-100 px-3 py-1.5 text-xs font-bold tracking-wide text-sand-600">
              <LockKeyhole size={13} aria-hidden="true" /> PAZORA PRO
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink">İşletme zekâsını etkinleştirin</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              AI satış özeti, işletme içgörüleri ve mağaza verilerinizle sohbet etmek için Pazora Pro
              Merchant Assistant özelliği gerekir. Talep ve tedarik motoru ayrı bir Pro özelliğidir.
            </p>
            <Link to="/seller-plans" className="mt-6 inline-flex">
              <Button size="lg">PRO planını görüntüle →</Button>
            </Link>
          </div>
        </div>
      )}

      {loading && <LoadingState label="İşletme verileri analiz ediliyor…" className="min-h-56" />}

      {businessId && features?.ai?.demandForecasting && (
        <MerchantReplenishmentPanel businessId={businessId} />
      )}

      {businessId && features && !features.ai?.demandForecasting && (
        <div className="rounded-[18px] border border-sand-300 bg-sand-50/60 p-6">
          <div className="flex items-start gap-3">
            <LockKeyhole size={19} className="mt-0.5 shrink-0 text-sand-600" aria-hidden="true" />
            <div>
              <h2 className="font-semibold text-ink">Pazora AI talep ve tedarik motoru</h2>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                Şube bazlı talep sinyalleri, tedarikçi teslim süresi, güvenlik stoğu, açık siparişler,
                kapasite kısıtları ve geriye dönük tahmin testi Pazora Pro talep planlama özelliğine dahildir.
              </p>
              <Link to="/seller-plans" className="mt-4 inline-flex">
                <Button size="lg">Talep planlama özelliğini görüntüle →</Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {insights && !loading && <>
        <MerchantAiChatPanel businessId={businessId} {...dateRange(days)} />
        {features?.ai?.demandForecasting && (
          <MerchantDemandBacktestPanel businessId={businessId} />
        )}
        <section aria-labelledby="merchant-data-quality-title" className="border border-[#E1EAE3] bg-white">
          <div className="flex flex-col gap-2 border-b border-[#EDF2EE] p-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#27805A]"><AlertTriangle size={17}/><span className="text-[11px] font-bold tracking-[0.16em]">VERİ KALİTESİ</span></div>
              <h2 id="merchant-data-quality-title" className="mt-2 font-semibold text-[#173C2B]">Satış verisi güvenilirlik kontrolü</h2>
              <p className="mt-1 text-xs text-[#82958A]">Seçilen dönem: {insights.dataQuality.daysWithSalesRows}/{insights.dataQuality.calendarDays} takvim gününde satış satırı mevcut.</p>
            </div>
            <span className={`inline-flex w-fit border px-3 py-1.5 text-xs font-semibold ${insights.dataQuality.isValid ? "border-[#D5E8D9] bg-[#F2F8F3] text-[#276B43]" : "border-red-200 bg-red-50 text-red-800"}`}>
              {insights.dataQuality.isValid ? "Kritik tutarsızlık bulunmadı" : "Analiz güvenilir değil"}
            </span>
          </div>
          {insights.dataQuality.diagnostics.length ? (
            <div className="divide-y divide-[#EDF2EE]">
              {insights.dataQuality.diagnostics.map((item, index) => (
                <div key={`${item.code}-${index}`} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><span className={`border px-2 py-0.5 text-[11px] font-semibold ${qualitySeverityClass(item.severity)}`}>{qualitySeverityLabel(item.severity)}</span><code className="text-[11px] text-[#718579]">{item.code}</code></div>
                    <p className="mt-2 text-sm leading-5 text-[#52685A]">{item.message}</p>
                  </div>
                  <span className="shrink-0 text-xs text-[#82958A]">Etkilenen kayıt: {number(item.affectedRecords)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-5 text-sm text-[#52685A]">Bu rapor aralığında analiz edilen satış ve ürün sinyallerinde tanımlı bir tutarsızlık bulunmadı.</p>
          )}
          {insights.dataQuality.daysWithoutSalesRows > 0 && <p className="border-t border-[#EDF2EE] bg-[#FAFCFA] px-5 py-3 text-xs leading-5 text-[#718579]">Satış satırı bulunmayan günler otomatik olarak sıfır talep kabul edilmemelidir. Mevcut kaynak, gerçek sıfır satış ile eksik veri gününü ayırt edemiyor.</p>}
        </section>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Toplam gelir" value={formatMoney(summary?.totalRevenue ?? 0)} hint="Seçilen dönem" icon={TrendingUp} />
          <StatCard label="Ödenen sipariş" value={formatCount(summary?.paidOrdersCount ?? 0)} hint="Başarılı sipariş sayısı" icon={CheckCircle2} tone="pine" />
          <StatCard label="Satılan ürün adedi" value={formatCount(summary?.totalUnitsSold ?? 0)} hint="Toplam satılan birim" icon={Boxes} tone="sand" />
          <StatCard label="Stok uyarıları" value={formatCount(operational?.stockAlerts.length ?? 0)} hint="Tükenen veya kritik stoklar" icon={AlertTriangle} tone="warn" />
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
          <Card className="p-6">
            <div className="flex items-center gap-2 text-pine-600">
              <BrainCircuit size={19} aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-[0.14em]">AI ANALİZİ</span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-ink">Mağazanız için değerlendirme</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-ink-soft">{insights.explanation}</p>
            <p className="mt-5 border-t border-line pt-4 text-[11px] text-ink-faint">
              Model: {insights.model} · Sağlayıcı: {insights.provider}
            </p>
          </Card>
          <Card className="border-pine-200 bg-pine-50/50 p-6">
            <div className="flex items-center gap-2 text-pine-600">
              <Activity size={19} aria-hidden="true" />
              <span className="text-[11px] font-bold tracking-[0.14em]">TALEP TAHMİNİ</span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-ink">Önümüzdeki 7 gün</h2>
            <p className="mt-4 text-4xl font-semibold text-pine-700">
              {formatCount(insights.demandForecast.estimatedUnits)} <span className="text-base font-medium">adet</span>
            </p>
            <p className="mt-2 text-xs leading-5 text-ink-muted">{insights.demandForecast.method}</p>
            <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted">
              <CalendarDays size={14} aria-hidden="true" />
              {insights.demandForecast.historicalDaysWithSales}/{insights.demandForecast.sampleDays} gün satış kaydı bulunan örnek gün
            </div>
            <p className="mt-3 border-t border-pine-200 pt-3 text-xs leading-5 text-ink-muted">
              {insights.demandForecast.dataCoverage}. Bu tahmin geçmiş ortalamaya dayanır; doğruluğu ölçülmemiştir.
            </p>
          </Card>
        </section>


        <section className="border border-[#DCE9DF] bg-white">
          <div className="flex flex-col gap-2 border-b border-[#EDF2EE] p-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#27805A]"><Boxes size={17}/><span className="text-[11px] font-bold tracking-[0.16em]">ÜRÜN BAZLI TAHMİN</span></div>
              <h2 className="mt-2 font-semibold text-[#173C2B]">Önümüzdeki 7 gün için beklenen talep</h2>
              <p className="mt-1 text-xs text-[#82958A]">Son 7 takvim gününün ürün bazlı günlük satış ortalaması kullanılır.</p>
            </div>
            <span className="text-xs text-[#718579]">{insights.productDemandForecasts.length} ürün tahmin edildi</span>
          </div>
          {insights.productDemandForecasts.length ? (
            <div className="divide-y divide-[#EDF2EE]">
              {insights.productDemandForecasts.slice(0, 12).map((item, index) => {
                const maxUnits = Math.max(...insights.productDemandForecasts.slice(0, 12).map(product => product.estimatedUnits), 1);
                const width = Math.max(3, (item.estimatedUnits / maxUnits) * 100);
                return (
                  <div key={item.productId} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#F0F5F1] text-[11px] font-semibold text-[#47745A]">{index + 1}</span>
                        <span className="truncate text-sm font-medium text-[#365443]">{item.productName}</span>
                      </div>
                      <div className="ml-10 mt-3 h-1.5 overflow-hidden rounded-full bg-[#EDF2EE]">
                        <div className="h-full rounded-full bg-[#5C9A72]" style={{ width: `${width}%` }} />
                      </div>
                      <p className="ml-10 mt-1 text-[11px] text-[#91A096]">{item.dataCoverage} · Günlük ortalama {number(item.averageDailyUnits)} adet</p>
                    </div>
                    <div className="pl-10 sm:pl-0 sm:text-right">
                      <p className="text-lg font-semibold text-[#176B45]">{number(item.estimatedUnits)} <span className="text-xs font-medium">adet</span></p>
                      <p className="text-[11px] text-[#82958A]">7 günlük tahmin</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-[#82958A]">Bu dönemde ürün bazlı satış verisi bulunamadı.</p>
          )}
          <div className="border-t border-[#EDF2EE] bg-[#FAFCFA] px-5 py-3 text-xs leading-5 text-[#718579]">
            <span className="font-semibold text-[#9A6B2C]">Doğruluk henüz ölçülmedi.</span> Bu değerler tahmindir; geçmişteki eksik günler sıfır satış olarak değerlendirilir. Stokta ürün bulunmaması satış talebini olduğundan düşük gösterebilir.
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <Card title="En çok satan ürünler" description="Seçilen döneme göre ürün performansı">
            {topProducts.length ? (
              <div className="divide-y divide-line">
                {topProducts.map((item, index) => (
                  <div key={item.productId} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-xs font-bold text-pine-700">
                        {index + 1}
                      </span>
                      <span className="truncate text-sm font-medium text-ink-soft">{item.productName}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-ink">{formatCount(item.quantitySold)} adet</p>
                      <p className="text-xs text-ink-muted">{formatMoney(item.revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="Bu dönemde ürün satış verisi bulunamadı." className="py-8" />
            )}
          </Card>
          <Card title="Stok ve operasyon sinyalleri" description="Mevcut stok ve son 30 günlük satış geçmişi">
            {operational?.stockAlerts.length ? (
              <div className="divide-y divide-line">
                {operational.stockAlerts.slice(0, 8).map(item => (
                  <div key={item.productId} className="flex items-center justify-between gap-4 px-5 py-3 sm:px-6">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-soft">{item.productName}</p>
                      <p className="text-xs text-ink-muted">
                        {item.severity === "OutOfStock" ? "Stok tükendi" : "14 günlük talebe göre düşük stok"}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-warn">{formatCount(item.availableUnits)} adet</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<CheckCircle2 size={24} className="text-ok" aria-hidden="true" />}
                title="Kritik stok uyarısı bulunmuyor"
                className="py-8"
              />
            )}
          </Card>
        </section>

        <Card title="Mağazadaki mevcut ürünler" description="Seçili mağaza veya şubenin güncel kullanılabilir stok miktarları">
          {operational?.inventoryProducts.length ? (
            <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-3">
              {operational.inventoryProducts.map(item => (
                <div key={item.productId} className="flex items-center justify-between gap-3 bg-paper px-5 py-4">
                  <span className="min-w-0 truncate text-sm font-medium text-ink-soft">{item.productName}</span>
                  <span className={`shrink-0 text-sm font-semibold ${item.availableUnits > 0 ? "text-pine-700" : "text-warn"}`}>
                    {formatCount(item.availableUnits)} adet
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Seçili kapsamda aktif ürün bulunamadı." className="py-8" />
          )}
        </Card>

        <Card title="Yeniden sipariş önerileri" description="14 günlük geçmiş talep hedefiyle mevcut stok arasındaki fark">
          {operational?.reorderSuggestions.length ? (
            <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-3">
              {operational.reorderSuggestions.slice(0, 9).map(item => (
                <div key={item.productId} className="bg-paper p-5">
                  <p className="font-medium text-ink-soft">{item.productName}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
                    <span>Mevcut: {formatCount(item.availableUnits)}</span>
                    <span>14 günlük hedef: {formatCount(item.estimated14DayDemand)}</span>
                  </div>
                  <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-pine-700">
                    <ArrowUpRight size={15} aria-hidden="true" /> {formatCount(item.suggestedUnits)} adet önerilir
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Şu anda yeniden sipariş önerisi bulunmuyor." className="py-8" />
          )}
        </Card>

        {operational?.slowMovingProducts.length ? (
          <Card title="Yavaş hareket eden ürünler" description="Önceki 30 günde satışı olup son 30 günde satışı olmayan ürünler">
            <div className="divide-y divide-line">
              {operational.slowMovingProducts.slice(0, 8).map(item => (
                <div key={item.productId} className="flex items-center justify-between px-5 py-3 sm:px-6">
                  <span className="text-sm text-ink-soft">{item.productName}</span>
                  <span className="flex items-center gap-1 text-xs text-warn">
                    <ArrowDownRight size={14} aria-hidden="true" /> {formatCount(item.unitsPrevious30Days)} önceki satış
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ) : null}
        <p className="text-xs leading-5 text-ink-faint">
          AI çıktıları karar desteği içindir. Talep tahmini 7 günlük hareketli ortalamaya dayanır; tahmin doğruluğu henüz
          ölçülmemiştir. Önerileri uygulamadan önce stok ve tedarik koşullarınızı kontrol edin.
        </p>
      </>}
    </div>
  );
}
