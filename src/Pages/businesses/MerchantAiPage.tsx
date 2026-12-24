import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BrainCircuit, Boxes, CalendarDays, CheckCircle2, LockKeyhole, RefreshCw, Sparkles, Store, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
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

  if (loadingBusinesses) return <div className="flex min-h-72 items-center justify-center text-sm text-[#718579]">Mağazalarınız yükleniyor…</div>;

  return (
    <div className="pazora-workspace mx-auto max-w-7xl space-y-7">
      <header className="flex flex-col gap-5 border-b border-[#E2EAE4] pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#27805A]"><Sparkles size={14}/> PAZORA INTELLIGENCE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#163B2A]">Yapay zekâ işletme asistanı</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#718579]">Satış, ürün ve stok verilerinizi analiz edin; talep sinyallerini ve operasyonel fırsatları tek ekranda görün.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative"><Store size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82958A]"/><select aria-label="Mağaza seçin" value={businessId} onChange={e => setBusinessId(e.target.value)} className="w-full border border-[#DCE7DF] bg-white py-3 pl-9 pr-8 text-sm outline-none focus:border-[#27805A] sm:min-w-52">{businesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
          <label className="relative"><CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82958A]"/><select aria-label="Analiz dönemi" value={days} onChange={e => setDays(Number(e.target.value))} className="border border-[#DCE7DF] bg-white py-3 pl-9 pr-8 text-sm outline-none focus:border-[#27805A]"><option value={7}>Son 7 gün</option><option value={30}>Son 30 gün</option><option value={90}>Son 90 gün</option></select></label>
        </div>
      </header>

      {!businesses.length && <div className="border border-[#E1EAE3] bg-white p-10 text-center"><Store size={30} className="mx-auto text-[#8AA092]"/><h2 className="mt-3 font-semibold text-[#173C2B]">Henüz aktif mağazanız yok</h2><p className="mt-1 text-sm text-[#82958A]">AI analizini kullanmak için önce bir mağaza oluşturun.</p><Link to="/businesses" className="mt-5 inline-flex bg-[#176B45] px-5 py-3 text-sm font-semibold text-white">Mağaza oluştur</Link></div>}

      {error && <div role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {businessId && features && !features.ai?.merchantAssistant && (
        <div className="relative overflow-hidden border border-[#E7D9B9] bg-[#FFFCF5] p-8 sm:p-10">
          <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#F7E9C9] blur-3xl"/>
          <div className="relative max-w-2xl"><span className="inline-flex items-center gap-2 bg-[#F8EED8] px-3 py-1.5 text-xs font-bold tracking-wide text-[#9B6A24]"><LockKeyhole size={13}/> PAZORA PRO</span><h2 className="mt-4 text-2xl font-semibold text-[#173C2B]">İşletme zekâsını etkinleştirin</h2><p className="mt-2 text-sm leading-6 text-[#718579]">AI satış özeti, ürün talep tahmini, yavaş hareket eden ürünler ve yeniden sipariş önerileri aktif PRO planıyla kullanılabilir.</p><Link to="/seller-plans" className="mt-6 inline-flex items-center gap-2 bg-[#176B45] px-5 py-3 text-sm font-semibold text-white hover:bg-[#12563E]">PRO planını görüntüle →</Link></div>
        </div>
      )}

      {loading && <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-[#718579]"><RefreshCw size={18} className="animate-spin"/> İşletme verileri analiz ediliyor…</div>}

      {businessId && features?.ai?.merchantAssistant && <MerchantReplenishmentPanel businessId={businessId} />}

      {insights && !loading && <>
        <MerchantAiChatPanel businessId={businessId} {...dateRange(days)} />
        <MerchantDemandBacktestPanel businessId={businessId} />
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
          <div className="border border-[#E1EAE3] bg-white p-5"><div className="flex items-center justify-between text-[#718579]"><span className="text-sm">Toplam gelir</span><TrendingUp size={19}/></div><p className="mt-4 text-2xl font-semibold text-[#173C2B]">{number(summary?.totalRevenue ?? 0)}</p><p className="mt-1 text-xs text-[#82958A]">Seçilen dönem</p></div>
          <div className="border border-[#E1EAE3] bg-white p-5"><div className="flex items-center justify-between text-[#718579]"><span className="text-sm">Ödenen sipariş</span><CheckCircle2 size={19}/></div><p className="mt-4 text-2xl font-semibold text-[#173C2B]">{number(summary?.paidOrdersCount ?? 0)}</p><p className="mt-1 text-xs text-[#82958A]">Başarılı sipariş sayısı</p></div>
          <div className="border border-[#E1EAE3] bg-white p-5"><div className="flex items-center justify-between text-[#718579]"><span className="text-sm">Satılan ürün adedi</span><Boxes size={19}/></div><p className="mt-4 text-2xl font-semibold text-[#173C2B]">{number(summary?.totalUnitsSold ?? 0)}</p><p className="mt-1 text-xs text-[#82958A]">Toplam satılan birim</p></div>
          <div className="border border-[#E1EAE3] bg-white p-5"><div className="flex items-center justify-between text-[#718579]"><span className="text-sm">Stok uyarıları</span><AlertTriangle size={19}/></div><p className="mt-4 text-2xl font-semibold text-[#173C2B]">{number(operational?.stockAlerts.length ?? 0)}</p><p className="mt-1 text-xs text-[#82958A]">Tükenen veya kritik stoklar</p></div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
          <article className="border border-[#E1EAE3] bg-white p-6"><div className="flex items-center gap-2 text-[#27805A]"><BrainCircuit size={19}/><span className="text-xs font-bold tracking-widest">AI ANALİZİ</span></div><h2 className="mt-3 text-lg font-semibold text-[#173C2B]">Mağazanız için değerlendirme</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#52685A]">{insights.explanation}</p><p className="mt-5 border-t border-[#EDF2EE] pt-4 text-[11px] text-[#91A096]">Model: {insights.model} · Sağlayıcı: {insights.provider}</p></article>
          <article className="border border-[#DCE9DF] bg-[#F4F8F5] p-6"><div className="flex items-center gap-2 text-[#27805A]"><Activity size={19}/><span className="text-xs font-bold tracking-widest">TALEP TAHMİNİ</span></div><h2 className="mt-3 text-lg font-semibold text-[#173C2B]">Önümüzdeki 7 gün</h2><p className="mt-4 text-4xl font-semibold text-[#176B45]">{number(insights.demandForecast.estimatedUnits)} <span className="text-base font-medium">adet</span></p><p className="mt-2 text-xs leading-5 text-[#718579]">{insights.demandForecast.method}</p><div className="mt-5 flex items-center gap-2 text-xs text-[#718579]"><CalendarDays size={14}/>{insights.demandForecast.historicalDaysWithSales}/{insights.demandForecast.sampleDays} gün satış kaydı bulunan örnek gün</div><p className="mt-3 border-t border-[#DCE9DF] pt-3 text-xs leading-5 text-[#718579]">{insights.demandForecast.dataCoverage}. Bu tahmin geçmiş ortalamasına dayanır; doğruluğu ölçülmemiştir.</p></article>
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
          <article className="border border-[#E1EAE3] bg-white"><div className="border-b border-[#EDF2EE] p-5"><h2 className="font-semibold text-[#173C2B]">En çok satan ürünler</h2><p className="mt-1 text-xs text-[#82958A]">Seçilen döneme göre ürün performansı</p></div>{topProducts.length ? <div className="divide-y divide-[#EDF2EE]">{topProducts.map((item,index)=><div key={item.productId} className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#EDF5EF] text-xs font-bold text-[#28734A]">{index+1}</span><span className="truncate text-sm font-medium text-[#365443]">{item.productName}</span></div><div className="text-right"><p className="text-sm font-semibold text-[#173C2B]">{number(item.quantitySold)} adet</p><p className="text-xs text-[#82958A]">{number(item.revenue)}</p></div></div>)}</div> : <p className="p-8 text-center text-sm text-[#82958A]">Bu dönemde ürün satış verisi bulunamadı.</p>}</article>
          <article className="border border-[#E1EAE3] bg-white"><div className="border-b border-[#EDF2EE] p-5"><h2 className="font-semibold text-[#173C2B]">Stok ve operasyon sinyalleri</h2><p className="mt-1 text-xs text-[#82958A]">Mevcut stok ve son 30 günlük satış geçmişi</p></div>{operational?.stockAlerts.length ? <div className="divide-y divide-[#EDF2EE]">{operational.stockAlerts.slice(0,8).map(item=><div key={item.productId} className="flex items-center justify-between gap-4 px-5 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-[#365443]">{item.productName}</p><p className="text-xs text-[#82958A]">{item.severity === "OutOfStock" ? "Stok tükendi" : "14 günlük talebe göre düşük stok"}</p></div><span className="text-sm font-semibold text-[#A96B22]">{item.availableUnits} adet</span></div>)}</div> : <div className="p-8 text-center"><CheckCircle2 size={25} className="mx-auto text-[#27805A]"/><p className="mt-2 text-sm font-medium text-[#365443]">Kritik stok uyarısı bulunmuyor</p></div>}</article>
        </section>

        <section className="border border-[#E1EAE3] bg-white">
          <div className="border-b border-[#EDF2EE] p-5">
            <h2 className="font-semibold text-[#173C2B]">Mağazadaki mevcut ürünler</h2>
            <p className="mt-1 text-xs text-[#82958A]">Seçili mağaza veya şubenin güncel kullanılabilir stok miktarları</p>
          </div>
          {operational?.inventoryProducts.length ? (
            <div className="grid gap-px bg-[#EDF2EE] sm:grid-cols-2 xl:grid-cols-3">
              {operational.inventoryProducts.map(item => (
                <div key={item.productId} className="flex items-center justify-between gap-3 bg-white px-5 py-4">
                  <span className="min-w-0 truncate text-sm font-medium text-[#365443]">{item.productName}</span>
                  <span className={`shrink-0 text-sm font-semibold ${item.availableUnits > 0 ? "text-[#176B45]" : "text-[#A96B22]"}`}>
                    {number(item.availableUnits)} adet
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-8 text-center text-sm text-[#82958A]">Seçili kapsamda aktif ürün bulunamadı.</p>
          )}
        </section>

        <section className="border border-[#E1EAE3] bg-white"><div className="border-b border-[#EDF2EE] p-5"><h2 className="font-semibold text-[#173C2B]">Yeniden sipariş önerileri</h2><p className="mt-1 text-xs text-[#82958A]">14 günlük geçmiş talep hedefiyle mevcut stok arasındaki fark</p></div>{operational?.reorderSuggestions.length ? <div className="grid gap-px bg-[#EDF2EE] sm:grid-cols-2 xl:grid-cols-3">{operational.reorderSuggestions.slice(0,9).map(item=><div key={item.productId} className="bg-white p-5"><p className="font-medium text-[#365443]">{item.productName}</p><div className="mt-3 flex items-center justify-between text-xs text-[#82958A]"><span>Mevcut: {item.availableUnits}</span><span>14 günlük hedef: {item.estimated14DayDemand}</span></div><p className="mt-2 flex items-center gap-1 text-sm font-semibold text-[#176B45]"><ArrowUpRight size={15}/> {item.suggestedUnits} adet önerilir</p></div>)}</div> : <p className="p-8 text-center text-sm text-[#82958A]">Şu anda yeniden sipariş önerisi bulunmuyor.</p>}</section>

        {operational?.slowMovingProducts.length ? <section className="border border-[#E1EAE3] bg-white"><div className="border-b border-[#EDF2EE] p-5"><h2 className="font-semibold text-[#173C2B]">Yavaş hareket eden ürünler</h2><p className="mt-1 text-xs text-[#82958A]">Önceki 30 günde satışı olup son 30 günde satışı olmayan ürünler</p></div><div className="divide-y divide-[#EDF2EE]">{operational.slowMovingProducts.slice(0,8).map(item=><div key={item.productId} className="flex items-center justify-between px-5 py-3"><span className="text-sm text-[#365443]">{item.productName}</span><span className="flex items-center gap-1 text-xs text-[#A96B22]"><ArrowDownRight size={14}/> {item.unitsPrevious30Days} önceki satış</span></div>)}</div></section> : null}
        <p className="text-xs leading-5 text-[#91A096]">AI çıktıları karar desteği içindir. Talep tahmini 7 günlük hareketli ortalamaya dayanır; tahmin doğruluğu henüz ölçülmemiştir. Önerileri uygulamadan önce stok ve tedarik koşullarınızı kontrol edin.</p>
      </>}
    </div>
  );
}
