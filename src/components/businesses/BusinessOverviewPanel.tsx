import {
  Activity,
  CalendarDays,
  Package,
  ShoppingCart,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SellerDashboardResponse } from "../../api/seller-dashboard.api";

type BusinessOverview = {
  name: string;
  typeName: string;
  status: string;
  createdAt: string;
  supportsSubscriptions: boolean;
};

type Props = {
  business: BusinessOverview;
  dashboard: SellerDashboardResponse | null;
  membersCount: number;
  subscriptionSupportLoading: boolean;
  onToggleSubscriptionSupport: () => void;
  onOpenOrders: () => void;
};

const money = (value: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));

const statusLabel = (status: string) => {
  switch (status.toLowerCase()) {
    case "active": return "Aktif";
    case "pending": return "Beklemede";
    case "suspended": return "Askıya Alındı";
    case "closed": return "Kapalı";
    default: return status || "—";
  }
};

const orderStatus = (status: string) => {
  switch (status.toLowerCase()) {
    case "paid": return { label: "Ödendi", style: "bg-blue-50 text-blue-700" };
    case "pendingpayment": return { label: "Ödeme bekliyor", style: "bg-amber-50 text-amber-800" };
    case "processing": return { label: "Hazırlanıyor", style: "bg-violet-50 text-violet-700" };
    case "shipped": return { label: "Kargoda", style: "bg-indigo-50 text-indigo-700" };
    case "delivered": return { label: "Teslim edildi", style: "bg-[#E6F4F1] text-[#115E59]" };
    case "cancelled": return { label: "İptal edildi", style: "bg-red-50 text-red-700" };
    default: return { label: status, style: "bg-gray-100 text-gray-700" };
  }
};

const metricCards = [
  { key: "revenue", label: "Toplam gelir", icon: Wallet },
  { key: "orders", label: "Toplam sipariş", icon: ShoppingCart },
  { key: "products", label: "Toplam ürün", icon: Package },
  { key: "pending", label: "Ödeme bekliyor", icon: Activity },
] as const;

