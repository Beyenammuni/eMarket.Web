import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowDownToLine, CheckCircle2, Clock3, Loader2, RefreshCw, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
import { getPazoraSellerBranches, type PazoraSellerBranch } from "../../api/pazora-decision.api";
import {
  createPurchaseOrdersFromReplenishment,
  getMerchantReplenishmentPlan,
  type MerchantReplenishmentResponse,
} from "../../api/merchant-replenishment.api";

const number = (value: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value || 0);
const money = (value: number, currency: string) => new Intl.NumberFormat("tr-TR", {
  style: "currency", currency: currency || "TRY", maximumFractionDigits: 2,
}).format(value || 0);

export default function MerchantReplenishmentPanel({ businessId }: { businessId: string }) {
  const [branches, setBranches] = useState<PazoraSellerBranch[]>([]);
  const [branchId, setBranchId] = useState("");
  const [serviceLevel, setServiceLevel] = useState(95);
  const [lookbackDays, setLookbackDays] = useState(28);
  const [result, setResult] = useState<MerchantReplenishmentResponse | null>(null);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedOrders, setSelectedOrders] = useState<Record<string, { productId: string; supplyOfferId: string }>>({});
  const [creatingOrders, setCreatingOrders] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoadingBranches(true);
    setBranches([]);
    setBranchId("");
    setResult(null);
    setSelectedOrders({});
    setOrderMessage("");
    setError("");
    getPazoraSellerBranches(businessId)
      .then(items => {
        if (!active) return;
        const available = items.filter(item => item.isActive);
        setBranches(available);
        setBranchId(available.find(item => item.isMain)?.id ?? available[0]?.id ?? "");
      })
      .catch((e) => {
        if (!active) return;
        const status = (e as { response?: { status?: number } })?.response?.status;
        setError(status === 403 ? "Bu mağaza için şube görüntüleme yetkiniz bulunmuyor." : "Şube bilgileri alınamadı.");
      })
      .finally(() => { if (active) setLoadingBranches(false); });
    return () => { active = false; };
  }, [businessId]);

  useEffect(() => {
    if (!businessId || !branchId) { setResult(null); setLoading(false); return; }
    let active = true;
    setLoading(true);
    setError("");
    setResult(null);
    setSelectedOrders({});
    setOrderMessage("");
    getMerchantReplenishmentPlan(businessId, branchId, serviceLevel, lookbackDays)
      .then(data => { if (active) setResult(data); })
      .catch((e) => {
        if (!active) return;
        const status = (e as { response?: { status?: number } })?.response?.status;
        setError(status === 402
          ? "Bu motor Pazora Pro talep planlama özelliği gerektirir. Abonelik planınızı kontrol edin."
          : status === 403
            ? "Yeniden tedarik planı için Products.ManageStock yetkisi gerekir. Mağaza rolünüzü kontrol edin."
            : status === 404
            ? "Seçilen şube aktif değil veya bu mağazaya ait değil."
            : status === 400
              ? "Analiz parametreleri geçersiz. Farklı bir dönem veya hizmet seviyesi seçin."
              : "Yeniden tedarik planı alınamadı. Lütfen tekrar deneyin.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [businessId, branchId, serviceLevel, lookbackDays]);

  async function handleCreatePurchaseOrders() {
    if (!businessId || !branchId || creatingOrders) return;
    const selected = Object.values(selectedOrders);
    if (selected.length === 0) return;
    setCreatingOrders(true);
    setError("");
    setOrderMessage("");
    try {
      const response = await createPurchaseOrdersFromReplenishment({
        businessId,
        branchId,
        serviceLevelPercent: serviceLevel,
        lookbackDays,
        selectedOrders: selected,
      });
      setOrderMessage(response.message);
      setSelectedOrders({});
      try {
        const refreshed = await getMerchantReplenishmentPlan(businessId, branchId, serviceLevel, lookbackDays);
        setResult(refreshed);
      } catch {
        setError("Siparişler oluşturuldu ancak plan yenilenemedi. Sipariş geçmişinden durumlarını kontrol edin.");
      }
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(status === 402
        ? "Bu işlem Pazora Pro talep planlama özelliği gerektirir."
        : status === 403
          ? "Bu mağaza için stok yönetimi yetkiniz bulunmuyor."
          : status === 409
            ? "Stok, tedarikçi kapasitesi veya teklif koşulları değişti. Planı yenileyip tekrar seçin."
            : "Satın alma siparişleri oluşturulamadı. Lütfen planı yenileyip tekrar deneyin.");
    } finally {
      setCreatingOrders(false);
    }
  }

  const products = result?.plan.products ?? [];
  const totals = useMemo(() => products.reduce((acc, product) => {
    acc.products += 1;
    acc.suggestions += product.supplierScenarios.filter(x => x.calculation.suggestedOrderUnits > 0).length;
    acc.capacityShortfalls += product.supplierScenarios.filter(x => x.calculation.supplierCapacityShortfallUnits > 0).length;
    return acc;
  }, { products: 0, suggestions: 0, capacityShortfalls: 0 }), [products]);

  return (
    <section className="space-y-5 border border-[#DCE9DF] bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-[#27805A]"><Truck size={15}/> RETAIL INTELLIGENCE</p>
          <h2 className="mt-2 text-xl font-semibold text-[#173C2B]">Tedarik ve yeniden sipariş planı</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#718579]">Talep değişkenliği, tedarikçi teslim süresi, güvenlik stoğu ve açık siparişleri birlikte değerlendirir.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="text-xs text-[#718579]">Şube
            <select aria-label="Şube seçin" value={branchId} onChange={e => setBranchId(e.target.value)} disabled={loadingBranches || branches.length === 0} className="mt-1 block min-w-44 border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#365443] outline-none focus:border-[#27805A]">
              {branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}{branch.isMain ? " · Ana şube" : ""}</option>)}
            </select>
          </label>
          <label className="text-xs text-[#718579]">Hizmet seviyesi
            <select aria-label="Hedef hizmet seviyesi" value={serviceLevel} onChange={e => setServiceLevel(Number(e.target.value))} className="mt-1 block border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#365443] outline-none focus:border-[#27805A]">
              {[90, 95, 97, 99].map(value => <option key={value} value={value}>%{value}</option>)}
            </select>
          </label>
          <label className="text-xs text-[#718579]">Geçmiş veri
            <select aria-label="Geçmiş veri aralığı" value={lookbackDays} onChange={e => setLookbackDays(Number(e.target.value))} className="mt-1 block border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#365443] outline-none focus:border-[#27805A]">
              {[14, 28, 56, 90].map(value => <option key={value} value={value}>{value} gün</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-y border-[#EDF2EE] py-3 text-xs text-[#718579]">
        <ShieldCheck size={15} className="text-[#27805A]"/>
        <span>Öneriler satıcı onayı gerektirir.</span><span className="text-[#C2CEC5]">·</span>
        <span>Onayınız olmadan sipariş gönderilmez.</span><span className="text-[#C2CEC5]">·</span>
        <span>Stok miktarını değiştirmez.</span>
      </div>
      {loadingBranches && <div className="flex min-h-28 items-center justify-center gap-2 text-sm text-[#82958A]"><RefreshCw size={16} className="animate-spin"/> Şubeler yükleniyor…</div>}
      {!loadingBranches && branches.length === 0 && !error && <p className="py-8 text-center text-sm text-[#82958A]">Bu mağaza için aktif şube bulunamadı.</p>}
      {error && <div role="alert" className="flex items-start gap-2 border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertTriangle size={17} className="mt-0.5 shrink-0"/>{error}</div>}
      {loading && <div className="flex min-h-32 items-center justify-center gap-2 text-sm text-[#82958A]"><RefreshCw size={16} className="animate-spin"/> Tedarik senaryoları hesaplanıyor…</div>}
      {result && !loading && <>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="border border-[#E7EEE8] bg-[#F8FAF8] p-4"><p className="text-xs text-[#82958A]">Ürün kapsamı</p><p className="mt-2 text-2xl font-semibold text-[#173C2B]">{number(totals.products)}</p></div>
          <div className="border border-[#E7EEE8] bg-[#F8FAF8] p-4"><p className="text-xs text-[#82958A]">Sipariş önerisi olan senaryo</p><p className="mt-2 text-2xl font-semibold text-[#176B45]">{number(totals.suggestions)}</p></div>
          <div className="border border-[#E7EEE8] bg-[#F8FAF8] p-4"><p className="text-xs text-[#82958A]">Kapasite yetersizliği</p><p className="mt-2 text-2xl font-semibold text-[#A96B22]">{number(totals.capacityShortfalls)}</p></div>
        </div>
        {orderMessage && <div role="status" className="border border-[#B9DCD5] bg-[#E6F4F1] p-4 text-sm text-[#115E59]">{orderMessage}</div>}
        {Object.keys(selectedOrders).length > 0 && (
          <div className="flex flex-col gap-3 border border-[#B9DCD5] bg-[#F2F8F4] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-sm font-semibold text-[#173C2B]">{Object.keys(selectedOrders).length} tedarikçi siparişi seçildi</p><p className="mt-1 text-xs text-[#718579]">Devam ettiğinizde önerilen miktarlarla tedarikçilere sipariş gönderilecek.</p></div>
            <button type="button" onClick={() => void handleCreatePurchaseOrders()} disabled={creatingOrders} className="inline-flex items-center justify-center gap-2 bg-[#115E59] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
              {creatingOrders ? <Loader2 size={16} className="animate-spin"/> : <ShoppingCart size={16}/>}
              {creatingOrders ? "Siparişler oluşturuluyor…" : "Seçilen siparişleri oluştur"}
            </button>
          </div>
        )}
        {products.length === 0 && <p className="py-8 text-center text-sm text-[#82958A]">Seçilen şube ve dönem için analiz edilebilecek ürün verisi bulunamadı.</p>}
        <div className="space-y-4">
          {products.map(product => <article key={product.productId} className="border border-[#E7EEE8]">
            <div className="flex flex-col gap-3 border-b border-[#EDF2EE] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div><h3 className="font-semibold text-[#173C2B]">{product.productName}</h3><p className="mt-1 text-xs text-[#82958A]">{product.branchName} · {product.daysWithSales}/{product.observedDays} gün satış gözlemi</p></div>
              <div className="flex flex-wrap gap-2 text-xs"><span className="bg-[#F0F5F1] px-3 py-1.5 text-[#365443]">Uygun stok: {number(product.eligibleOnHandUnits)}</span><span className="bg-[#F0F5F1] px-3 py-1.5 text-[#365443]">Yoldaki stok: {number(product.acceptedInboundUnits)}</span></div>
            </div>
            <div className="border-b border-[#EDF2EE] bg-[#F8FAF8] px-4 py-3 text-xs text-[#52675A]">
              {product.forecastValidation?.canCreatePurchaseOrder === true ? (
                <span className="font-semibold text-[#28734A]">
                  Historical baseline check passed · {product.forecastValidation?.evaluationWindows ?? 0} windows · Moving-average WAPE {number(product.forecastValidation?.movingAverageDailyWapePercent ?? 0)}%
                </span>
              ) : (
                <span className="font-semibold text-[#A96B22]">
                  Purchase-order creation locked · {(product.forecastValidation?.status ?? "NoBacktestSales") === "BaselineOutperformedMovingAverage"
                    ? "A naive baseline performed better than the moving average."
                    : (product.forecastValidation?.status ?? "NoBacktestSales") === "InsufficientEvaluationWindows"
                      ? "At least two chronological evaluation windows are required."
                      : (product.forecastValidation?.status ?? "NoBacktestSales") === "OutsideBacktestScope"
                        ? "This product is outside the current top-100 backtest scope."
                        : "Historical sales metrics are not sufficient yet."}
                </span>
              )}
              <span className="mt-1 block text-[11px] font-normal text-[#82958A]">
                This is an in-store historical comparison, not a guarantee of future accuracy or a correction for stockout-censored demand.
              </span>
            </div>
            {product.supplierScenarios.length > 0 ? <div className="grid gap-3 p-4 xl:grid-cols-2">
              {product.supplierScenarios.map(scenario => {
                const calc = scenario.calculation;
                return <div key={scenario.supplyOfferId} className="border border-[#EDF2EE] p-4">
                  <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[#365443]">Tedarikçi · {scenario.supplierBusinessId.slice(0, 8)}</p><p className="mt-1 text-xs text-[#82958A]">{scenario.isLocal ? "Yerel tedarikçi" : "Diğer tedarikçi"} · {money(scenario.unitPrice, scenario.currency)}/birim</p></div><span className={"inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold " + (calc.supplierCanFulfilSuggestion ? "bg-[#EDF6EF] text-[#28734A]" : "bg-[#FFF5E8] text-[#A96B22]")}>{calc.supplierCanFulfilSuggestion ? <CheckCircle2 size={13}/> : <AlertTriangle size={13}/>}{calc.supplierCanFulfilSuggestion ? "Kapasite yeterli" : "Kapasite yetersiz"}</span></div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                    <div><p className="text-[#82958A]">Teslim süresi</p><p className="mt-1 font-semibold text-[#365443]">{calc.leadTimeDays} gün</p></div>
                    <div><p className="text-[#82958A]">Günlük talep</p><p className="mt-1 font-semibold text-[#365443]">{number(calc.averageDailyDemand)}</p></div>
                    <div><p className="text-[#82958A]">Güvenlik stoğu</p><p className="mt-1 font-semibold text-[#365443]">{number(calc.safetyStockUnits)}</p></div>
                    <div><p className="text-[#82958A]">Yeniden sipariş noktası</p><p className="mt-1 font-semibold text-[#365443]">{number(calc.reorderPointUnits)}</p></div>
                    <div><p className="text-[#82958A]">Stok pozisyonu</p><p className="mt-1 font-semibold text-[#365443]">{number(calc.inventoryPositionUnits)}</p></div>
                    <div><p className="text-[#82958A]">Tedarikçi kapasitesi</p><p className="mt-1 font-semibold text-[#365443]">{number(calc.supplierAvailableUnits)}</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF2EE] pt-3"><div><span className="block text-xs text-[#718579]">Önerilen sipariş miktarı</span><strong className="mt-1 flex items-center gap-1 text-lg text-[#176B45]"><ArrowDownToLine size={17}/>{number(calc.suggestedOrderUnits)} adet</strong></div><div className="text-right"><span className="block text-xs text-[#718579]">Tahmini sipariş tutarı</span><strong className="mt-1 block text-sm text-[#365443]">{money(calc.suggestedOrderUnits * scenario.unitPrice, scenario.currency)}</strong></div></div>
                  {calc.suggestedOrderUnits > 0 && calc.supplierCanFulfilSuggestion && product.daysWithSales >= 6 && product.forecastValidation?.canCreatePurchaseOrder === true && (
                    <label className="mt-3 flex cursor-pointer items-center gap-2 border-t border-[#EDF2EE] pt-3 text-xs font-semibold text-[#24583C]">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedOrders[product.productId + ':' + scenario.supplyOfferId])}
                        onChange={(event) => setSelectedOrders(current => {
                          const key = product.productId + ':' + scenario.supplyOfferId;
                          if (!event.target.checked) {
                            const next = { ...current };
                            delete next[key];
                            return next;
                          }
                          const next = Object.fromEntries(
                            Object.entries(current).filter(([, value]) => value.productId !== product.productId),
                          );
                          return { ...next, [key]: { productId: product.productId, supplyOfferId: scenario.supplyOfferId } };
                        })}
                      />
                      Bu öneriyi siparişe dönüştür
                    </label>
                  )}
                  {calc.supplierCapacityShortfallUnits > 0 && <p className="mt-2 text-xs text-[#A96B22]">Kapasite açığı: {number(calc.supplierCapacityShortfallUnits)} adet</p>}
                  {(calc.minimumOrderQuantity || calc.orderMultipleUnits) && <p className="mt-2 text-[11px] text-[#82958A]">MOQ: {calc.minimumOrderQuantity ?? "—"} · Sipariş katı: {calc.orderMultipleUnits ?? "—"}</p>}
                </div>;
              })}
            </div> : <p className="p-5 text-sm text-[#82958A]">Ürün para biriminde doğrulanmış tedarikçi teklifi bulunamadı; teslim süresine dayalı yeniden sipariş noktası hesaplanamadı.</p>}
            {product.warnings.length > 0 && <div className="space-y-1 border-t border-[#EDF2EE] bg-[#FFFCF5] p-4">{product.warnings.map((warning, index) => <p key={index} className="flex gap-2 text-xs leading-5 text-[#8B6A35]"><AlertTriangle size={13} className="mt-0.5 shrink-0"/>{warning}</p>)}</div>}
          </article>)}
        </div>
        <p className="flex items-start gap-2 text-[11px] leading-5 text-[#82958A]"><Clock3 size={14} className="mt-0.5 shrink-0"/> Son hesaplama: {new Date(result.plan.generatedAtUtc).toLocaleString("tr-TR")} · {result.message}</p>
      </>}
    </section>
  );
}
