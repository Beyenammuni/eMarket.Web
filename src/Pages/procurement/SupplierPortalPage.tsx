import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ClipboardList, PackagePlus, RefreshCw, Truck } from "lucide-react";
import axios from "axios";
import { getMyBusinesses, type Business } from "../../api/businesses.api";
import { getProducts, type Product } from "../../api/products.api";
import {
  acceptB2BSupplierPurchaseOrder,
  createProducerSupplyOffer,
  getB2BSupplierPurchaseOrders,
  getProducerSupplyOffers,
  rejectB2BSupplierPurchaseOrder,
  type B2BSupplierPurchaseOrder,
  type ProducerSupplyOffer,
} from "../../api/b2b-procurement.api";

function money(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function orderStatus(status: string) {
  const labels: Record<string, string> = {
    Submitted: "Yeni talep",
    Accepted: "Kabul edildi",
    PartiallyReceived: "Kısmi teslimat",
    Received: "Teslim alındı",
    Rejected: "Reddedildi",
    Cancelled: "İptal edildi",
  };
  return labels[status] ?? status;
}

export default function SupplierPortalPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [offers, setOffers] = useState<ProducerSupplyOffer[]>([]);
  const [orders, setOrders] = useState<B2BSupplierPurchaseOrder[]>([]);
  const [productId, setProductId] = useState("");
  const [form, setForm] = useState({ availableUnits: "100", leadTimeDays: "2", minimumOrderQuantity: "", orderMultipleUnits: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyOrder, setBusyOrder] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    setError("");
    try {
      const [productResult, offerResult, orderResult] = await Promise.all([
        getProducts(businessId, 1, 100),
        getProducerSupplyOffers(businessId),
        getB2BSupplierPurchaseOrders(businessId),
      ]);
      setProducts(productResult.items);
      setOffers(offerResult);
      setOrders(orderResult.filter((order) => order.supplierBusinessId === businessId));
    } catch (loadError) {
      const response = axios.isAxiosError(loadError) ? loadError.response : undefined;
      setError(response?.status === 403
        ? "Bu işletmede tedarikçi işlemleri için stok yönetimi yetkiniz bulunmuyor."
        : "Tedarikçi bilgileri yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    let cancelled = false;
    getMyBusinesses()
      .then((rows) => {
        if (cancelled) return;
        setBusinesses(rows);
        setBusinessId((current) => current || rows[0]?.id || "");
      })
      .catch(() => { if (!cancelled) setError("İşletmeleriniz yüklenemedi."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const pendingOrders = useMemo(() => orders.filter((order) => order.status === "Submitted"), [orders]);
  const openOrders = useMemo(() => orders.filter((order) => ["Submitted", "Accepted", "PartiallyReceived"].includes(order.status)), [orders]);

  const createOffer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const availableUnits = Number(form.availableUnits);
    const leadTimeDays = Number(form.leadTimeDays);
    const minimumOrderQuantity = form.minimumOrderQuantity ? Number(form.minimumOrderQuantity) : null;
    const orderMultipleUnits = form.orderMultipleUnits ? Number(form.orderMultipleUnits) : null;
    if (!businessId || !productId || !Number.isInteger(availableUnits) || availableUnits <= 0 ||
        !Number.isInteger(leadTimeDays) || leadTimeDays < 0 ||
        (minimumOrderQuantity !== null && (!Number.isInteger(minimumOrderQuantity) || minimumOrderQuantity <= 0)) ||
        (orderMultipleUnits !== null && (!Number.isInteger(orderMultipleUnits) || orderMultipleUnits <= 0))) {
      setError("Lütfen ürün, geçerli kapasite ve tedarik koşullarını girin.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await createProducerSupplyOffer({ businessId, productId, availableUnits, leadTimeDays, minimumOrderQuantity, orderMultipleUnits });
      setNotice("Teklifiniz kaydedildi. Satın alma listesinde görünmesi için Pazora yönetim doğrulaması bekleniyor.");
      setProductId("");
      await loadData();
    } catch (saveError) {
      const response = axios.isAxiosError(saveError) ? saveError.response : undefined;
      const data = response?.data as { error?: string; detail?: string } | undefined;
      setError(data?.detail ?? data?.error ?? "Tedarikçi teklifi kaydedilemedi. Ürün için mevcut bir teklif olup olmadığını kontrol edin.");
    } finally {
      setSaving(false);
    }
  };

  const handleOrder = async (order: B2BSupplierPurchaseOrder, action: "accept" | "reject") => {
    setBusyOrder(order.id);
    setError("");
    setNotice("");
    try {
      if (action === "accept") {
        await acceptB2BSupplierPurchaseOrder(order.id, businessId);
        setNotice("Satın alma talebi kabul edildi.");
      } else {
        await rejectB2BSupplierPurchaseOrder(order.id, businessId);
        setNotice("Satın alma talebi reddedildi.");
      }
      await loadData();
    } catch (actionError) {
      const response = axios.isAxiosError(actionError) ? actionError.response : undefined;
      const data = response?.data as { error?: string; detail?: string } | undefined;
      setError(data?.detail ?? data?.error ?? "Sipariş durumu güncellenemedi.");
    } finally {
      setBusyOrder("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">PAZORA B2B · SUPPLIER</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Tedarikçi Paneli</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">Ürünlerinizi tedarik teklifine açın, gelen mağaza taleplerini yönetin ve sipariş durumlarını takip edin.</p>
        </div>
        <button onClick={() => void loadData()} disabled={loading || !businessId}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Yenile
        </button>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <label className="block max-w-xl text-sm font-semibold text-slate-700">Tedarikçi işletmeniz
          <select value={businessId} onChange={(event) => setBusinessId(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal">
            {businesses.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}
          </select>
        </label>
      </section>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={18} />{error}</div>}
      {notice && <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 size={18} />{notice}</div>}

      <section className="grid gap-3 sm:grid-cols-3">
        <Metric label="Aktif teklifler" value={offers.filter((offer) => offer.isVerified).length} />
        <Metric label="Doğrulama bekleyen" value={offers.filter((offer) => !offer.isVerified).length} />
        <Metric label="Açık siparişler" value={openOrders.length} />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2"><PackagePlus className="text-emerald-700" size={20} />
          <div><h2 className="font-bold text-slate-900">Yeni tedarik teklifi</h2><p className="text-xs text-slate-500">Teklifler yönetim doğrulamasından sonra alıcı mağazalara açılır.</p></div>
        </div>
        <form onSubmit={createOffer} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-medium text-slate-700 sm:col-span-2 lg:col-span-3">Ürün
            <select required value={productId} onChange={(event) => setProductId(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5">
              <option value="">Ürün seçin</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name} · {money(product.price, typeof product.currency === "string" ? product.currency : "TRY")}</option>)}
            </select>
          </label>
          <Field label="Tedarik kapasitesi (adet)" value={form.availableUnits} onChange={(value) => setForm((current) => ({ ...current, availableUnits: value }))} />
          <Field label="Termin süresi (gün)" value={form.leadTimeDays} onChange={(value) => setForm((current) => ({ ...current, leadTimeDays: value }))} />
          <Field label="Minimum sipariş miktarı (opsiyonel)" value={form.minimumOrderQuantity} onChange={(value) => setForm((current) => ({ ...current, minimumOrderQuantity: value }))} />
          <Field label="Sipariş katı / koli (opsiyonel)" value={form.orderMultipleUnits} onChange={(value) => setForm((current) => ({ ...current, orderMultipleUnits: value }))} />
          <div className="flex items-end"><button type="submit" disabled={saving || !productId} className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Kaydediliyor…" : "Teklifi gönder"}</button></div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2"><Truck className="text-emerald-700" size={20} />
          <div><h2 className="font-bold text-slate-900">Tedarik tekliflerim</h2><p className="text-xs text-slate-500">Doğrulama durumunu ve yayınlanabilir kapasiteyi takip edin.</p></div>
        </div>
        {loading ? <p className="py-6 text-center text-sm text-slate-500">Yükleniyor…</p> : offers.length === 0
          ? <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Henüz tedarik teklifiniz yok.</p>
          : <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="border-b text-xs text-slate-500"><th className="p-3">Ürün ID</th><th className="p-3">Kapasite</th><th className="p-3">Birim fiyat</th><th className="p-3">Termin</th><th className="p-3">Durum</th></tr></thead><tbody>
            {offers.map((offer) => <tr key={offer.id} className="border-b last:border-0"><td className="p-3 font-medium text-slate-800">{products.find((product) => product.id === offer.productId)?.name ?? offer.productId.slice(0, 8)}</td><td className="p-3">{offer.availableUnits}</td><td className="p-3">{money(offer.unitPrice, offer.currency)}</td><td className="p-3">{offer.leadTimeDays} gün</td><td className="p-3"><span className={offer.isVerified ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700" : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700"}>{offer.isVerified ? "Doğrulandı" : "Doğrulama bekliyor"}</span></td></tr>)}
          </tbody></table></div>}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2"><ClipboardList className="text-emerald-700" size={20} />
          <div><h2 className="font-bold text-slate-900">Gelen satın alma talepleri</h2><p className="text-xs text-slate-500">Yalnızca siparişleriniz tedarikçi tarafında görüntülenir.</p></div>
        </div>
        {loading ? <p className="py-6 text-center text-sm text-slate-500">Yükleniyor…</p> : orders.length === 0
          ? <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Henüz mağazalardan gelen bir siparişiniz yok.</p>
          : <div className="space-y-3">{orders.map((order) => <article key={order.id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-900">#{order.id.slice(0, 8)}</h3><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{orderStatus(order.status)}</span></div><p className="mt-1 text-xs text-slate-500">Ürün ID: {order.productId} · {new Date(order.createdAtUtc).toLocaleString("tr-TR")}</p></div><div className="sm:text-right"><p className="font-bold text-slate-900">{money(order.orderedAmount, order.currency)}</p><p className="text-xs text-slate-500">{order.orderedUnits} adet · teslim alınan {order.receivedUnits}</p></div></div>
            {order.status === "Submitted" && <div className="mt-3 flex flex-wrap gap-2"><button disabled={busyOrder === order.id} onClick={() => void handleOrder(order, "accept")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busyOrder === order.id ? "İşleniyor…" : "Talebi kabul et"}</button><button disabled={busyOrder === order.id} onClick={() => void handleOrder(order, "reject")} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Reddet</button></div>}
          </article>)}</div>}
        {pendingOrders.length > 0 && <p className="mt-3 text-xs font-medium text-amber-700">{pendingOrders.length} talep bekleyen yanıtınız var.</p>}
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div>;
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="text-sm font-medium text-slate-700">{label}<input type="number" min="0" value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" /></label>;
}
