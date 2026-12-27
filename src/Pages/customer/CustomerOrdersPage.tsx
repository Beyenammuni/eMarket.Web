import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  CircleCheck,
  Clock3,
  CreditCard,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getMyOrders, createOrderPayment, type Order } from "../../api/orders.api";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { EmptyState, ErrorState } from "../../shared/ui/States";
import { formatDate, formatMoney, formatShortId } from "../../shared/lib/format";
import { getApiErrorMessage } from "../../shared/lib/api-error";

type OrderFilter = "all" | "active" | "delivered" | "cancelled";

interface OrderStatusInfo {
  label: string;
  icon: typeof Package;
  category: "active" | "delivered" | "cancelled";
  tone: "ok" | "warn" | "danger" | "info" | "pine" | "neutral";
}

function getStatusInfo(status: string): OrderStatusInfo {
  const value = status.toLowerCase().replace(/[\s_-]/g, "");

  if (value.includes("cancel") || value.includes("iptal")) {
    return { label: "İptal Edildi", icon: XCircle, category: "cancelled", tone: "danger" };
  }
  if (value.includes("deliver") || value.includes("teslim")) {
    return { label: "Teslim Edildi", icon: CircleCheck, category: "delivered", tone: "ok" };
  }
  if (value.includes("ship") || value.includes("karg") || value.includes("transit")) {
    return { label: "Kargoda", icon: Clock3, category: "active", tone: "info" };
  }
  if (value.includes("processing") || value.includes("hazırl") || value.includes("preparing")) {
    return { label: "Hazırlanıyor", icon: Package, category: "active", tone: "pine" };
  }
  if (value.includes("payment") || value.includes("ödeme") || value.includes("unpaid")) {
    return { label: "Ödeme Bekliyor", icon: CreditCard, category: "active", tone: "warn" };
  }
  if (value.includes("paid") || value.includes("öden")) {
    return { label: "Ödeme Alındı", icon: CircleCheck, category: "active", tone: "ok" };
  }
  if (value.includes("pending") || value.includes("bekliyor")) {
    return { label: "Onay Bekliyor", icon: Clock3, category: "active", tone: "warn" };
  }
  return { label: status || "Durum bilinmiyor", icon: Package, category: "active", tone: "neutral" };
}

const TONE_BADGE: Record<OrderStatusInfo["tone"], string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  pine: "bg-pine-50 text-pine-700",
  neutral: "bg-mist-deep text-ink-muted",
};

