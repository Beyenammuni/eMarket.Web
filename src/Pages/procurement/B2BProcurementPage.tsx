import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  CreditCard,
  PackageCheck,
  RefreshCw,
  ShoppingBasket,
  Truck,
  XCircle,
} from "lucide-react";
import { getMyBusinesses, type Business } from "../../api/businesses.api";
import {
  getPazoraSellerBranches,
  type PazoraSellerBranch,
} from "../../api/pazora-decision.api";
import {
  acceptB2BSupplierPurchaseOrder,
  cancelB2BSupplierPurchaseOrder,
  createB2BSupplierPurchaseOrder,
  createB2BPurchaseOrderCheckout,
  getB2BProcurementAnalytics,
  getB2BSupplierPurchaseOrders,
  getB2BSupplyOffers,
  receiveB2BSupplierPurchaseOrder,
  rejectB2BSupplierPurchaseOrder,
  type B2BProcurementAnalytics,
  type B2BSupplyOffer,
  type B2BSupplierPurchaseOrder,
} from "../../api/b2b-procurement.api";

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    Submitted: "Tedarikçi onayı bekliyor",
    Accepted: "Kabul edildi",
    PartiallyReceived: "Kısmi teslim alındı",
    Received: "Teslimat tamamlandı",
    Rejected: "Reddedildi",
    Cancelled: "İptal edildi",
  };
  return labels[status] ?? status;
}

