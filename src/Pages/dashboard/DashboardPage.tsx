import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Store,
  ShoppingCart,
  Package,
  Wallet,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  getSellerDashboard,
  type SellerDashboardResponse
} from "../../api/seller-dashboard.api";
import {
  getMyBusinesses,
  getSellerPlanFeatures,
  type Business,
  type SellerPlanFeatures,
} from "../../api/businesses.api";

export default function DashboardPage() {
  const [dashboard, setDashboard] =
    useState<SellerDashboardResponse | null>(null);
const [businesses, setBusinesses] = useState<Business[]>([]);
const [businessId, setBusinessId] = useState("");
const [refreshKey, setRefreshKey] = useState(0);
const [features, setFeatures] =
  useState<SellerPlanFeatures | null>(null);

const [businessLoading, setBusinessLoading] = useState(true);

  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [paymentResult, setPaymentResult] = useState<{
  status: "success" | "failed";
  paymentId: string;
} | null>(null);

  // Handle payment result from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const paymentId = params.get("paymentId");

    if (
      (status === "success" || status === "failed") &&
      paymentId
    ) {
      setPaymentResult({ status, paymentId });

      // Remove payment data from URL
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );
    }
  }, []);

  // Load seller businesses
  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      try {
        setBusinessLoading(true);

        const data = await getMyBusinesses();

        if (cancelled) return;

        const activeBusinesses = data.filter(
          (business) => business.status.toLowerCase() === "active"
        );

        setBusinesses(activeBusinesses);

        if (activeBusinesses.length > 0) {
          setBusinessId(activeBusinesses[0].id);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Mağazalar yüklenemedi:", error);
        }
      } finally {
        if (!cancelled) {
          setBusinessLoading(false);
        }
      }
    }

    loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load selected business dashboard and plan features
  useEffect(() => {
    if (!businessId) {
      setDashboard(null);
      setFeatures(null);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadBusinessDashboard() {
      setLoading(true);

      try {
        const [dashboardData, featuresData] = await Promise.all([
          getSellerDashboard(days, businessId),
          getSellerPlanFeatures(businessId),
        ]);

        if (!cancelled) {
          setDashboard(dashboardData);
          setFeatures(featuresData);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Mağaza paneli yüklenemedi:", error);
          setDashboard(null);
          setFeatures(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBusinessDashboard();

    return () => {
      cancelled = true;
    };
}, [businessId, days, refreshKey]);



if (loading) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-[#E5EEE8] border-t-[#176B45]" />
          <Store size={22} className="text-[#176B45]" />
        </div>

        <div className="text-center">
          <p className="font-semibold text-[#173C2B]">
            Pazora yükleniyor
          </p>
          <p className="mt-1 text-sm text-[#82958A]">
            Mağaza bilgileriniz hazırlanıyor...
          </p>
        </div>
      </div>
    </div>
  );
}

if (!dashboard) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md border border-[#E5EEE8] bg-white p-8 text-center shadow-[0_4px_20px_rgba(23,60,43,0.04)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#FFF2E5] text-[#D97726]">
          <AlertTriangle size={26} />
        </div>

        <h2 className="mt-5 text-lg font-bold text-[#173C2B]">
          Dashboard verileri alınamadı
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#718579]">
          Mağaza bilgileri yüklenirken bir sorun oluştu.
          Lütfen tekrar deneyin.
        </p>

       <button
  type="button"
  onClick={() => setRefreshKey((current) => current + 1)}
  className="mt-6 bg-[#176B45] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123D2B]"
>
  Tekrar Dene
</button>
      </div>
    </div>
  );
}

const stats = [
  {
    title: "Toplam Satış",
    value: `₺${dashboard.totalRevenue.toLocaleString("tr-TR")}`,
    description: "Son 30 gün",
    icon: Wallet,
    iconContainer: "bg-[#EAF4ED] text-[#176B45]",
  },
  {
    title: "Siparişler",
    value: dashboard.totalOrders.toLocaleString("tr-TR"),
    description: "Toplam sipariş",
    icon: ShoppingCart,
    iconContainer: "bg-[#EEF3F8] text-[#456B91]",
  },
  {
    title: "Ürünler",
    value: dashboard.totalProducts.toLocaleString("tr-TR"),
    description: `${dashboard.activeProducts} aktif ürün`,
    icon: Package,
    iconContainer: "bg-[#F0F3EF] text-[#547264]",
  },
  {
    title: "Mağazalar",
    value: dashboard.totalBusinesses.toLocaleString("tr-TR"),
    description: `${dashboard.activeBusinesses} aktif mağaza`,
    icon: Store,
    iconContainer: "bg-[#FFF2E5] text-[#D97726]",
  },
  {
    title: "Bugünkü Satış",
    value: `₺${dashboard.revenueToday.toLocaleString("tr-TR")}`,
    description: "Bugünkü toplam satış",
    icon: Wallet,
    iconContainer: "bg-[#EAF4ED] text-[#176B45]",
  },
  {
    title: "Bugünkü Siparişler",
    value: dashboard.ordersToday.toLocaleString("tr-TR"),
    description: "Bugün alınan siparişler",
    icon: Clock,
    iconContainer: "bg-[#EEF3F8] text-[#456B91]",
  },
  {
    title: "Düşük Stok",
    value: dashboard.lowStockProducts.toLocaleString("tr-TR"),
    description: "Kontrol edilmesi gereken ürünler",
    icon: AlertTriangle,
    iconContainer: "bg-[#FFF4E5] text-[#C47A21]",
  },
  {
    title: "Stokta Yok",
    value: dashboard.outOfStockProducts.toLocaleString("tr-TR"),
    description: "Tükenen ürünler",
    icon: Package,
    iconContainer: "bg-[#FCEEEE] text-[#C45151]",
  },
];


return (
  <div className="space-y-8">

    {/* Payment Result Modal */}
    {paymentResult && (
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-[#102B20]/55 p-4 backdrop-blur-sm">
        <div className="relative w-full max-w-md border border-[#E5EEE8] bg-white p-8 text-center shadow-2xl">

          <button
            onClick={() => setPaymentResult(null)}
            aria-label="Pencereyi kapat"
            className="absolute right-4 top-4 p-2 text-[#82958A] transition hover:bg-[#F7FAF8] hover:text-[#173C2B]"
          >
            <X size={20} />
          </button>

          {paymentResult.status === "success" ? (
            <>
              <div className="mx-auto flex h-20 w-20 items-center justify-center bg-[#EAF4ED]">
                <CheckCircle2 size={42} className="text-[#176B45]" />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[#173C2B]">
                Ödeme Başarılı!
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#718579]">
                PRO paketinizin ödemesi başarıyla tamamlandı.
                Mağazanızın yeni avantajlarını kullanmaya başlayabilirsiniz.
              </p>

              <div className="mt-6 border border-[#DCE9DF] bg-[#EAF4ED] p-4">
                <p className="text-sm font-semibold text-[#176B45]">
                  PRO Paketiniz Aktif
                </p>
                <p className="mt-1 text-xs text-[#547264]">
                  Ödeme işleminiz başarıyla doğrulandı.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto flex h-20 w-20 items-center justify-center bg-red-50">
                <XCircle size={42} className="text-red-600" />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[#173C2B]">
                Ödeme Başarısız
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#718579]">
                Ödeme işleminiz tamamlanamadı.
                Lütfen tekrar deneyin veya ödeme bilgilerinizi kontrol edin.
              </p>

              <div className="mt-6 border border-red-100 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-800">
                  PRO paketi etkinleştirilmedi.
                </p>
              </div>
            </>
          )}

          <button
            onClick={() => setPaymentResult(null)}
            className="mt-7 w-full bg-[#176B45] px-5 py-3 font-semibold text-white transition hover:bg-[#123D2B]"
          >
            Dashboard'a Devam Et
          </button>

          <p className="mt-4 text-[11px] text-[#82958A]">
            Payment ID: {paymentResult.paymentId}
          </p>
        </div>
      </div>
    )}

    {/* Dashboard Header */}
    <div className="relative overflow-hidden border border-[#E5EEE8] bg-white px-5 py-6 sm:px-7">
      <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#EAF4ED] blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#176B45]" />
            <span className="text-[10px] font-bold tracking-[0.18em] text-[#176B45]">
              PAZORA BUSINESS
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#173C2B] sm:text-3xl">
            Kontrol Paneli
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#718579]">
            Pazora mağazanızın satışlarını, siparişlerini ve genel performansını
            tek bir yerden takip edin.
          </p>
        </div>

        <div className="relative w-full lg:max-w-xs">
          <label className="mb-2 block text-xs font-semibold text-[#547264]">
            Görüntülenecek Mağaza
          </label>

          <div className="relative">
            <Store
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#176B45]"
            />
{businessLoading ? (
  <div className="flex items-center gap-3 border border-[#DCE9DF] bg-[#F7FAF8] px-4 py-3.5 text-sm text-[#718579]">
    <Store size={18} className="text-[#176B45]" />
    Mağazalar yükleniyor...
  </div>
) : businesses.length === 0 ? (
  <Link
    to="/businesses"
    className="inline-flex w-full items-center justify-center gap-2 bg-[#176B45] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#123D2B]"
  >
    <Store size={18} />
    İlk Mağazanı Oluştur
    <ChevronDown size={16} className="-rotate-90" />
  </Link>
) : (
  <select
    value={businessId}
    onChange={(e) => setBusinessId(e.target.value)}
    disabled={businessLoading}
    className="w-full appearance-none border border-[#DCE9DF] bg-[#F7FAF8] py-3.5 pl-11 pr-10 text-sm font-semibold text-[#173C2B] outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10 disabled:cursor-not-allowed disabled:opacity-60"
  >
    <option value="">Mağaza seçin</option>

    {businesses.map((business) => (
      <option key={business.id} value={business.id}>
        {business.name}
      </option>
    ))}
  </select>
)}

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#82958A]"
            />
          </div>

          <p className="mt-2 text-[11px] text-[#82958A]">
            Mağaza seçiminiz gösterilen verileri belirler.
          </p>
        </div>
      </div>
    </div>

    {/* Main Stats */}
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#173C2B]">
            Genel Bakış
          </h2>
          <p className="mt-1 text-xs text-[#82958A]">
            Mağazanızın temel performans göstergeleri
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.slice(0, 4).map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="border border-[#E5EEE8] bg-white p-5 shadow-[0_2px_12px_rgba(23,60,43,0.04)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(23,60,43,0.08)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-[#718579]">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-2xl font-bold tracking-tight text-[#173C2B]">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center ${stat.iconContainer}`}
                >
                  <Icon size={21} strokeWidth={1.8} />
                </div>
              </div>

              <p className="mt-4 text-xs font-medium text-[#82958A]">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>

    {/* Operational Stats */}
    <div>
      <div className="mb-4">
        <h2 className="text-base font-bold text-[#173C2B]">
          Durum ve Uyarılar
        </h2>
        <p className="mt-1 text-xs text-[#82958A]">
          Stok ve operasyon durumunuz
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.slice(4).map((stat) => {
          const Icon = stat.icon;

          const isWarning =
            stat.title === "Düşük Stok" ||
            stat.title === "Stokta Yok";

          return (
            <div
              key={stat.title}
              className={`border bg-white p-5 shadow-[0_2px_12px_rgba(23,60,43,0.04)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(23,60,43,0.08)] ${
                isWarning &&
                Number(stat.value.replace(/[^\d]/g, "")) > 0
                  ? "border-orange-200"
                  : "border-[#E5EEE8]"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-[#718579]">
                    {stat.title}
                  </p>

                  <p className="mt-3 text-2xl font-bold tracking-tight text-[#173C2B]">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center ${stat.iconContainer}`}
                >
                  <Icon size={21} strokeWidth={1.8} />
                </div>
              </div>

              <p className="mt-4 text-xs font-medium text-[#82958A]">
                {stat.description}
              </p>

              {isWarning &&
                Number(stat.value.replace(/[^\d]/g, "")) > 0 && (
                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#C77A25]">
                    <AlertTriangle size={14} />
                    Dikkat gerektiriyor
                  </div>
                )}
            </div>
          );
        })}
      </div>
    </div>

    {/* Revenue Chart */}
    <div className="border border-[#E5EEE8] bg-white p-5 shadow-[0_2px_12px_rgba(23,60,43,0.04)] sm:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#173C2B]">
            Satış Trendi
          </h2>

          <p className="mt-1 text-sm text-[#82958A]">
            Son {days} günlük satış performansı
          </p>
        </div>

        <div className="flex w-fit border border-[#E5EEE8] bg-[#F7FAF8] p-1">
          {[7, 30, 90].map((option) => {
            const isLocked =
              option === 90 && !features?.dashboard.extendedPeriod;

            return (
              <button
                key={option}
                type="button"
                disabled={isLocked}
                onClick={() => setDays(option)}
                title={
                  isLocked
                    ? "Bu özellik PRO planına özeldir."
                    : undefined
                }
                className={`px-3 py-2 text-xs font-semibold transition ${
                  days === option
                    ? "bg-[#176B45] text-white shadow-sm"
                    : isLocked
                      ? "cursor-not-allowed text-gray-300"
                      : "text-[#718579] hover:bg-[#EAF4ED] hover:text-[#176B45]"
                }`}
              >
                {option} Gün
                {isLocked && (
                  <span className="ml-1 text-[9px]">PRO</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-80 w-full">
        {dashboard.revenueTrend.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-[#82958A]">
            Henüz satış verisi bulunmuyor.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={dashboard.revenueTrend}
              margin={{
                top: 10,
                right: 10,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#EAF0EB"
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tick={{ fontSize: 12, fill: "#82958A" }}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString("tr-TR", {
                    day: "2-digit",
                    month: "short",
                  })
                }
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                tick={{ fontSize: 12, fill: "#82958A" }}
                tickFormatter={(value) =>
                  `₺${Number(value).toLocaleString("tr-TR")}`
                }
              />

              <Tooltip
                cursor={{
                  stroke: "#DCE9DF",
                  strokeDasharray: "4 4",
                }}
                labelFormatter={(value) =>
                  new Date(String(value)).toLocaleDateString("tr-TR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                }
                formatter={(value) =>
                  `₺${Number(value).toLocaleString("tr-TR")}`
                }
                contentStyle={{
                  borderRadius: "4px",
                  border: "1px solid #E5EEE8",
                  boxShadow: "0 8px 24px rgba(23,60,43,0.08)",
                  backgroundColor: "#FFFFFF",
                }}
              />

              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#176B45"
                strokeWidth={3}
                dot={false}
                activeDot={{
                  r: 5,
                  strokeWidth: 2,
                  fill: "#E98A35",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>

    {/* Top Products */}
    <div className="relative overflow-hidden border border-[#E5EEE8] bg-white shadow-[0_2px_12px_rgba(23,60,43,0.04)]">
      {features?.dashboard.topProducts ? (
        <>
          <div className="border-b border-[#EDF3EE] px-6 py-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#173C2B]">
                  En Çok Satan Ürünler
                </h2>
                <p className="mt-1 text-sm text-[#82958A]">
                  En fazla satış yapan ürünler
                </p>
              </div>

              <span className="bg-[#EAF4ED] px-3 py-1.5 text-xs font-bold tracking-wide text-[#176B45]">
                PRO
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#EDF3EE]">
            {dashboard.topProducts.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <Package
                  size={28}
                  className="mx-auto text-[#A8B9AC]"
                />

                <p className="mt-3 text-sm font-semibold text-[#173C2B]">
                  Henüz satış verisi bulunmuyor
                </p>

                <p className="mt-1 text-xs text-[#82958A]">
                  Ürün satışları burada görünecek.
                </p>
              </div>
            ) : (
              dashboard.topProducts.map((product, index) => (
                <div
                  key={product.productId}
                  className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-[#F7FAF8]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center text-sm font-bold ${
                        index === 0
                          ? "bg-[#EAF4ED] text-[#176B45]"
                          : "bg-[#F2F5F2] text-[#718579]"
                      }`}
                    >
                      {index + 1}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#173C2B]">
                        {product.productName}
                      </p>

                      <p className="mt-1 text-xs text-[#82958A]">
                        {product.quantitySold.toLocaleString("tr-TR")} adet satıldı
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-[#176B45]">
                      ₺{product.revenue.toLocaleString("tr-TR")}
                    </p>

                    <p className="mt-1 text-xs text-[#82958A]">
                      Satış geliri
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="relative flex min-h-82.5 flex-col items-center justify-center overflow-hidden px-6 py-10 text-center">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#EAF4ED] blur-3xl" />

          <div className="relative flex h-16 w-16 items-center justify-center border border-[#DCE9DF] bg-[#EAF4ED] text-[#176B45]">
            <Package size={27} />
          </div>

          <span className="relative mt-5 bg-[#FFF3E5] px-3 py-1.5 text-xs font-bold tracking-wider text-[#C77A25]">
            PRO FEATURE
          </span>

          <h2 className="relative mt-4 text-lg font-bold text-[#173C2B]">
            En Çok Satan Ürünler
          </h2>

          <p className="relative mt-2 max-w-xs text-sm leading-6 text-[#718579]">
            Ürün satış performansınızı analiz edin, en çok satan ürünlerinizi
            keşfedin ve mağazanızın büyümesini takip edin.
          </p>

          <a
            href="/seller-plans"
            className="relative mt-6 inline-flex items-center gap-2 bg-[#176B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123D2B]"
          >
            PRO Planını Keşfet
            <span aria-hidden="true">→</span>
          </a>
        </div>
      )}
    </div>

  </div>
);
}