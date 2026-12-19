
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react";
import { getMyBusinesses } from "../../api/businesses.api";
import { apiClient } from "../../api/client";
import { getAdvancedOrderAnalytics, type AdvancedOrderAnalytics } from "../../api/advanced-order-analytics.api";
import {
  getSellerPlanFeatures,
  type SellerPlanFeatures,
} from "../../api/businesses.api";
interface OrderItem {
  id?: string;
  productId: string;
  productName: string;
  name?: string;
  quantity: number;
  unitPrice: number;
  price?: number;
  totalPrice: number;
}

interface Order {
  id: string;
  orderNumber?: string;
  customerName: string;
  customerUsername: string;
  customerEmail?: string;
  status: string;
  createdAt: string;
  totalAmount: number;
  total?: number;
  totalItems: number;
  currency?: string;
  items: OrderItem[];
}

const PAGE_SIZE = 10;

function formatPrice(amount: number, currency = "TRY") {
  return amount.toLocaleString("tr-TR", {
    style: "currency",
    currency,
  });
}

function getStatusLabel(status: string) {
  const normalized = status.toLowerCase();

  if (normalized.includes("pending")) return "Bekliyor";
  if (normalized.includes("confirm")) return "Onaylandı";
  if (normalized.includes("process")) return "Hazırlanıyor";
  if (normalized.includes("ship")) return "Kargoda";
  if (normalized.includes("deliver")) return "Teslim edildi";
  if (normalized.includes("complete")) return "Tamamlandı";
  if (normalized.includes("cancel")) return "İptal edildi";
  if (normalized.includes("refund")) return "İade edildi";

  return status;
}

function getStatusStyle(status: string) {
  const normalized = status.toLowerCase();

  if (normalized.includes("cancel") || normalized.includes("refund")) {
    return "border-red-200 bg-red-50 text-red-700";
  }

  if (normalized.includes("deliver") || normalized.includes("complete")) {
    return "border-[#B9DCD5] bg-[#E6F4F1] text-[#115E59]";
  }

  if (normalized.includes("ship") || normalized.includes("process")) {
    return "border-blue-200 bg-blue-50 text-blue-700";
  }

  if (normalized.includes("pending")) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-gray-200 bg-gray-50 text-gray-700";
}

export default function OrdersPage() {
  const [businessId, setBusinessId] = useState("");
  const [businesses, setBusinesses] = useState<
    Awaited<ReturnType<typeof getMyBusinesses>>
  >([]);
  const [features, setFeatures] =
  useState<SellerPlanFeatures | null>(null);
  const [advancedAnalytics, setAdvancedAnalytics] = useState<AdvancedOrderAnalytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      try {
        const result = await getMyBusinesses();

        if (cancelled) return;

        setBusinesses(result);

        if (result.length > 0) {
          setBusinessId((current) => current || result[0].id);
        } else {
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Mağazalar yüklenemedi.");
          setLoading(false);
        }
      }
    }

    void loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, []);
