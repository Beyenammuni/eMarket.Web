import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircle2,
  Crown,
  CreditCard,
  PackageCheck,
  RefreshCw,
  ShoppingBasket,
  Truck,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { Input, Select } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";
import { formatCount } from "../../shared/lib/format";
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

function statusTone(status: string) {
  switch (status) {
    case "Received":
      return "bg-ok-soft text-ok";
    case "Rejected":
    case "Cancelled":
      return "bg-danger-soft text-danger";
    case "Submitted":
      return "bg-warn-soft text-warn";
    default:
      return "bg-mist-deep text-ink-muted";
  }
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
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        eyebrow="Pazora B2B"
        title="Tedarik ve Satın Alma"
        description="Doğrulanmış üretici tekliflerini karşılaştırın, mağazanız için sipariş oluşturun ve gelen ürünleri parti bazında teslim alın."
        actions={
          <Button
            variant="secondary"
            icon={<RefreshCw size={15} className={loading ? "animate-spin" : ""} />}
            onClick={() => void loadData()}
            disabled={loading || !businessId}
          >
            Yenile
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="İşletme"
          value={businessId}
          onChange={(event) => setBusinessId(event.target.value)}
          options={businesses.map((business) => ({ value: business.id, label: business.name }))}
        />
        <Select
          label="Teslim alınacak şube"
          value={branchId}
          onChange={(event) => setBranchId(event.target.value)}
          options={branches.map((branch) => ({ value: branch.id, label: `${branch.name} · ${branch.city}` }))}
        />
      </div>

      {error && <Banner tone="danger">{error}</Banner>}
      {notice && <Banner tone="ok">{notice}</Banner>}

      <Card>
        <div className="flex items-center gap-2.5 border-b border-line p-5">
          <Truck className="text-pine-700" size={20} aria-hidden="true" />
          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Doğrulanmış tedarikçi teklifleri</h2>
            <p className="text-xs text-ink-muted">Yalnızca yönetim tarafından doğrulanmış ve aktif kapasitesi bulunan teklifler gösterilir.</p>
          </div>
        </div>
        {loading ? (
          <p className="py-10 text-center text-sm text-ink-muted">Yükleniyor…</p>
        ) : offers.length === 0 ? (
          <p className="m-5 rounded-[12px] bg-mist p-5 text-sm text-ink-muted">Şu anda satın alabileceğiniz doğrulanmış teklif bulunmuyor.</p>
        ) : (
          <div className="grid gap-3 p-5 lg:grid-cols-2">
            {offers.map((offer) => (
              <article key={offer.id} className="rounded-[12px] border border-line p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-ink">{offer.productName}</h3>
                    <p className="mt-1 text-sm text-ink-muted">{offer.supplierName}</p>
                  </div>
                  {offer.isLocal && (
                    <span className="rounded-full bg-pine-50 px-2.5 py-1 text-xs font-semibold text-pine-700">
                      Yerel tedarikçi
                    </span>
                  )}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                  <div className="rounded-[10px] bg-mist p-2">
                    <p className="text-xs text-ink-muted">Birim fiyat</p>
                    <p className="mt-1 font-bold text-ink">{money(offer.unitPrice, offer.currency)}</p>
                  </div>
                  <div className="rounded-[10px] bg-mist p-2">
                    <p className="text-xs text-ink-muted">Kapasite</p>
                    <p className="mt-1 font-bold text-ink">{formatCount(offer.availableUnits)}</p>
                  </div>
                  <div className="rounded-[10px] bg-mist p-2">
                    <p className="text-xs text-ink-muted">Termin</p>
                    <p className="mt-1 font-bold text-ink">{offer.leadTimeDays} gün</p>
                  </div>
                </div>
                <div className="mt-4 flex items-end gap-2">
                  <Input
                    label="Sipariş miktarı"
                    type="number"
                    min="1"
                    max={offer.availableUnits}
                    value={quantityDrafts[offer.id] ?? "1"}
                    onChange={(event) => setQuantityDrafts((current) => ({ ...current, [offer.id]: event.target.value }))}
                    containerClassName="min-w-0 flex-1"
                  />
                  <Button
                   size="sm"
                    onClick={() => createOrder(offer)}
                    disabled={busy === `create-${offer.id}` || !branchId}
                    loading={busy === `create-${offer.id}`}
                  >
                    Satın alma talebi
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="flex items-center gap-2.5 border-b border-line p-5">
          <ShoppingBasket className="text-pine-700" size={20} aria-hidden="true" />
          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-ink">B2B satın alma siparişleri</h2>
            <p className="text-xs text-ink-muted">Gelen ve gönderilen siparişleriniz.</p>
          </div>
        </div>
        {orders.length === 0 ? (
          <p className="m-5 rounded-[12px] bg-mist p-5 text-sm text-ink-muted">Henüz B2B satın alma siparişiniz yok.</p>
        ) : (
          <div className="flex flex-col gap-3 p-5">
            {orders.map((order) => (
              <article key={order.id} className="rounded-[12px] border border-line p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-ink">#{order.id.slice(0, 8)}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(order.status)}`}>
                        {statusLabel(order.status)}
                      </span>
                      <span className="text-xs text-ink-muted">{isBuyer(order) ? "Alıcı" : "Tedarikçi"}</span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">Ürün ID: {order.productId}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-bold text-ink">{money(order.orderedAmount, order.currency)}</p>
                    <p className="text-xs text-ink-muted">{order.receivedUnits}/{order.orderedUnits} teslim alındı</p>
                  </div>
                </div>
                <div className="mt-3 grid gap-2 text-xs text-ink-soft sm:grid-cols-3">
                  <p>Birim fiyat: <strong className="text-ink">{money(order.unitPriceSnapshot, order.currency)}</strong></p>
                  <p>Komisyon hesaplaması: <strong className="text-ink">{money(order.platformCommissionAmount, order.currency)}</strong></p>
                  <p>Tedarikçi neti: <strong className="text-ink">{money(order.supplierPayableAmount, order.currency)}</strong></p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {!isBuyer(order) && order.status === "Submitted" && (
                    <>
                      <Button
                       size="sm"
                        icon={<CheckCircle2 size={14} />}
                        disabled={busy === `accept-${order.id}`}
                        loading={busy === `accept-${order.id}`}
                        onClick={() => void runAction(`accept-${order.id}`, () => acceptB2BSupplierPurchaseOrder(order.id, businessId), "Satın alma talebi kabul edildi.")}
                      >
                        Kabul et
                      </Button>
                      <Button
                       size="sm"
                        variant="danger-ghost"
                        icon={<XCircle size={14} />}
                        disabled={busy === `reject-${order.id}`}
                        loading={busy === `reject-${order.id}`}
                        onClick={() => void runAction(`reject-${order.id}`, () => rejectB2BSupplierPurchaseOrder(order.id, businessId), "Satın alma talebi reddedildi.")}
                      >
                        Reddet
                      </Button>
                    </>
                  )}
                  {isBuyer(order) && ["Accepted", "PartiallyReceived"].includes(order.status) && (
                    <div className="mt-2 w-full rounded-[12px] bg-mist p-3">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                        <PackageCheck size={16} aria-hidden="true" /> Teslimat kaydı
                      </div>
                      {(() => {
                        const draft = receiveDrafts[order.id] ?? {
                          quantity: String(order.outstandingUnits), lotCode: "", expiryDate: "", storageCondition: "",
                        };
                        return (
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            <Input
                              aria-label="Teslim alınan miktar"
                              type="number"
                              min="1"
                              max={order.outstandingUnits}
                              value={draft.quantity}
                              onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, quantity: event.target.value } }))}
                              placeholder="Miktar"
                            />
                            <Input
                              aria-label="Parti kodu"
                              value={draft.lotCode}
                              onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, lotCode: event.target.value } }))}
                              placeholder="Parti kodu"
                            />
                            <Input
                              aria-label="Son kullanma tarihi"
                              type="date"
                              value={draft.expiryDate}
                              onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, expiryDate: event.target.value } }))}
                            />
                            <Input
                              aria-label="Saklama koşulu"
                              value={draft.storageCondition}
                              onChange={(event) => setReceiveDrafts((current) => ({ ...current, [order.id]: { ...draft, storageCondition: event.target.value } }))}
                              placeholder="Saklama koşulu"
                            />
                            <Button
                             size="sm"
                              onClick={() => receiveOrder(order)}
                              disabled={busy === `receive-${order.id}`}
                              loading={busy === `receive-${order.id}`}
                              className="sm:col-span-2 lg:col-span-4"
                              block
                            >
                              Teslim al ve parti kaydı oluştur
                            </Button>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {isBuyer(order) && order.status === "Received" && !order.paymentConfirmedAtUtc && (
                    <Button
                     size="sm"
                      icon={<CreditCard size={14} />}
                      disabled={busy === `pay-${order.id}`}
                      loading={busy === `pay-${order.id}`}
                      onClick={() => void payOrder(order)}
                    >
                      iyzico ile öde
                    </Button>
                  )}
                  {canCancel(order) && (
                    <Button
                     size="sm"
                      variant="secondary"
                      disabled={busy === `cancel-${order.id}`}
                      loading={busy === `cancel-${order.id}`}
                      onClick={() => void runAction(`cancel-${order.id}`, () => cancelB2BSupplierPurchaseOrder(order.id, businessId), "Sipariş iptal edildi.")}
                    >
                      İptal et
                    </Button>
                  )}
                </div>
                {order.paymentConfirmedAtUtc && (
                  <p className="mt-2 text-xs font-medium text-ok">Ödeme doğrulandı.</p>
                )}
              </article>
            ))}
          </div>
        )}
      </Card>

      <div className="rounded-2xl border border-warn/25 bg-warn-soft/50 p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <Crown className="text-warn" size={20} aria-hidden="true" />
          <h2 className="text-[15px] font-bold tracking-tight text-ink">Pazora Pro · Satın Alma Analitiği</h2>
        </div>
        {analyticsLocked ? (
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm text-ink-soft">
              Tedarikçi harcamaları, satın alma hacmi ve sipariş performansı için Pro özelliği gerekir.
            </p>
            <Link to="/seller-plans" className="inline-flex shrink-0">
              <Button variant="sand">Pro planlarını görüntüle</Button>
            </Link>
          </div>
        ) : analytics ? (
          <div className="mt-4 flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-4">
              <StatCard label="Toplam sipariş" value={String(analytics.summary.totalPurchaseOrders)} icon={ShoppingBasket} />
              <StatCard label="Açık sipariş" value={String(analytics.summary.openPurchaseOrders)} icon={Truck} tone="warn" />
              <StatCard label="Tamamlanan" value={String(analytics.summary.completedPurchaseOrders)} icon={PackageCheck} tone="pine" />
              <StatCard label="İptal / ret" value={String(analytics.summary.cancelledOrRejectedPurchaseOrders)} icon={XCircle} tone="danger" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {analytics.financialsByCurrency.map((item) => (
                <div key={item.currency} className="rounded-[12px] border border-line bg-paper p-3">
                  <p className="text-xs font-semibold text-ink-muted">Finansal özet · {item.currency}</p>
                  <p className="mt-2 text-sm text-ink-soft">Sipariş değeri: <strong className="text-ink">{money(item.orderedValue, item.currency)}</strong></p>
                  <p className="mt-1 text-sm text-ink-soft">Teslim alınan: <strong className="text-ink">{money(item.receivedSpend, item.currency)}</strong></p>
                </div>
              ))}
            </div>
            {analytics.topSuppliers.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-bold text-ink">En çok alım yapılan tedarikçiler</h3>
                <div className="flex flex-col gap-2">
                  {analytics.topSuppliers.map((supplier) => (
                    <div
                      key={supplier.supplierBusinessId + supplier.currency}
                      className="flex items-center justify-between rounded-[10px] border border-line bg-paper px-3 py-2 text-sm"
                    >
                      <span className="text-ink-soft">
                        {supplier.supplierName}{" "}
                        <span className="text-xs text-ink-faint">({supplier.orderCount} sipariş)</span>
                      </span>
                      <strong className="text-ink">{money(supplier.receivedSpend, supplier.currency)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">Analitik rapor, Pro aboneliğiniz doğrulandığında burada görüntülenir.</p>
        )}
      </div>

      <p className="text-xs leading-5 text-ink-muted">
        Not: Bu sürüm sipariş, kabul ve teslimat kayıtlarını yönetir. B2B ödeme tahsilatı ve komisyonun finansal gelir olarak kaydedilmesi henüz etkin değildir. Teslim alınan partiler, saklama doğrulaması yapılana kadar satışa uygun sayılmaz.
      </p>
    </div>
  );
}