export default function B2BProcurementPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [branches, setBranches] = useState<PazoraSellerBranch[]>([]);
  const [branchId, setBranchId] = useState("");
  const [offers, setOffers] = useState<B2BSupplyOffer[]>([]);
  const [orders, setOrders] = useState<B2BSupplierPurchaseOrder[]>([]);
  const [analytics, setAnalytics] = useState<B2BProcurementAnalytics | null>(null);
  const [analyticsLocked, setAnalyticsLocked] = useState(false);
  const [quantityDrafts, setQuantityDrafts] = useState<Record<string, string>>({});
  const [receiveDrafts, setReceiveDrafts] = useState<Record<string, {
    quantity: string; lotCode: string; expiryDate: string; storageCondition: string;
  }>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const [paymentReturn, setPaymentReturn] = useState<{
    status: string;
    purchaseOrderId: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    if (!businessId) {
      setOffers([]);
      setOrders([]);
      setBranches([]);
      setAnalytics(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setOrdersLoaded(false);
    setError("");
    try {
      const [branchRows, offerRows, orderRows] = await Promise.all([
        getPazoraSellerBranches(businessId),
        getB2BSupplyOffers(businessId),
        getB2BSupplierPurchaseOrders(businessId),
      ]);
      const activeBranches = branchRows.filter((branch) => branch.isActive);
      setBranches(activeBranches);
      setBranchId((current) =>
        activeBranches.some((branch) => branch.id === current)
          ? current
          : activeBranches[0]?.id ?? ""
      );
      setOffers(offerRows);
      setOrders(orderRows);
      setOrdersLoaded(true);
      try {
        const result = await getB2BProcurementAnalytics(businessId);
        setAnalytics(result);
        setAnalyticsLocked(false);
      } catch (analyticsError) {
        setAnalytics(null);
        setAnalyticsLocked(axios.isAxiosError(analyticsError) &&
          analyticsError.response?.status === 402);
      }
    } catch (loadError) {
      const response = axios.isAxiosError(loadError)
        ? loadError.response
        : undefined;
      const apiError = response?.data as {
        detail?: string;
        error?: string;
        errorCode?: string;
      } | undefined;

      if (response?.status === 402 ||
          apiError?.errorCode === "SellerPlan.ProFeatureRequired") {
        setError("Bu özellik aktif Pazora Pro aboneliği gerektiriyor.");
      } else if (response?.status === 403) {
        setError("Bu işletmede tedarik ve satın alma verilerini görüntüleme yetkiniz bulunmuyor.");
      } else {
        setError(apiError?.detail ?? apiError?.error ??
          "Tedarik ve satın alma verileri yüklenemedi. Lütfen daha sonra tekrar deneyin.");
      }
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get("paymentStatus");
    const purchaseOrderId = params.get("purchaseOrderId");
    if (paymentStatus && purchaseOrderId) {
      setPaymentReturn({ status: paymentStatus, purchaseOrderId });
    }
    if (paymentStatus) {
      params.delete("paymentStatus");
      params.delete("purchaseOrderId");
      const query = params.toString();
      window.history.replaceState({}, "", query ? `${window.location.pathname}?${query}` : window.location.pathname);
    }
  }, []);

  // The redirect query is untrusted. Only the persisted order state can confirm payment.
  useEffect(() => {
    if (!paymentReturn || !businessId || !ordersLoaded || loading) return;

    const returnedOrder = orders.find((order) => order.id === paymentReturn.purchaseOrderId);
    if (returnedOrder?.paymentConfirmedAtUtc) {
      setError("");
      setNotice("B2B satın alma ödemesi sunucuda doğrulandı ve siparişe kaydedildi.");
    } else if (paymentReturn.status === "success") {
      setNotice("");
      setError("iyzico dönüşü alındı ancak siparişin ödeme onayı henüz sunucuda görünmüyor. Siparişleri yenileyerek tekrar kontrol edin.");
    } else if (paymentReturn.status === "failed") {
      setNotice("");
      setError("B2B ödeme işlemi başarısız oldu. Siparişin ödeme durumunu yenileyerek kontrol edin.");
    } else {
      setError("");
      setNotice("Ödeme henüz sunucuda doğrulanmadı. Birkaç dakika sonra siparişleri yenileyin.");
    }

    setPaymentReturn(null);
  }, [paymentReturn, businessId, ordersLoaded, loading, orders]);

  useEffect(() => {
    let cancelled = false;
    getMyBusinesses()
      .then((rows) => {
        if (cancelled) return;
        setBusinesses(rows);
        setBusinessId((current) => current || rows[0]?.id || "");
      })
      .catch(() => {
        if (!cancelled) setError("İşletmeleriniz yüklenemedi.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const runAction = async (key: string, action: () => Promise<unknown>, message: string) => {
    setBusy(key);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      await loadData();
    } catch (actionError) {
      const apiMessage = axios.isAxiosError(actionError)
        ? (actionError.response?.data as { detail?: string; error?: string } | undefined)
        : undefined;
      setError(apiMessage?.detail ?? apiMessage?.error ?? "İşlem tamamlanamadı. Lütfen bilgileri ve işletme yetkisini kontrol edin.");
    } finally {
      setBusy("");
    }
  };

  const createOrder = (offer: B2BSupplyOffer) => {
    const quantity = Number(quantityDrafts[offer.id] ?? "1");
    if (!branchId || !Number.isInteger(quantity) || quantity <= 0 || quantity > offer.availableUnits) {
      setError("Şube ve geçerli bir sipariş miktarı seçin.");
      return;
    }
    void runAction(`create-${offer.id}`, () => createB2BSupplierPurchaseOrder({
      buyerBusinessId: businessId,
      destinationBranchId: branchId,
      supplyOfferId: offer.id,
      quantity,
    }), "Satın alma talebi tedarikçiye gönderildi.");
  };

  const receiveOrder = (order: B2BSupplierPurchaseOrder) => {
    const draft = receiveDrafts[order.id];
    const quantity = Number(draft?.quantity ?? order.outstandingUnits);
    if (!draft?.lotCode.trim() || !Number.isInteger(quantity) || quantity <= 0 || quantity > order.outstandingUnits) {
      setError("Parti kodu ve bekleyen miktarı aşmayan geçerli teslimat miktarı girin.");
      return;
    }
    void runAction(`receive-${order.id}`, () => receiveB2BSupplierPurchaseOrder(
      order.id,
      businessId,
      {
        quantity,
        lotCode: draft.lotCode.trim(),
        expiryDate: draft.expiryDate || null,
        storageCondition: draft.storageCondition.trim() || null,
      }
    ), "Teslimat kaydedildi. Yeni parti, saklama koşulları doğrulanana kadar satış önerilerine dahil edilmez.");
  };


  const payOrder = async (order: B2BSupplierPurchaseOrder) => {
    setBusy(`pay-${order.id}`);
    setError("");
    setNotice("");
    try {
      const checkout = await createB2BPurchaseOrderCheckout(order.id);
      window.location.assign(checkout.paymentUrl);
    } catch (actionError) {
      const apiMessage = axios.isAxiosError(actionError)
        ? (actionError.response?.data as { detail?: string; error?: string } | undefined)
        : undefined;
      setError(apiMessage?.detail ?? apiMessage?.error ??
        "iyzico ödeme oturumu oluşturulamadı. Tedarikçi ödeme ayarlarını kontrol edin.");
    } finally {
      setBusy("");
    }
  };

  const isBuyer = (order: B2BSupplierPurchaseOrder) => order.buyerBusinessId === businessId;
  const canCancel = (order: B2BSupplierPurchaseOrder) =>
    !["Received", "Rejected", "Cancelled"].includes(order.status) && !order.paymentConfirmedAtUtc;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">PAZORA B2B</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Tedarik ve Satın Alma</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Doğrulanmış üretici tekliflerini karşılaştırın, mağazanız için sipariş oluşturun ve gelen ürünleri parti bazında teslim alın.
          </p>
        </div>
        <button onClick={() => void loadData()} disabled={loading || !businessId}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Yenile
        </button>
      </header>

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">
          İşletme
          <select value={businessId} onChange={(event) => setBusinessId(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal">
            {businesses.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Teslim alınacak şube
          <select value={branchId} onChange={(event) => setBranchId(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal">
            {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name} · {branch.city}</option>)}
          </select>
        </label>
      </section>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={18} />{error}</div>}
      {notice && <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 size={18} />{notice}</div>}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Truck className="text-emerald-700" size={20} />
          <div>
            <h2 className="font-bold text-slate-900">Doğrulanmış tedarikçi teklifleri</h2>
            <p className="text-xs text-slate-500">Yalnızca yönetim tarafından doğrulanmış ve aktif kapasitesi bulunan teklifler gösterilir.</p>
          </div>
        </div>
        {loading ? <p className="py-8 text-center text-sm text-slate-500">Yükleniyor…</p> :
          offers.length === 0 ? <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Şu anda satın alabileceğiniz doğrulanmış teklif bulunmuyor.</p> :
          <div className="grid gap-3 lg:grid-cols-2">
            {offers.map((offer) => (
              <article key={offer.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">{offer.productName}</h3>
                    <p className="mt-1 text-sm text-slate-500">{offer.supplierName}</p>
                  </div>
                  {offer.isLocal && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Yerel tedarikçi</span>}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                  <div className="rounded-lg bg-slate-50 p-2"><p className="text-xs text-slate-500">Birim fiyat</p><p className="mt-1 font-bold">{money(offer.unitPrice, offer.currency)}</p></div>
                  <div className="rounded-lg bg-slate-50 p-2"><p className="text-xs text-slate-500">Kapasite</p><p className="mt-1 font-bold">{offer.availableUnits}</p></div>
                  <div className="rounded-lg bg-slate-50 p-2"><p className="text-xs text-slate-500">Termin</p><p className="mt-1 font-bold">{offer.leadTimeDays} gün</p></div>
                </div>
                <div className="mt-4 flex items-end gap-2">
                  <label className="min-w-0 flex-1 text-xs font-semibold text-slate-600">Sipariş miktarı
                    <input type="number" min="1" max={offer.availableUnits}
                      value={quantityDrafts[offer.id] ?? "1"}
                      onChange={(event) => setQuantityDrafts((current) => ({ ...current, [offer.id]: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                  </label>
                  <button onClick={() => createOrder(offer)} disabled={busy === `create-${offer.id}` || !branchId}
                    className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
                    {busy === `create-${offer.id}` ? "Gönderiliyor…" : "Satın alma talebi"}
                  </button>
                </div>
              </article>
            ))}
          </div>}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <ShoppingBasket className="text-emerald-700" size={20} />
          <div>
            <h2 className="font-bold text-slate-900">B2B satın alma siparişleri</h2>
            <p className="text-xs text-slate-500">Gelen ve gönderilen siparişleriniz.</p>
          </div>
        </div>
        {orders.length === 0 ? <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Henüz B2B satın alma siparişiniz yok.</p> :
          <div className="space-y-3">
            {orders.map((order) => (
              <article key={order.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">#{order.id.slice(0, 8)}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{statusLabel(order.status)}</span>
                      <span className="text-xs text-slate-500">{isBuyer(order) ? "Alıcı" : "Tedarikçi"}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">Ürün ID: {order.productId}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-bold text-slate-900">{money(order.orderedAmount, order.currency)}</p>
                    <p className="text-xs text-slate-500">{order.receivedUnits}/{order.orderedUnits} teslim alındı</p>
                  </div>
                </div>
                <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
                  <p>Birim fiyat: <strong>{money(order.unitPriceSnapshot, order.currency)}</strong></p>
                  <p>Komisyon hesaplaması: <strong>{money(order.platformCommissionAmount, order.currency)}</strong></p>
                  <p>Tedarikçi neti: <strong>{money(order.supplierPayableAmount, order.currency)}</strong></p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {!isBuyer(order) && order.status === "Submitted" && <>
                    <button disabled={busy === `accept-${order.id}`} onClick={() => void runAction(`accept-${order.id}`, () => acceptB2BSupplierPurchaseOrder(order.id, businessId), "Satın alma talebi kabul edildi.")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white"><CheckCircle2 size={14}/> Kabul et</button>
                    <button disabled={busy === `reject-${order.id}`} onClick={() => void runAction(`reject-${order.id}`, () => rejectB2BSupplierPurchaseOrder(order.id, businessId), "Satın alma talebi reddedildi.")}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"><XCircle size={14}/> Reddet</button>
                  </>}
                  {isBuyer(order) && ["Accepted", "PartiallyReceived"].includes(order.status) && (
                    <div className="mt-2 w-full rounded-xl bg-slate-50 p-3">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800"><PackageCheck size={16}/> Teslimat kaydı</div>
                      {(() => {
                        const draft = receiveDrafts[order.id] ?? {
                          quantity: String(order.outstandingUnits), lotCode: "", expiryDate: "", storageCondition: "",
                        };
                        return <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                          <input aria-label="Teslim alınan miktar" type="number" min="1" max={order.outstandingUnits} value={draft.quantity}
                            onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, quantity: event.target.value } }))}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" placeholder="Miktar"/>
                          <input aria-label="Parti kodu" value={draft.lotCode}
                            onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, lotCode: event.target.value } }))}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" placeholder="Parti kodu"/>
                          <input aria-label="Son kullanma tarihi" type="date" value={draft.expiryDate}
                            onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, expiryDate: event.target.value } }))}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"/>
                          <input aria-label="Saklama koşulu" value={draft.storageCondition}
                            onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, storageCondition: event.target.value } }))}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" placeholder="Saklama koşulu"/>
                          <button onClick={() => receiveOrder(order)} disabled={busy === `receive-${order.id}`}
                            className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white sm:col-span-2 lg:col-span-4">
                            {busy === `receive-${order.id}` ? "Kaydediliyor…" : "Teslim al ve parti kaydı oluştur"}
                          </button>
                        </div>;
                      })()}
                    </div>
                  )}

                  {isBuyer(order) && order.status === "Received" && !order.paymentConfirmedAtUtc && (
                    <button
                      disabled={busy === `pay-${order.id}`}
                      onClick={() => void payOrder(order)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      <CreditCard size={14} />
                      {busy === `pay-${order.id}` ? "iyzico açılıyor…" : "iyzico ile öde"}
                    </button>
                  )}
                  {canCancel(order) && <button disabled={busy === `cancel-${order.id}`} onClick={() => void runAction(`cancel-${order.id}`, () => cancelB2BSupplierPurchaseOrder(order.id, businessId), "Sipariş iptal edildi.")}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">İptal et</button>}
                </div>
                {order.paymentConfirmedAtUtc && <p className="mt-2 text-xs text-emerald-700">Ödeme doğrulandı.</p>}
              </article>
            ))}
          </div>}
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Crown className="text-amber-700" size={20}/>
          <h2 className="font-bold text-slate-900">Pazora Pro · Satın Alma Analitiği</h2>
        </div>
        {analyticsLocked ? <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm text-slate-700">Tedarikçi harcamaları, satın alma hacmi ve sipariş performansı için Pro özelliği gerekir.</p>
          <a href="/seller-plans" className="rounded-lg bg-amber-700 px-4 py-2 text-center text-sm font-semibold text-white">Pro planlarını görüntüle</a>
        </div> : analytics ? <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <Metric label="Toplam sipariş" value={analytics.summary.totalPurchaseOrders}/>
            <Metric label="Açık sipariş" value={analytics.summary.openPurchaseOrders}/>
            <Metric label="Tamamlanan" value={analytics.summary.completedPurchaseOrders}/>
            <Metric label="İptal / ret" value={analytics.summary.cancelledOrRejectedPurchaseOrders}/>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {analytics.financialsByCurrency.map((item) => <div key={item.currency} className="rounded-xl bg-white p-3">
              <p className="text-xs font-semibold text-slate-500">Finansal özet · {item.currency}</p>
              <p className="mt-2 text-sm">Sipariş değeri: <strong>{money(item.orderedValue, item.currency)}</strong></p>
              <p className="mt-1 text-sm">Teslim alınan: <strong>{money(item.receivedSpend, item.currency)}</strong></p>
            </div>)}
          </div>
          {analytics.topSuppliers.length > 0 && <div>
            <h3 className="mb-2 text-sm font-bold text-slate-800">En çok alım yapılan tedarikçiler</h3>
            <div className="space-y-2">{analytics.topSuppliers.map((supplier) => <div key={supplier.supplierBusinessId + supplier.currency} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-sm">
              <span>{supplier.supplierName} <span className="text-xs text-slate-400">({supplier.orderCount} sipariş)</span></span>
              <strong>{money(supplier.receivedSpend, supplier.currency)}</strong>
            </div>)}</div>
          </div>}
        </div> : <p className="mt-3 text-sm text-slate-600">Analitik rapor, Pro aboneliğiniz doğrulandığında burada görüntülenir.</p>}
      </section>

      <p className="text-xs leading-5 text-slate-500">
        Not: Bu sürüm sipariş, kabul ve teslimat kayıtlarını yönetir. B2B ödeme tahsilatı ve komisyonun finansal gelir olarak kaydedilmesi henüz etkin değildir. Teslim alınan partiler, saklama doğrulaması yapılana kadar satışa uygun sayılmaz.
      </p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl border border-amber-100 bg-white p-3">
    <p className="text-xs text-slate-500">{label}</p>
    <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
  </div>;
}