useEffect(() => {
  if (!businessId) {
    setFeatures(null);
    return;
  }

  let cancelled = false;

  async function loadFeatures() {
    try {
      const result = await getSellerPlanFeatures(businessId);

      if (!cancelled) {
        setFeatures(result);
      }
    } catch (error) {
      if (!cancelled) {
        console.error("Plan özellikleri yüklenemedi:", error);
        setFeatures(null);
      }
    }
  }

  void loadFeatures();

  return () => {
    cancelled = true;
  };
}, [businessId]);
  useEffect(() => {
    if (!businessId || !features?.orders.advancedAnalytics) {
      setAdvancedAnalytics(null);
      return;
    }

    let cancelled = false;
    setAnalyticsLoading(true);
    const to = new Date();
    const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);

    getAdvancedOrderAnalytics(businessId, from.toISOString(), to.toISOString())
      .then(result => {
        if (!cancelled) setAdvancedAnalytics(result);
      })
      .catch(() => {
        if (!cancelled) setAdvancedAnalytics(null);
      })
      .finally(() => {
        if (!cancelled) setAnalyticsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [businessId, features?.orders.advancedAnalytics]);

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      if (!businessId) {
        setOrders([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
       const response = await apiClient.get<Order[]>(
  `/api/orders/business/${businessId}`
);
            if (!cancelled) {
          setOrders(Array.isArray(response.data) ? response.data : []);
          setPage(1);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Siparişler yüklenemedi. Sipariş API adresini ve yanıt formatını kontrol edin."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadOrders();

    return () => {
      cancelled = true;
    };
  }, [businessId, refreshKey]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("tr-TR");

    return orders.filter((order) => {
      const matchesSearch =
        !term ||
        (order.orderNumber ?? order.id).toLowerCase().includes(term) ||
        (order.customerName ?? "").toLocaleLowerCase("tr-TR").includes(term) ||
        (order.customerEmail ?? "").toLocaleLowerCase("tr-TR").includes(term);

      const matchesStatus =
        statusFilter === "all" ||
        order.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const paginatedOrders = filteredOrders.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const pendingCount = orders.filter((order) =>
    order.status.toLowerCase().includes("pending")
  ).length;

  const completedCount = orders.filter((order) => {
    const status = order.status.toLowerCase();
    return status.includes("deliver") || status.includes("complete");
  }).length;

  const revenue = orders
    .filter((order) => {
      const status = order.status.toLowerCase();
      return status.includes("deliver") || status.includes("complete");
    })
    .reduce((sum, order) => sum + (order.totalAmount ?? order.total ?? 0), 0);

  const statuses = Array.from(new Set(orders.map((order) => order.status)));

  return (
    <div className="min-h-full space-y-6 bg-gray-50/50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Mağaza yönetimi / Siparişler</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900">
            Sipariş Yönetimi
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Siparişlerinizi takip edin ve müşteri taleplerini görüntüleyin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading || !businessId}
          className="inline-flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Yenile
        </button>
      </div>

      <div className="border border-gray-200 bg-white p-4 sm:p-5">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Mağaza
        </label>
        <select
          value={businessId}
          onChange={(event) => setBusinessId(event.target.value)}
          className="w-full max-w-md border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        >
          {businesses.length === 0 && (
            <option value="">Mağaza bulunamadı</option>
          )}
          {businesses.map((business) => (
            <option key={business.id} value={business.id}>
              {business.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Toplam sipariş</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900">
                {orders.length}
              </p>
            </div>
            <ShoppingBag size={22} className="text-[#115E59]" />
          </div>
        </div>

        <div className="border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Bekleyen</p>
              <p className="mt-2 text-2xl font-semibold text-amber-600">
                {pendingCount}
              </p>
            </div>
            <Clock size={22} className="text-amber-600" />
          </div>
        </div>

        <div className="border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Tamamlanan</p>
              <p className="mt-2 text-2xl font-semibold text-[#115E59]">
                {completedCount}
              </p>
            </div>
            <CheckCircle2 size={22} className="text-[#115E59]" />
          </div>
        </div>

        <div className="border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Tamamlanan sipariş geliri</p>
          <p className="mt-2 text-xl font-semibold text-gray-900">
            {formatPrice(revenue)}
          </p>
        </div>
      </div>

{/* Advanced Order Analytics */}
<section className="overflow-hidden border border-gray-200 bg-white shadow-sm">
  {features?.orders.advancedAnalytics ? (
    <>
      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#115E59]">
            PAZORA BUSINESS INSIGHTS
          </p>
          <h2 className="mt-1 text-lg font-bold text-gray-900">
            Gelişmiş Sipariş Analizi
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Mağazanızın sipariş performansını detaylı inceleyin.
          </p>
        </div>
        <span className="w-fit bg-[#E6F4F1] px-3 py-1.5 text-xs font-bold tracking-wider text-[#134E4A]">
          PRO
        </span>
      </div>

      <div className="grid gap-px bg-gray-100 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Tamamlanma Oranı",
            value: orders.length
              ? `${((completedCount / orders.length) * 100).toFixed(1)}%`
              : "0%",
            description: "Tamamlanan siparişlerin oranı",
          },
          {
            label: "Ortalama Sipariş",
            value: formatPrice(
              orders.length
                ? orders.reduce(
                    (sum, order) =>
                      sum + (order.totalAmount ?? order.total ?? 0),
                    0
                  ) / orders.length
                : 0
            ),
            description: "Sipariş başına ortalama tutar",
          },
          {
            label: "İptal Oranı",
            value: orders.length
              ? `${(
                  (orders.filter((order) =>
                    order.status.toLowerCase().includes("cancel")
                  ).length /
                    orders.length) *
                  100
                ).toFixed(1)}%`
              : "0%",
            description: "İptal edilen siparişlerin oranı",
          },
          {
            label: "Toplam Sipariş Geliri",
            value: formatPrice(revenue),
            description: "Tamamlanan siparişlerden elde edilen gelir",
          },
        ].map((item) => (
          <div key={item.label} className="bg-white px-6 py-6">
            <p className="text-sm font-medium text-gray-500">
              {item.label}
            </p>
            <p className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
              {item.value}
            </p>
            <p className="mt-2 text-xs text-gray-400">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      {analyticsLoading ? (
        <div className="grid gap-4 border-t border-gray-100 p-5 sm:grid-cols-2">
          <div className="h-28 animate-pulse bg-gray-50" />
          <div className="h-28 animate-pulse bg-gray-50" />
        </div>
      ) : advancedAnalytics ? (
        <div className="grid gap-px border-t border-gray-100 bg-gray-100 lg:grid-cols-2">
          <div className="bg-white p-5">
            <h3 className="text-sm font-semibold text-gray-900">Sipariş durum dağılımı · son 30 gün</h3>
            <div className="mt-4 space-y-3">
              {advancedAnalytics.ordersByStatus.map(item => (
                <div key={item.status}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-gray-600">{getStatusLabel(item.status)}</span>
                    <strong className="text-gray-900">{item.count}</strong>
                  </div>
                  <div className="h-2 overflow-hidden bg-gray-100">
                    <div className="h-full bg-[#27805A]" style={{ width: `${advancedAnalytics.totalOrders ? (item.count / advancedAnalytics.totalOrders) * 100 : 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white p-5">
            <h3 className="text-sm font-semibold text-gray-900">En çok sipariş edilen ürünler</h3>
            {advancedAnalytics.topProducts.length ? (
              <div className="mt-4 divide-y divide-gray-100">
                {advancedAnalytics.topProducts.slice(0, 6).map((item, index) => (
                  <div key={item.productName} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#E6F4F1] text-xs font-bold text-[#134E4A]">{index + 1}</span>
                      <span className="truncate text-sm text-gray-700">{item.productName}</span>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-gray-900">{item.totalQuantity} adet</p>
                      <p className="text-[11px] text-gray-400">{item.ordersCount} sipariş</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="mt-4 text-sm text-gray-500">Bu dönemde ürün analizi için veri bulunamadı.</p>}
          </div>
        </div>
      ) : (
        <p className="border-t border-gray-100 p-5 text-sm text-gray-500">Gelişmiş analiz verileri şu anda alınamıyor.</p>
      )}
    </>
  ) : (
    <div className="relative overflow-hidden px-6 py-9">
      <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#E6F4F1] blur-3xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-[#D5ECE7] bg-[#E6F4F1] text-[#134E4A]">
            <ShoppingBag size={25} />
          </div>

          <div>
            <span className="bg-amber-50 px-2.5 py-1 text-[10px] font-bold tracking-widest text-amber-700">
              PRO FEATURE
            </span>
            <h2 className="mt-3 text-lg font-bold text-gray-900">
              Gelişmiş Sipariş Analizi
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
              Sipariş tamamlama oranınızı, ortalama sipariş tutarınızı
              ve iptal oranlarınızı analiz ederek mağazanızın
              performansını daha yakından takip edin.
            </p>
          </div>
        </div>

        <a
          href="/seller-plans"
          className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#134E4A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          PRO Planını Keşfet
          <span>→</span>
        </a>
      </div>
    </div>
  )}
</section>

      {error && (
        <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Tüm siparişler</h2>
            <p className="mt-1 text-sm text-gray-500">
              Siparişleri arayın ve durumlarına göre filtreleyin.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Sipariş no veya müşteri..."
                className="w-full border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#115E59] sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
            >
              <option value="all">Tüm durumlar</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-190 text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Sipariş</th>
                <th className="px-5 py-3 font-medium">Müşteri</th>
                <th className="px-5 py-3 font-medium">Tarih</th>
                <th className="px-5 py-3 font-medium">Tutar</th>
                <th className="px-5 py-3 font-medium">Durum</th>
                <th className="px-5 py-3 text-right font-medium">Detay</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                    Siparişler yükleniyor...
                  </td>
                </tr>
              ) : paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <ShoppingBag size={30} className="mx-auto mb-3 text-gray-300" />
                    <p className="font-medium text-gray-700">
                      Sipariş bulunamadı
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Arama veya filtre kriterlerinizi değiştirebilirsiniz.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        #{order.orderNumber ?? order.id.slice(0, 8)}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                       {order.totalItems} ürün kalemi
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-gray-800">
                       <div className="font-medium text-gray-900">
  {order.customerName || "Müşteri"}
</div>
<div className="text-xs text-gray-500">
  @{order.customerUsername}
</div>
                      </p>
                      {order.customerEmail && (
                        <p className="mt-1 text-xs text-gray-400">
                          {order.customerEmail}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-900">
                      {formatPrice(
                        order.totalAmount ?? order.totalAmount ?? 0,
                        order.currency ?? "TRY"
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex border px-2.5 py-1 text-xs ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-2 border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59]"
                      >
                        <Eye size={15} />
                        Detay
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            {filteredOrders.length === 0
              ? "Gösterilecek sipariş yok"
              : `${(page - 1) * PAGE_SIZE + 1}–${Math.min(
                  page * PAGE_SIZE,
                  filteredOrders.length
                )} / ${filteredOrders.length} sipariş`}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="border border-gray-200 p-2 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Önceki sayfa"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-sm text-gray-600">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="border border-gray-200 p-2 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Sonraki sayfa"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto border border-gray-200 bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-gray-100 p-5">
              <div>
                <p className="text-sm text-gray-500">Sipariş detayı</p>
                <h2 className="mt-1 text-lg font-semibold text-gray-900">
                  #{selectedOrder.orderNumber ?? selectedOrder.id.slice(0, 8)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-700"
                aria-label="Kapat"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Müşteri</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {selectedOrder.customerName ?? "Müşteri"}
                  </p>
                  {selectedOrder.customerEmail && (
                    <p className="mt-1 break-all text-sm text-gray-500">
                      {selectedOrder.customerEmail}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs text-gray-500">Sipariş tarihi</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {new Date(selectedOrder.createdAt).toLocaleString("tr-TR")}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-gray-900">Sipariş ürünleri</h3>

                <div className="mt-3 divide-y divide-gray-100 border-y border-gray-100">
                  {selectedOrder.items?.length ? (
                    selectedOrder.items.map((item, index) => (
                      <div
                        key={item.id ?? index}
                        className="flex items-center justify-between gap-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center bg-gray-50 text-gray-500">
                            <Package size={17} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {item.productName ?? item.name ?? "Ürün"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Adet: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-medium text-gray-900">
                          {formatPrice(
                            (item.unitPrice ?? item.unitPrice ?? 0) * item.quantity,
                            selectedOrder.currency ?? "TRY"
                          )}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-sm text-gray-500">
                      Bu yanıtta ürün detayları bulunmuyor.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="font-medium text-gray-700">Toplam</span>
                <span className="text-xl font-semibold text-gray-900">
                  {formatPrice(
                    selectedOrder.totalAmount ?? selectedOrder.total ?? 0,
                    selectedOrder.currency ?? "TRY"
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                {selectedOrder.status.toLowerCase().includes("ship") ? (
                  <Truck size={17} />
                ) : selectedOrder.status.toLowerCase().includes("cancel") ? (
                  <XCircle size={17} />
                ) : (
                  <Clock size={17} />
                )}
                Durum: {getStatusLabel(selectedOrder.status)}
              </div>
            </div>

            <div className="border-t border-gray-100 p-5 text-right">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="border border-gray-200 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
