import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { Input, Select } from "../../shared/ui/Input";
import { Banner, Skeleton } from "../../shared/ui/States";
import { formatMoney } from "../../shared/lib/format";
import { getOrderStatusView } from "../../shared/lib/status";
import { getMyBusinesses } from "../../api/businesses.api";
import OrdersList, { type Order } from "../../components/orders/OrdersList";
import OrderDetailsModal from "../../components/orders/OrderDetailsModal";
import { apiClient } from "../../api/client";
import { getAdvancedOrderAnalytics, type AdvancedOrderAnalytics } from "../../api/advanced-order-analytics.api";
import {
  getSellerPlanFeatures,
  type SellerPlanFeatures,
} from "../../api/businesses.api";

const PAGE_SIZE = 10;

export default function OrdersPage() {
  const [businessId, setBusinessId] = useState("");
  const [businesses, setBusinesses] = useState<
    Awaited<ReturnType<typeof getMyBusinesses>>
  >([]);
  const [features, setFeatures] = useState<SellerPlanFeatures | null>(null);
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
      } catch (err) {
        if (!cancelled) {
          console.error("Plan özellikleri yüklenemedi:", err);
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
    <div className="mx-auto flex min-h-full w-full max-w-[1440px] flex-col gap-6">
      <PageHeader
        eyebrow="Mağaza yönetimi / Siparişler"
        title="Sipariş Yönetimi"
        description="Siparişlerinizi takip edin ve müşteri taleplerini görüntüleyin."
        actions={
          <Button
            variant="secondary"
            icon={<RefreshCw size={15} className={loading ? "animate-spin" : ""} />}
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading || !businessId}
          >
            Yenile
          </Button>
        }
      />

      <Select
        label="Mağaza"
        value={businessId}
        onChange={(event) => setBusinessId(event.target.value)}
        options={businesses.map((business) => ({ value: business.id, label: business.name }))}
        containerClassName="max-w-md"
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Toplam sipariş" value={String(orders.length)} icon={ShoppingBag} />
        <StatCard label="Bekleyen" value={String(pendingCount)} icon={getOrderStatusView("pending").icon} tone="warn" />
        <StatCard label="Tamamlanan" value={String(completedCount)} icon={getOrderStatusView("delivered").icon} tone="pine" />
        <StatCard label="Tamamlanan sipariş geliri" value={formatMoney(revenue)} icon={getOrderStatusView("paid").icon} tone="sand" />
      </section>

      {/* Advanced Order Analytics */}
      <Card scale="panel" className="overflow-hidden">
        {features?.orders.advancedAnalytics ? (
          <>
            <div className="flex flex-col justify-between gap-3 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-600">
                  Pazora Business Insights
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-ink">
                  Gelişmiş Sipariş Analizi
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Mağazanızın sipariş performansını detaylı inceleyin.
                </p>
              </div>
              <span className="w-fit rounded-full bg-pine-50 px-3 py-1.5 text-xs font-bold tracking-wider text-pine-700">
                PRO
              </span>
            </div>

            <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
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
                  value: formatMoney(
                    orders.length
                      ? orders.reduce(
                          (sum, order) => sum + (order.totalAmount ?? order.total ?? 0),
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
                  value: formatMoney(revenue),
                  description: "Tamamlanan siparişlerden elde edilen gelir",
                },
              ].map((item) => (
                <div key={item.label} className="bg-paper px-6 py-6">
                  <p className="text-[13px] font-medium text-ink-muted">{item.label}</p>
                  <p className="mt-3 text-2xl font-bold tracking-tight text-ink">{item.value}</p>
                  <p className="mt-2 text-xs text-ink-faint">{item.description}</p>
                </div>
              ))}
            </div>

            {analyticsLoading ? (
              <div className="grid gap-4 border-t border-line p-5 sm:grid-cols-2">
                <Skeleton className="h-28 rounded-2xl" />
                <Skeleton className="h-28 rounded-2xl" />
              </div>
            ) : advancedAnalytics ? (
              <div className="grid gap-px border-t border-line bg-line lg:grid-cols-2">
                <div className="bg-paper p-5">
                  <h3 className="text-sm font-bold tracking-tight text-ink">
                    Sipariş durum dağılımı · son 30 gün
                  </h3>
                  <div className="mt-4 flex flex-col gap-3">
                    {advancedAnalytics.ordersByStatus.map(item => {
                      const view = getOrderStatusView(item.status);
                      return (
                        <div key={item.status}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="text-ink-muted">{view.label}</span>
                            <strong className="text-ink">{item.count}</strong>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-mist">
                            <div
                              className="h-full rounded-full bg-pine-600"
                              style={{
                                width: `${
                                  advancedAnalytics.totalOrders
                                    ? (item.count / advancedAnalytics.totalOrders) * 100
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="bg-paper p-5">
                  <h3 className="text-sm font-bold tracking-tight text-ink">
                    En çok sipariş edilen ürünler
                  </h3>
                  {advancedAnalytics.topProducts.length ? (
                    <div className="mt-4 divide-y divide-line">
                      {advancedAnalytics.topProducts.slice(0, 6).map((item, index) => (
                        <div key={item.productName} className="flex items-center justify-between gap-3 py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-pine-50 text-xs font-bold text-pine-700">
                              {index + 1}
                            </span>
                            <span className="truncate text-sm text-ink-soft">{item.productName}</span>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-semibold text-ink">{item.totalQuantity} adet</p>
                            <p className="text-[11px] text-ink-faint">{item.ordersCount} sipariş</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-ink-muted">
                      Bu dönemde ürün analizi için veri bulunamadı.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="border-t border-line p-5 text-sm text-ink-muted">
                Gelişmiş analiz verileri şu anda alınamıyor.
              </p>
            )}
          </>
        ) : (
          <div className="relative overflow-hidden px-6 py-9">
            <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-pine-50 blur-3xl" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] border border-pine-200 bg-pine-50 text-pine-700">
                  <ShoppingBag size={25} strokeWidth={1.9} aria-hidden="true" />
                </span>

                <div>
                  <span className="rounded-full bg-warn-soft px-2.5 py-1 text-[10px] font-bold tracking-widest text-warn">
                    PRO FEATURE
                  </span>
                  <h2 className="mt-3 text-lg font-bold tracking-tight text-ink">
                    Gelişmiş Sipariş Analizi
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">
                    Sipariş tamamlama oranınızı, ortalama sipariş tutarınızı ve iptal
                    oranlarınızı analiz ederek mağazanızın performansını daha yakından
                    takip edin.
                  </p>
                </div>
              </div>

              <Link to="/seller-plans" className="inline-flex shrink-0">
                <Button size="lg">PRO Planını Keşfet</Button>
              </Link>
            </div>
          </div>
        )}
      </Card>

      {error && <Banner tone="danger">{error}</Banner>}

      <Card>
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Tüm siparişler</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Siparişleri arayın ve durumlarına göre filtreleyin.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Sipariş no veya müşteri..."
              leadingIcon={<Search size={16} />}
              aria-label="Sipariş ara"
              className="sm:w-64"
            />

            <Select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Durum filtresi"
              options={[
                { value: "all", label: "Tüm durumlar" },
                ...statuses.map((status) => ({
                  value: status,
                  label: getOrderStatusView(status).label,
                })),
              ]}
            />
          </div>
        </div>

        <OrdersList
          orders={paginatedOrders}
          loading={loading}
          onSelect={setSelectedOrder}
        />

        <div className="flex flex-col justify-between gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-ink-muted">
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
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line text-ink-muted transition-colors hover:bg-mist disabled:opacity-40"
              aria-label="Önceki sayfa"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-sm text-ink-soft">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line text-ink-muted transition-colors hover:bg-mist disabled:opacity-40"
              aria-label="Sonraki sayfa"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </Card>

      <OrderDetailsModal
        order={selectedOrder}
        businessId={businessId}
        onStatusChanged={(status) => {
          setSelectedOrder((current) => current ? { ...current, status } : current);
          setRefreshKey((current) => current + 1);
        }}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
