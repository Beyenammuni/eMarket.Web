
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Search,
  RefreshCw,
  ShoppingBag,
  ChevronRight,
  Clock3,
  CircleCheck,
  Truck,
  XCircle,
  CreditCard,
  CircleHelp,
  Ban,
  ArrowRight,
} from "lucide-react";
import { useNavigate, } from "react-router-dom";
import { motion } from "motion/react";
import {
  getMyOrders,
  createOrderPayment,
  cancelMyOrder,
  type Order,
} from "../../api/orders.api";

type OrderFilter = "all" | "active" | "delivered" | "cancelled";

function formatPrice(price: number) {
  return price.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Tarih bilgisi yok";
  }

  return parsedDate.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getStatusInfo(status: string) {
  const value = status.toLowerCase().replace(/[\s_-]/g, "");

  if (value.includes("cancel") || value.includes("iptal")) {
    return {
      label: "İptal Edildi",
      className: "bg-red-50 text-red-700 ring-red-100",
      icon: XCircle,
      category: "cancelled" as const,
    };
  }

  if (value.includes("deliver") || value.includes("teslim")) {
    return {
      label: "Teslim Edildi",
      className: "bg-green-50 text-green-700 ring-green-100",
      icon: CircleCheck,
      category: "delivered" as const,
    };
  }

  if (
    value.includes("ship") ||
    value.includes("karg") ||
    value.includes("transit")
  ) {
    return {
      label: "Kargoda",
      className: "bg-blue-50 text-blue-700 ring-blue-100",
      icon: Truck,
      category: "active" as const,
    };
  }

  if (
    value.includes("processing") ||
    value.includes("hazırl") ||
    value.includes("preparing")
  ) {
    return {
      label: "Hazırlanıyor",
      className: "bg-amber-50 text-amber-700 ring-amber-100",
      icon: Package,
      category: "active" as const,
    };
  }

  if (
    value.includes("payment") ||
    value.includes("ödeme") ||
    value.includes("unpaid")
  ) {
    return {
      label: "Ödeme Bekliyor",
      className: "bg-orange-50 text-orange-700 ring-orange-100",
      icon: CreditCard,
      category: "active" as const,
    };
  }

  if (value.includes("paid") || value.includes("öden")) {
    return {
      label: "Ödeme Alındı",
      className: "bg-green-50 text-green-700 ring-green-100",
      icon: CircleCheck,
      category: "active" as const,
    };
  }

  if (value.includes("pending") || value.includes("bekliyor")) {
    return {
      label: "Onay Bekliyor",
      className: "bg-amber-50 text-amber-700 ring-amber-100",
      icon: Clock3,
      category: "active" as const,
    };
  }

  return {
    label: status || "Durum bilinmiyor",
    className: "bg-gray-100 text-gray-600 ring-gray-200",
    icon: CircleHelp,
    category: "active" as const,
  };
}

