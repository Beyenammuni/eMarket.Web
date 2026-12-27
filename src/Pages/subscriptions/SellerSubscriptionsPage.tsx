import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, Crown, MapPin, Package, Phone, RefreshCw, Repeat, Search, UserRound } from "lucide-react";
import { getMyBusinesses, getSellerPlanFeatures, type Business, type SellerPlanFeatures } from "../../api/businesses.api";
import {
  getBusinessSubscriptions,
  skipBusinessSubscription,
  cancelBusinessSubscription,
  type BusinessSubscription,
} from "../../api/subscriptions.api";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import Modal from "../../shared/ui/Modal";
import { Input, Select } from "../../shared/ui/Input";
import { Banner, EmptyState, Skeleton } from "../../shared/ui/States";
import { formatDate } from "../../shared/lib/format";

function statusInfo(value: string) {
  const normalized = value.toLowerCase().replace(/[\s_-]/g, "");
  if (normalized.includes("cancel")) return { label: "İptal edildi", className: "bg-danger-soft text-danger" };
  if (normalized.includes("active")) return { label: "Aktif", className: "bg-ok-soft text-ok" };
  if (normalized.includes("pause")) return { label: "Duraklatıldı", className: "bg-warn-soft text-warn" };
  if (normalized.includes("pending")) return { label: "Beklemede", className: "bg-warn-soft text-warn" };
  return { label: value || "Bilinmiyor", className: "bg-mist-deep text-ink-muted" };
}

const deliveryDays = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