export default function BusinessOverviewPanel({
  business,
  dashboard,
  membersCount,
  subscriptionSupportLoading,
  onToggleSubscriptionSupport,
  onOpenOrders,
}: Props) {
  const values = {
    revenue: money(dashboard?.totalRevenue ?? 0),
    orders: (dashboard?.totalOrders ?? 0).toLocaleString("tr-TR"),
    products: (dashboard?.totalProducts ?? 0).toLocaleString("tr-TR"),
    pending: (dashboard?.pendingPaymentOrders ?? 0).toLocaleString("tr-TR"),
  };

  const statusCounts = [
    { label: "Ödeme bekliyor", value: dashboard?.pendingPaymentOrders ?? 0, color: "bg-amber-500" },
    { label: "Ödendi", value: dashboard?.paidOrders ?? 0, color: "bg-blue-500" },
    { label: "Hazırlanıyor", value: dashboard?.processingOrders ?? 0, color: "bg-violet-500" },
    { label: "Kargoda", value: dashboard?.shippedOrders ?? 0, color: "bg-indigo-500" },
    { label: "Teslim edildi", value: dashboard?.deliveredOrders ?? 0, color: "bg-[#0F766E]" },
    { label: "İptal edildi", value: dashboard?.cancelledOrders ?? 0, color: "bg-red-500" },
  ];
  const totalOrders = Math.max(dashboard?.totalOrders ?? 0, 1);

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="overflow-hidden rounded-2xl border border-[#E4E9EF] bg-white shadow-sm">
        <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0F766E]">
              <Store size={23} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0F766E]">OPERASYON MERKEZİ</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#17212B] sm:text-2xl">Mağaza performansı</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#718096]">Satış, sipariş ve operasyon göstergelerinizi tek ekranda izleyin.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold ${business.status.toLowerCase() === "active" ? "border-[#B9DCD5] bg-[#E6F4F1] text-[#115E59]" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
              <span className={`h-2 w-2 rounded-full ${business.status.toLowerCase() === "active" ? "bg-[#0F766E]" : "bg-amber-500"}`} />
              {statusLabel(business.status)}
            </span>
            <button
              type="button"
              onClick={onToggleSubscriptionSupport}
              disabled={subscriptionSupportLoading}
              aria-pressed={business.supportsSubscriptions}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${business.supportsSubscriptions ? "border-[#B9DCD5] bg-[#E6F4F1] text-[#115E59]" : "border-[#E4E9EF] bg-white text-gray-700 hover:bg-gray-50"}`}
            >
              <span className={`h-2 w-2 rounded-full ${business.supportsSubscriptions ? "bg-[#0F766E]" : "bg-gray-400"}`} />
              {subscriptionSupportLoading ? "Güncelleniyor..." : business.supportsSubscriptions ? "Abonelikler aktif" : "Abonelikleri etkinleştir"}
            </button>
            <button type="button" onClick={onOpenOrders} className="rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]">
              Siparişleri gör
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 border-t border-[#EEF1F5] bg-[#F8FAFC] sm:grid-cols-3">
          <div className="px-5 py-3.5 sm:px-7"><p className="text-xs font-medium text-gray-500">Mağaza türü</p><p className="mt-1 text-sm font-semibold text-gray-800">{business.typeName || "—"}</p></div>
          <div className="border-t border-[#EEF1F5] px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-7"><p className="text-xs font-medium text-gray-500">Oluşturulma tarihi</p><p className="mt-1 text-sm font-semibold text-gray-800">{business.createdAt ? new Date(business.createdAt).toLocaleDateString("tr-TR") : "—"}</p></div>
          <div className="border-t border-[#EEF1F5] px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-7"><p className="text-xs font-medium text-gray-500">Mağaza üyeleri</p><p className="mt-1 text-sm font-semibold text-gray-800">{membersCount} kullanıcı</p></div>
        </div>
      </section>

      <section>
        <div className="mb-3"><h3 className="text-base font-bold text-[#17212B]">Performans özeti</h3><p className="mt-1 text-sm text-[#718096]">Son 30 günlük mağaza verileri</p></div>
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {metricCards.map(({ key, label, icon: Icon }) => (
            <article key={key} className="rounded-2xl border border-[#E4E9EF] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-[#718096]">{label}</p><p className="mt-2 text-2xl font-bold tracking-tight text-[#17212B]">{values[key]}</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0F766E]"><Icon size={19} /></span></div>
              {key === "revenue" && <p className="mt-4 border-t border-[#EEF1F5] pt-3 text-xs text-[#718096]">Bugün <strong className="text-[#17212B]">{money(dashboard?.revenueToday ?? 0)}</strong></p>}
              {key === "orders" && <p className="mt-4 border-t border-[#EEF1F5] pt-3 text-xs text-[#718096]">Bugün <strong className="text-[#17212B]">{dashboard?.ordersToday ?? 0} sipariş</strong></p>}
              {key === "products" && <p className="mt-4 border-t border-[#EEF1F5] pt-3 text-xs text-[#718096]">Aktif <strong className="text-[#17212B]">{dashboard?.activeProducts ?? 0} ürün</strong></p>}
              {key === "pending" && <p className="mt-4 border-t border-[#EEF1F5] pt-3 text-xs text-[#718096]">Kontrol edilmesi gereken siparişler</p>}
            </article>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <section className="rounded-2xl border border-[#E4E9EF] bg-white p-5 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-3"><div><h3 className="text-base font-bold text-[#17212B]">Gelir trendi</h3><p className="mt-1 text-sm text-[#718096]">Son 30 günlük gelir hareketleri</p></div><span className="rounded-xl bg-[#E6F4F1] px-3.5 py-2 text-sm font-bold text-[#115E59]">{money(dashboard?.totalRevenue ?? 0)}</span></div>
          <div className="mt-5 h-64 sm:h-72">
            {dashboard?.revenueTrend?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboard.revenueTrend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#E9EEF3" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#718096" }} tickFormatter={(value) => new Date(String(value)).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" })} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#718096" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E9EF", boxShadow: "0 8px 24px rgba(15,23,42,0.08)" }} labelFormatter={(value) => new Date(String(value)).toLocaleDateString("tr-TR")} formatter={(value) => money(Number(value))} />
                  <Line type="monotone" dataKey="revenue" name="Gelir" stroke="#0F766E" strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-sm text-[#718096]">Henüz gelir verisi bulunmuyor.</div>}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E4E9EF] bg-white p-5 sm:p-6">
          <div><h3 className="text-base font-bold text-[#17212B]">Sipariş durumu</h3><p className="mt-1 text-sm text-[#718096]">Siparişlerin güncel dağılımı</p></div>
          <div className="mt-5 space-y-4">
            {statusCounts.map((item) => {
              const percentage = Math.min(100, (item.value / totalOrders) * 100);
              return <div key={item.label}><div className="mb-2 flex items-center justify-between gap-3"><span className="text-sm text-gray-600">{item.label}</span><span className="rounded-lg bg-[#F4F6F8] px-2 py-1 text-xs font-bold text-[#17212B]">{item.value}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-gray-100"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${percentage}%` }} /></div></div>;
            })}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-[#E4E9EF] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3"><div><h3 className="text-base font-bold text-[#17212B]">Mağaza bilgileri</h3><p className="mt-1 text-sm text-[#718096]">Mağazanızın temel bilgileri</p></div><Store className="h-5 w-5 text-gray-400" /></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {([["Mağaza adı", business.name], ["Mağaza türü", business.typeName], ["Durum", statusLabel(business.status)], ["Oluşturulma tarihi", business.createdAt ? new Date(business.createdAt).toLocaleDateString("tr-TR") : "—"]] as const).map(([label, value]) => <div key={label} className="rounded-xl border border-[#EEF1F5] bg-[#F8FAFC] p-4"><p className="text-xs font-medium text-[#718096]">{label}</p><p className="mt-2 wrap-break-word text-sm font-semibold text-[#17212B]">{value || "—"}</p></div>)}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E4E9EF] bg-white">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><h3 className="text-base font-bold text-[#17212B]">Son siparişler</h3><p className="mt-1 text-sm text-[#718096]">Mağazanızdaki en son siparişler</p></div><button type="button" onClick={onOpenOrders} className="inline-flex items-center justify-center rounded-xl border border-[#E4E9EF] px-3.5 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#B9DCD5] hover:bg-[#E6F4F1] hover:text-[#115E59]">Tüm siparişler</button></div>
        {dashboard?.recentOrders?.length ? <div className="overflow-x-auto"><table className="w-full min-w-155 text-sm"><thead className="bg-[#F8FAFC] text-left"><tr><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Sipariş</th><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Tutar</th><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Durum</th><th className="px-5 py-3 text-xs font-semibold text-gray-500 sm:px-6">Tarih</th></tr></thead><tbody className="divide-y divide-[#EEF1F5]">{dashboard.recentOrders.map((order) => { const status = orderStatus(order.status); return <tr key={order.orderId} className="transition hover:bg-[#F8FAFC]"><td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900 sm:px-6">#{order.orderId.slice(0, 8)}</td><td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900 sm:px-6">{money(order.totalAmount)}</td><td className="whitespace-nowrap px-5 py-4 sm:px-6"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${status.style}`}>{status.label}</span></td><td className="whitespace-nowrap px-5 py-4 text-gray-500 sm:px-6">{new Date(order.createdAt).toLocaleDateString("tr-TR")}</td></tr>; })}</tbody></table></div> : <div className="px-5 pb-6 sm:px-6"><div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[#E4E9EF] bg-[#F8FAFC] px-4 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-400 shadow-sm"><CalendarDays size={20} /></span><p className="mt-3 text-sm font-semibold text-gray-800">Henüz sipariş bulunmuyor</p><p className="mt-1 text-sm text-gray-500">Yeni siparişler burada görüntülenecek.</p></div></div>}
      </section>
    </div>
  );
}