export default function CustomerOrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

  async function loadOrders(isRefresh = false) {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getMyOrders();
      setOrders(
        [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
      );
    } catch (caught) {
      console.error("Load customer orders error:", caught);
      setError(getApiErrorMessage(caught, "Siparişleriniz yüklenirken bir hata oluştu."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function handlePayOrder(orderId: string) {
    try {
      setPayingOrderId(orderId);
      const payment = await createOrderPayment(
        orderId,
        `${window.location.origin}/customer/payment-result`,
      );

      if (!payment.paymentUrl) {
        throw new Error("Payment URL is missing.");
      }

      window.location.href = payment.paymentUrl;
    } catch (caught) {
      console.error("Continue order payment error:", caught);
      alert("Ödeme sayfası açılamadı. Lütfen tekrar deneyin.");
    } finally {
      setPayingOrderId(null);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const status = getStatusInfo(order.status);
      const matchesFilter = filter === "all" || status.category === filter;
      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        status.label.toLowerCase().includes(query) ||
        order.status.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const activeCount = orders.filter((order) => getStatusInfo(order.status).category === "active").length;
  const deliveredCount = orders.filter((order) => getStatusInfo(order.status).category === "delivered").length;
  const cancelledCount = orders.filter((order) => getStatusInfo(order.status).category === "cancelled").length;

  const filterTabs: Array<{ value: OrderFilter; label: string; count: number }> = [
    { value: "all", label: "Tümü", count: orders.length },
    { value: "active", label: "Devam Eden", count: activeCount },
    { value: "delivered", label: "Teslim Edilen", count: deliveredCount },
    { value: "cancelled", label: "İptal Edilen", count: cancelledCount },
  ];

  return (
    <PageMotion className="space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-pine-700">
            <Package size={15} />
            <span>PAZORA</span>
            <span className="text-line-strong">/</span>
            <span className="font-medium text-ink-muted">Siparişlerim</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Siparişlerim
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            Siparişlerinizi görüntüleyin ve teslimat süreçlerini kolayca takip edin.
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />}
          onClick={() => void loadOrders(true)}
          disabled={loading || refreshing}
          className="self-start sm:self-center"
        >
          Yenile
        </Button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatCard
          label="Toplam Sipariş"
          value={loading ? "—" : String(orders.length)}
          hint="Tüm siparişleriniz"
          icon={ShoppingBag}
        />
        <StatCard
          label="Devam Eden"
          value={loading ? "—" : String(activeCount)}
          hint="İşlem bekleyen siparişler"
          icon={Clock3}
          tone="warn"
        />
        <StatCard
          label="Teslim Edilen"
          value={loading ? "—" : String(deliveredCount)}
          hint="Başarıyla tamamlanan"
          icon={CircleCheck}
          tone="pine"
        />
        <StatCard
          label="İptal Edilen"
          value={loading ? "—" : String(cancelledCount)}
          hint="İptal edilen siparişler"
          icon={XCircle}
          tone="danger"
        />
      </section>

      {/* Search & filters */}
      <section className="overflow-hidden rounded-[16px] border border-line bg-paper shadow-soft">
        <div className="border-b border-line p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">Sipariş geçmişi</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Siparişlerinizi arayın ve durumlarına göre filtreleyin.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Sipariş numarası veya durum ara..."
                aria-label="Sipariş ara"
                className="h-10.5 w-full rounded-[10px] border border-line bg-mist/70 pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:bg-paper focus:ring-4 focus:ring-pine-500/10"
              />
            </div>
          </div>
        </div>

        <div
          role="group"
          aria-label="Sipariş filtreleri"
          className="scroll-slim flex gap-2 overflow-x-auto p-4 sm:px-6"
        >
          {filterTabs.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                filter === item.value
                  ? "border-pine-700 bg-pine-700 text-white"
                  : "border-line bg-paper text-ink-muted hover:border-pine-300 hover:text-pine-700"
              }`}
            >
              {item.label}
              <span className={`text-[10px] tabular-nums ${filter === item.value ? "text-pine-100" : "text-ink-faint"}`}>
                {loading ? "—" : item.count}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Body */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-[16px] border border-line bg-paper p-6 shadow-soft"
            >
              <div className="flex justify-between gap-4">
                <div className="h-5 w-40 rounded-[10px] bg-mist-deep" />
                <div className="h-7 w-28 rounded-full bg-mist-deep" />
              </div>
              <div className="mt-7 grid grid-cols-3 gap-4">
                <div className="h-12 rounded-[10px] bg-mist-deep" />
                <div className="h-12 rounded-[10px] bg-mist-deep" />
                <div className="h-12 rounded-[10px] bg-mist-deep" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadOrders()} />
      ) : filteredOrders.length > 0 ? (
        <section aria-label="Siparişleriniz" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-ink">Siparişleriniz</h2>
            <span className="text-xs text-ink-faint tabular-nums">
              {filteredOrders.length} sipariş
            </span>
          </div>

          {filteredOrders.map((order) => {
            const status = getStatusInfo(order.status);
            const StatusIcon = status.icon;
            const isPendingPayment =
              order.status.toLowerCase().replace(/[\s_-]/g, "") === "pendingpayment";

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-[16px] border border-line bg-paper shadow-soft transition-all duration-200 hover:border-pine-200 hover:shadow-raised"
              >
                {/* Order header */}
                <div className="flex flex-col gap-4 border-b border-line bg-mist/50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-pine-50 text-pine-700">
                      <Package size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                        Sipariş Numarası
                      </p>
                      <h3 className="mt-1 break-all text-sm font-bold text-ink">
                        {formatShortId(order.id)}
                      </h3>
                      {order.storeCount && order.storeCount > 1 && (
                        <p className="mt-1 text-xs font-semibold text-pine-700 tabular-nums">
                          {order.storeCount} mağazadan · Tek ödeme
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span className="text-xs text-ink-muted">{formatDate(order.createdAt)}</span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${TONE_BADGE[status.tone]}`}
                    >
                      <StatusIcon size={14} />
                      {status.label}
                    </span>
                  </div>
                </div>

                {/* Order info */}
                <div className="grid gap-6 px-5 py-6 sm:grid-cols-3 sm:px-6">
                  <div>
                    <p className="text-xs font-medium text-ink-faint">Ürün Sayısı</p>
                    <div className="mt-2 flex items-center gap-2">
                      <ShoppingBag size={16} className="text-ink-faint" />
                      <span className="text-sm font-bold text-ink tabular-nums">
                        {order.totalItems} ürün
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink-faint">Sipariş Tutarı</p>
                    <p className="mt-1 text-xl font-extrabold tracking-tight text-ink tabular-nums">
                      {formatMoney(order.totalAmount)}
                    </p>
                  </div>

                  <div className="flex flex-col justify-center gap-3 sm:items-end">
                    {isPendingPayment ? (
                      <Button
                        icon={<CreditCard size={15} />}
                        loading={payingOrderId === order.id}
                        onClick={() => void handlePayOrder(order.id)}
                      >
                        {payingOrderId === order.id ? "Ödeme sayfası açılıyor..." : "Ödemeyi Tamamla"}
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                        <StatusIcon size={14} />
                        {status.label}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom line */}
                <div className="flex items-center justify-between border-t border-line px-5 py-3.5 sm:px-6">
                  <span className="text-xs text-ink-faint">PAZORA • Sipariş Özeti</span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-pine-700">
                    Sipariş Bilgileri
                    <ChevronRight size={14} />
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <EmptyState
          icon={<Package size={26} strokeWidth={1.5} />}
          title={orders.length === 0 ? "Henüz siparişiniz yok" : "Sipariş bulunamadı"}
          description={
            orders.length === 0
              ? "Pazora mağazalarını keşfederek ilk siparişinizi oluşturabilirsiniz."
              : "Arama kelimenizi veya seçtiğiniz filtreyi değiştirmeyi deneyin."
          }
          action={
            orders.length === 0 ? (
              <Button iconRight={<ArrowRight size={16} />} onClick={() => navigate("/customer/businesses")}>
                Mağazaları Keşfet
              </Button>
            ) : undefined
          }
        />
      )}
    </PageMotion>
  );
}