export default function SellerSubscriptionsPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [features, setFeatures] = useState<SellerPlanFeatures | null>(null);
  const [subscriptions, setSubscriptions] = useState<BusinessSubscription[]>([]);
  const [selected, setSelected] = useState<BusinessSubscription | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadData(id: string, refresh = false) {
    if (!id) return;
    setError("");
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const plan = await getSellerPlanFeatures(id);
      setFeatures(plan);
      if (!plan.subscriptions.management) {
        setSubscriptions([]);
        return;
      }
      const data = await getBusinessSubscriptions(id);
      setSubscriptions(data);
    } catch (caught) {
      setFeatures(null);
      const status = (caught as { response?: { status?: number } })?.response?.status;
      const response = (caught as { response?: { data?: { message?: string; title?: string } } })?.response?.data;
      setError(status === 403
        ? "Bu mağazanın aboneliklerini görüntüleme yetkiniz yok."
        : response?.message ?? response?.title ?? "Abonelikler yüklenemedi. Lütfen tekrar deneyin.");
      setSubscriptions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    getMyBusinesses()
      .then((data) => {
        if (!mounted) return;
        setBusinesses(data);
        if (data.length) setBusinessId(data[0].id);
        else setLoading(false);
      })
      .catch(() => {
        if (mounted) {
          setError("Mağazalarınız yüklenemedi.");
          setLoading(false);
        }
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (businessId) void loadData(businessId);
  }, [businessId]);

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("tr-TR");
    return subscriptions
      .filter((item) => {
        const matchesStatus = statusFilter === "all" || statusInfo(item.status).label === statusFilter;
        const haystack = [item.customerName, item.customerUsername, item.id, ...item.items.map((x) => x.productName)].join(" ").toLocaleLowerCase("tr-TR");
        return matchesStatus && (!term || haystack.includes(term));
      })
      .sort((a, b) => new Date(a.nextDeliveryDate).getTime() - new Date(b.nextDeliveryDate).getTime());
  }, [subscriptions, search, statusFilter]);

  const activeCount = subscriptions.filter((item) => statusInfo(item.status).label === "Aktif").length;
  const pendingCount = subscriptions.filter((item) => statusInfo(item.status).label === "Beklemede").length;
  const pausedCount = subscriptions.filter((item) => statusInfo(item.status).label === "Duraklatıldı").length;
  const cancelledCount = subscriptions.filter((item) => statusInfo(item.status).label === "İptal edildi").length;

  async function handleSkip(item: BusinessSubscription) {
    if (!window.confirm("Bu aboneliğin bir sonraki teslimatını 7 gün ertelemek istiyor musunuz?")) return;
    setActingId(item.id);
    setError("");
    try {
      await skipBusinessSubscription(businessId, item.id);
      await loadData(businessId, true);
      setSelected(null);
    } catch (caught) {
      const status = (caught as { response?: { status?: number } })?.response?.status;
      const response = (caught as { response?: { data?: { message?: string; title?: string } } })?.response?.data;
      setError(status === 403
        ? "Teslimat erteleme yetkiniz yok. Mağaza sahibi personel yetkilerini kontrol edebilir."
        : response?.message ?? response?.title ?? "Teslimat ertelenemedi.");
    } finally {
      setActingId(null);
    }
  }

  async function handleCancel(item: BusinessSubscription) {
    if (!window.confirm("Aboneliği iptal etmek istiyor musunuz? Bu işlem ödeme sağlayıcısındaki yinelenen tahsilatı da iptal eder ve geri alınamaz.")) return;
    setActingId(item.id);
    setError("");
    try {
      await cancelBusinessSubscription(businessId, item.id);
      await loadData(businessId, true);
      setSelected(null);
    } catch (caught) {
      const status = (caught as { response?: { status?: number } })?.response?.status;
      const response = (caught as { response?: { data?: { message?: string; title?: string } } })?.response?.data;
      setError(status === 403
        ? "Abonelik iptal yetkiniz yok. Mağaza sahibi personel yetkilerini kontrol edebilir."
        : response?.message ?? response?.title ?? "Abonelik iptal edilemedi.");
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader
        eyebrow="Müşteri İlişkileri"
        title="Müşteri Abonelikleri"
        description="Mağazanızın düzenli teslimat aboneliklerini, müşteri bilgilerini ve yaklaşan teslimatları takip edin."
        actions={<Button variant="secondary" icon={<RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />} onClick={() => void loadData(businessId, true)} disabled={!businessId || loading || refreshing}>Yenile</Button>}
      />

      {businesses.length > 0 && (
        <Select
          label="Mağaza"
          value={businessId}
          onChange={(event) => setBusinessId(event.target.value)}
          options={businesses.map((item) => ({ value: item.id, label: item.name }))}
          containerClassName="max-w-sm"
        />
      )}

      {error && <Banner tone="danger">{error}</Banner>}

      {features && !features.subscriptions.management && (
        <div className="flex flex-col gap-4 rounded-2xl border border-warn/25 bg-warn-soft/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Crown size={20} className="mt-0.5 text-warn" />
            <div>
              <h2 className="font-semibold text-ink">Müşteri abonelik yönetimi PRO özelliğidir</h2>
              <p className="mt-1 text-sm text-ink-muted">Abonelikleri görüntülemek ve yaklaşan teslimatları takip etmek için PRO planına geçin.</p>
            </div>
          </div>
          <a href="/seller-plans" className="text-sm font-semibold text-pine-700 underline">Planları görüntüle</a>
        </div>
      )}

      {features?.subscriptions.management && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Toplam abonelik" value={loading ? "—" : String(subscriptions.length)} hint="Mağazanıza bağlı abonelikler" icon={Repeat} />
            <StatCard label="Aktif" value={loading ? "—" : String(activeCount)} hint="Devam eden teslimatlar" icon={Package} tone="pine" />
            <StatCard label="Beklemede / Duraklatıldı" value={loading ? "—" : String(pendingCount + pausedCount)} hint="İşlem bekleyen kayıtlar" icon={Clock3} tone="warn" />
            <StatCard label="İptal edilen" value={loading ? "—" : String(cancelledCount)} hint="İptal edilmiş abonelikler" icon={Clock3} tone="danger" />
          </section>

          <Card>
            <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-ink">Abonelik listesi</h2>
                <p className="mt-1 text-sm text-ink-muted">{filtered.length} kayıt</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Müşteri, ürün veya ID ara" leadingIcon={<Search size={16} />} />
                <Select label="Durum" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} options={[
                  { value: "all", label: "Tüm durumlar" },
                  { value: "Aktif", label: "Aktif" },
                  { value: "Beklemede", label: "Beklemede" },
                  { value: "Duraklatıldı", label: "Duraklatıldı" },
                  { value: "İptal edildi", label: "İptal edildi" },
                ]} />
              </div>
            </div>
            {loading ? (
              <div className="space-y-3 p-5">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-16 rounded-xl" />)}</div>
            ) : filtered.length === 0 ? (
              <EmptyState icon={<Repeat size={26} />} title="Abonelik bulunamadı" description="Seçili mağaza veya filtreler için abonelik kaydı yok." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-180 text-left text-sm">
                  <thead className="bg-mist text-xs text-ink-muted">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Müşteri</th>
                      <th className="px-5 py-3 font-semibold">Ürünler</th>
                      <th className="px-5 py-3 font-semibold">Sonraki teslimat</th>
                      <th className="px-5 py-3 font-semibold">Durum</th>
                      <th className="px-5 py-3 text-right font-semibold">Detay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filtered.map((item) => {
                      const status = statusInfo(item.status);
                      return (
                        <tr key={item.id} className="hover:bg-mist/50">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-ink">{item.customerName}</p>
                            <p className="mt-0.5 text-xs text-ink-muted">@{item.customerUsername}</p>
                          </td>
                          <td className="px-5 py-4 text-ink-soft">{item.items.length} ürün · {item.items.reduce((sum, product) => sum + product.quantity, 0)} adet</td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-ink">{formatDate(item.nextDeliveryDate)}</p>
                            <p className="mt-0.5 text-xs text-ink-muted">{deliveryDays[item.deliveryDay] ?? "Gün belirtilmedi"}</p>
                          </td>
                          <td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span></td>
                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              {status.label === "Aktif" && (
                                <>
                                  <Button size="sm" variant="secondary" onClick={() => void handleSkip(item)} loading={actingId === item.id} disabled={actingId !== null}>Ertele</Button>
                                  <Button size="sm" variant="danger-ghost" onClick={() => void handleCancel(item)} loading={actingId === item.id} disabled={actingId !== null}>İptal</Button>
                                </>
                              )}
                              <Button size="sm" variant="secondary" onClick={() => setSelected(item)}>Detay</Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title="Abonelik ayrıntıları"
        description={selected ? `Abonelik #${selected.id.slice(0, 8)}` : ""}
        size="lg"
        footer={
          <>
            {selected && statusInfo(selected.status).label === "Aktif" && (
              <>
                <Button variant="secondary" onClick={() => void handleSkip(selected)} loading={actingId === selected.id} disabled={actingId !== null}>Teslimatı ertele</Button>
                <Button variant="danger-ghost" onClick={() => void handleCancel(selected)} loading={actingId === selected.id} disabled={actingId !== null}>Aboneliği iptal et</Button>
              </>
            )}
            <Button variant="secondary" onClick={() => setSelected(null)} disabled={actingId !== null}>Kapat</Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-mist p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink"><UserRound size={16} />{selected.customerName}</div>
                <p className="mt-2 text-xs text-ink-muted">@{selected.customerUsername}</p>
                <a className="mt-2 inline-flex items-center gap-2 text-sm text-pine-700 underline" href={`tel:${selected.deliveryAddress.phoneNumber}`}><Phone size={14} />{selected.deliveryAddress.phoneNumber}</a>
              </div>
              <div className="rounded-xl bg-mist p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink"><CalendarDays size={16} />Sonraki teslimat</div>
                <p className="mt-2 text-sm text-ink-soft">{formatDate(selected.nextDeliveryDate)} · {deliveryDays[selected.deliveryDay] ?? "Belirtilmedi"}</p>
                <p className="mt-1 text-xs text-ink-muted">Durum: {statusInfo(selected.status).label}</p>
              </div>
            </div>
            <section>
              <h3 className="mb-2 text-sm font-bold text-ink">Teslimat adresi</h3>
              <div className="flex items-start gap-2 rounded-xl border border-line p-4 text-sm text-ink-soft">
                <MapPin size={17} className="mt-0.5 shrink-0 text-ink-muted" />
                <span>{selected.deliveryAddress.fullName} · {selected.deliveryAddress.addressLine}, {selected.deliveryAddress.neighborhood}, {selected.deliveryAddress.street}, {selected.deliveryAddress.buildingNumber}/{selected.deliveryAddress.apartmentNumber}, {selected.deliveryAddress.district}/{selected.deliveryAddress.city} {selected.deliveryAddress.postalCode}</span>
              </div>
            </section>
            <section>
              <h3 className="mb-2 text-sm font-bold text-ink">Abone olunan ürünler</h3>
              <div className="divide-y divide-line rounded-xl border border-line">
                {selected.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span className="text-sm font-medium text-ink-soft">{item.productName}</span>
                    <span className="text-sm font-bold tabular-nums text-ink">{item.quantity} adet</span>
                  </div>
                ))}
              </div>
            </section>
            {selected.lastGeneratedOrderId && <p className="text-xs text-ink-muted">Son oluşturulan sipariş: {selected.lastGeneratedOrderId}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