export default function CustomerOrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [payingOrderId, setPayingOrderId] = useState<string | null>(
  null
);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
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
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )
      );
    } catch (err) {
      console.error("Load customer orders error:", err);
      setError("Siparişleriniz yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }
async function handleCancelOrder(orderId: string) {
  const confirmed = window.confirm("Bu siparişi iptal etmek istediğinizden emin misiniz?");
  if (!confirmed) return;

  try {
    setCancellingOrderId(orderId);
    await cancelMyOrder(orderId);
    await loadOrders(true);
  } catch (cancelError) {
    console.error("Cancel customer order error:", cancelError);
    alert("Sipariş iptal edilemedi. Ödeme işlemi başlamış veya sipariş hazırlanmaya geçmiş olabilir.");
  } finally {
    setCancellingOrderId(null);
  }
}

async function handlePayOrder(orderId: string) {
  try {
    setPayingOrderId(orderId);

    const payment = await createOrderPayment(
      orderId,
      `${window.location.origin}/customer/payment-result`
    );

    if (!payment.paymentUrl) {
      throw new Error("Payment URL is missing.");
    }

    window.location.href = payment.paymentUrl;
  } catch (error) {
    console.error("Continue order payment error:", error);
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

      const matchesFilter =
        filter === "all" || status.category === filter;

      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        status.label.toLowerCase().includes(query) ||
        order.status.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const activeCount = orders.filter(
    (order) => getStatusInfo(order.status).category === "active"
  ).length;

  const deliveredCount = orders.filter(
    (order) => getStatusInfo(order.status).category === "delivered"
  ).length;

  const cancelledCount = orders.filter(
    (order) => getStatusInfo(order.status).category === "cancelled"
  ).length;

 
return (
  <div className="pazora-customer-orders min-h-screen space-y-8 pb-10">

    {/* Breadcrumb */}
    <nav className="flex items-center gap-2 text-xs font-medium text-gray-400">
      <button
        type="button"
        onClick={() => navigate("/customer")}
        className="transition hover:text-emerald-700"
      >
        Ana Sayfa
      </button>
      <ChevronRight size={14} />
      <span className="text-gray-900">Siparişlerim</span>
    </nav>

   {/* Page Header */}
<section className="border-b border-gray-100 bg-white px-5 py-7 sm:px-8 sm:py-9">
  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-700">
        <Package size={17} strokeWidth={2} />
        <span>PAZORA</span>
        <span className="text-gray-300">/</span>
        <span className="text-gray-500">Siparişlerim</span>
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        Siparişlerim
      </h1>

      <p className="mt-2 text-sm leading-6 text-gray-500">
        Siparişlerinizi görüntüleyin ve teslimat süreçlerini kolayca takip edin.
      </p>
    </div>

    <button
      type="button"
      onClick={() => void loadOrders(true)}
      disabled={loading || refreshing}
      className="inline-flex min-h-11 items-center justify-center gap-2 self-start border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
    >
      <RefreshCw
        size={16}
        className={refreshing ? "animate-spin" : ""}
      />
      Yenile
    </button>
  </div>
</section>
    {/* Statistics */}
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">

      {/* Total */}
      <div className="border border-gray-200 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 sm:text-sm">
            Toplam Sipariş
          </span>
          <div className="flex h-10 w-10 items-center justify-center bg-gray-100 text-gray-700">
            <ShoppingBag size={19} />
          </div>
        </div>

        <p className="mt-5 text-3xl font-bold tracking-tight text-gray-950">
          {loading ? "—" : orders.length}
        </p>
        <p className="mt-1 text-xs text-gray-400">
          Tüm siparişleriniz
        </p>
      </div>

      {/* Active */}
      <div className="border border-gray-200 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 sm:text-sm">
            Devam Eden
          </span>
          <div className="flex h-10 w-10 items-center justify-center bg-amber-50 text-amber-600">
            <Clock3 size={19} />
          </div>
        </div>

        <p className="mt-5 text-3xl font-bold tracking-tight text-gray-950">
          {loading ? "—" : activeCount}
        </p>
        <p className="mt-1 text-xs text-gray-400">
          İşlem bekleyen siparişler
        </p>
      </div>

      {/* Delivered */}
      <div className="border border-gray-200 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 sm:text-sm">
            Teslim Edilen
          </span>
          <div className="flex h-10 w-10 items-center justify-center bg-emerald-50 text-emerald-700">
            <CircleCheck size={19} />
          </div>
        </div>

        <p className="mt-5 text-3xl font-bold tracking-tight text-gray-950">
          {loading ? "—" : deliveredCount}
        </p>
        <p className="mt-1 text-xs text-gray-400">
          Başarıyla tamamlanan
        </p>
      </div>

      {/* Cancelled */}
      <div className="border border-gray-200 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500 sm:text-sm">
            İptal Edilen
          </span>
          <div className="flex h-10 w-10 items-center justify-center bg-red-50 text-red-600">
            <XCircle size={19} />
          </div>
        </div>

        <p className="mt-5 text-3xl font-bold tracking-tight text-gray-950">
          {loading ? "—" : cancelledCount}
        </p>
        <p className="mt-1 text-xs text-gray-400">
          İptal edilen siparişler
        </p>
      </div>
    </section>

    {/* Search & Filters */}
    <section className="border border-gray-200 bg-white">
      <div className="border-b border-gray-100 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-950">
              Sipariş geçmişi
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Siparişlerinizi arayın ve durumlarına göre filtreleyin.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Sipariş numarası veya durum ara..."
              className="h-12 w-full border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/10"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto p-4 sm:px-6">
        {[
          { value: "all" as const, label: "Tümü", count: orders.length },
          { value: "active" as const, label: "Devam Eden", count: activeCount },
          { value: "delivered" as const, label: "Teslim Edilen", count: deliveredCount },
          { value: "cancelled" as const, label: "İptal Edilen", count: cancelledCount },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`inline-flex shrink-0 items-center gap-2 border px-4 py-2.5 text-xs font-semibold transition ${
              filter === item.value
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-gray-200 bg-white text-gray-600 hover:border-emerald-300 hover:text-emerald-700"
            }`}
          >
            {item.label}
            <span
              className={`text-[10px] ${
                filter === item.value
                  ? "text-emerald-100"
                  : "text-gray-400"
              }`}
            >
              {loading ? "—" : item.count}
            </span>
          </button>
        ))}
      </div>
    </section>

    {/* Loading */}
    {loading && (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse border border-gray-200 bg-white p-6"
          >
            <div className="flex justify-between gap-4">
              <div className="h-5 w-40 bg-gray-200" />
              <div className="h-7 w-28 bg-gray-100" />
            </div>
            <div className="mt-7 grid grid-cols-3 gap-4">
              <div className="h-12 bg-gray-100" />
              <div className="h-12 bg-gray-100" />
              <div className="h-12 bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    )}

    {/* Error */}
    {!loading && error && (
      <div className="border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <XCircle size={22} className="shrink-0 text-red-600" />
          <div>
            <h3 className="font-bold text-red-900">
              Siparişler yüklenemedi
            </h3>
            <p className="mt-2 text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => void loadOrders()}
              className="mt-4 bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      </div>
    )}

    {/* Orders */}
    {!loading && !error && filteredOrders.length > 0 && (
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-900">
            Siparişleriniz
          </h2>
          <span className="text-xs text-gray-400">
            {filteredOrders.length} sipariş
          </span>
        </div>

        {filteredOrders.map((order) => {
          const status = getStatusInfo(order.status);
          const StatusIcon = status.icon;

          const normalizedStatus = order.status
            .toLowerCase()
            .replace(/[\s_-]/g, "");

          const isPendingPayment =
            normalizedStatus === "pendingpayment";

          return (
            <motion.article
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="group overflow-hidden border border-gray-200 bg-white transition-all duration-300 hover:border-emerald-200 hover:shadow-lg"
            >
              {/* Order Header */}
              <div className="flex flex-col gap-4 border-b border-gray-100 bg-gray-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-emerald-50 text-emerald-700">
                    <Package size={21} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Sipariş Numarası
                    </p>
                    <h3 className="mt-1 break-all text-sm font-bold text-gray-950">
                      #{order.id}
                    </h3>
                    {order.storeCount && order.storeCount > 1 && (
                      <p className="mt-1 text-xs font-semibold text-emerald-700">
                        {order.storeCount} mağazadan · Tek ödeme
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <span className="text-xs text-gray-500">
                    {formatDate(order.createdAt)}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ring-1 ring-inset ${status.className}`}
                  >
                    <StatusIcon size={14} />
                    {status.label}
                  </span>
                </div>
              </div>

              {/* Order Information */}
              <div className="grid gap-6 px-5 py-6 sm:grid-cols-3 sm:px-6">
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    Ürün Sayısı
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <ShoppingBag size={17} className="text-gray-400" />
                    <span className="text-sm font-bold text-gray-900">
                      {order.totalItems} ürün
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-gray-400">
                    Sipariş Tutarı
                  </p>
                  <p className="mt-1 text-xl font-extrabold tracking-tight text-gray-950">
                    {formatPrice(order.totalAmount)} ₺
                  </p>
                </div>

                <div className="flex flex-col justify-center gap-3 sm:items-end">
                  {isPendingPayment ? (
                    <>
                    <button
                      type="button"
                      onClick={() => void handlePayOrder(order.id)}
                      disabled={payingOrderId === order.id}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-emerald-700 px-5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      <CreditCard size={16} />
                      {payingOrderId === order.id
                        ? "Ödeme sayfası açılıyor..."
                        : "Ödemeyi Tamamla"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCancelOrder(order.id)}
                      disabled={cancellingOrderId === order.id || payingOrderId === order.id}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-red-200 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      <Ban size={15} />
                      {cancellingOrderId === order.id ? "İptal ediliyor..." : "Siparişi iptal et"}
                    </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                      <StatusIcon size={15} />
                      {status.label}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Line */}
              <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3.5 sm:px-6">
                <span className="text-xs text-gray-400">
                  PAZORA • Sipariş Özeti
                </span>

                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  Sipariş Bilgileri
                  <ChevronRight size={15} />
                </span>
              </div>
            </motion.article>
          );
        })}
      </section>
    )}

    {/* Empty State */}
    {!loading && !error && filteredOrders.length === 0 && (
      <div className="border border-gray-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center bg-emerald-50 text-emerald-700">
          <Package size={29} strokeWidth={1.5} />
        </div>

        <h2 className="mt-6 text-xl font-bold text-gray-950">
          {orders.length === 0
            ? "Henüz siparişiniz yok"
            : "Sipariş bulunamadı"}
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
          {orders.length === 0
            ? "Pazora mağazalarını keşfederek ilk siparişinizi oluşturabilirsiniz."
            : "Arama kelimenizi veya seçtiğiniz filtreyi değiştirmeyi deneyin."}
        </p>

        {orders.length === 0 && (
          <button
            type="button"
            onClick={() => navigate("/customer/businesses")}
            className="mt-7 inline-flex min-h-11 items-center gap-2 bg-emerald-700 px-6 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Mağazaları Keşfet
            <ArrowRight size={17} />
          </button>
        )}
      </div>
    )}
  </div>
);

}
