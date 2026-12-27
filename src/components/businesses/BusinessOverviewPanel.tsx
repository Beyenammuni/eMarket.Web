import {
  Activity,
  CalendarDays,
  Package,
  ShoppingCart,
  Store,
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
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { EmptyState } from "../../shared/ui/States";
import { formatMoney, formatCount, formatDate } from "../../shared/lib/format";
import {
  getBusinessStatusView,
  getOrderStatusView,
  statusToneClass,
} from "../../shared/lib/status";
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

export default function BusinessOverviewPanel({
  business,
  dashboard,
  membersCount,
  subscriptionSupportLoading,
  onToggleSubscriptionSupport,
  onOpenOrders,
}: Props) {
  const values = {
    revenue: formatMoney(dashboard?.totalRevenue ?? 0),
    orders: formatCount(dashboard?.totalOrders ?? 0),
    products: formatCount(dashboard?.totalProducts ?? 0),
    pending: formatCount(dashboard?.pendingPaymentOrders ?? 0),
  };

  const statusView = getBusinessStatusView(business.status);

  const statusCounts = [
    { label: "Ödeme bekliyor", value: dashboard?.pendingPaymentOrders ?? 0, color: "bg-warn" },
    { label: "Ödendi", value: dashboard?.paidOrders ?? 0, color: "bg-info" },
    { label: "Hazırlanıyor", value: dashboard?.processingOrders ?? 0, color: "bg-pine-500" },
    { label: "Kargoda", value: dashboard?.shippedOrders ?? 0, color: "bg-pine-700" },
    { label: "Teslim edildi", value: dashboard?.deliveredOrders ?? 0, color: "bg-ok" },
    { label: "İptal edildi", value: dashboard?.cancelledOrders ?? 0, color: "bg-danger" },
  ];
  const totalOrders = Math.max(dashboard?.totalOrders ?? 0, 1);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <Card scale="panel" className="overflow-hidden p-0">
        <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-pine-50 text-pine-700">
              <Store size={23} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-pine-600">
                Operasyon merkezi
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Mağaza performansı
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
                Satış, sipariş ve operasyon göstergelerinizi tek ekranda izleyin.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold ${statusToneClass(statusView.tone)}`}>
              <span className="h-2 w-2 rounded-full bg-current" />
              {statusView.label}
            </span>
            <Button
              variant={business.supportsSubscriptions ? "secondary" : "primary"}
              onClick={onToggleSubscriptionSupport}
              disabled={subscriptionSupportLoading}
              aria-pressed={business.supportsSubscriptions}
            >
              {subscriptionSupportLoading
                ? "Güncelleniyor..."
                : business.supportsSubscriptions
                  ? "Abonelikler aktif"
                  : "Abonelikleri etkinleştir"}
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 border-t border-line bg-mist/70 sm:grid-cols-3">
          <div className="px-5 py-3.5 sm:px-7">
            <p className="text-xs text-ink-muted">Mağaza türü</p>
            <p className="mt-1 text-sm font-semibold text-ink">{business.typeName || "—"}</p>
          </div>
          <div className="border-t border-line px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-7">
            <p className="text-xs text-ink-muted">Oluşturulma tarihi</p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {business.createdAt ? formatDate(business.createdAt) : "—"}
            </p>
          </div>
          <div className="border-t border-line px-5 py-3.5 sm:border-l sm:border-t-0 sm:px-7">
            <p className="text-xs text-ink-muted">Mağaza üyeleri</p>
            <p className="mt-1 text-sm font-semibold text-ink">{membersCount} kullanıcı</p>
          </div>
        </div>
      </Card>

      <section>
        <div className="mb-3">
          <h3 className="text-base font-bold tracking-tight text-ink">Performans özeti</h3>
          <p className="mt-1 text-sm text-ink-muted">Son 30 günlük mağaza verileri</p>
        </div>
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Toplam gelir"
            value={values.revenue}
            hint={`Bugün ${formatMoney(dashboard?.revenueToday ?? 0)}`}
            icon={Wallet}
          />
          <StatCard
            label="Toplam sipariş"
            value={values.orders}
            hint={`Bugün ${dashboard?.ordersToday ?? 0} sipariş`}
            icon={ShoppingCart}
          />
          <StatCard
            label="Toplam ürün"
            value={values.products}
            hint={`Aktif ${dashboard?.activeProducts ?? 0} ürün`}
            icon={Package}
          />
          <StatCard
            label="Ödeme bekliyor"
            value={values.pending}
            hint="Kontrol edilmesi gereken siparişler"
            icon={Activity}
            tone="warn"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Gelir trendi"
          description="Son 30 günlük gelir hareketleri"
          actions={
            <span className="rounded-[10px] bg-pine-50 px-3.5 py-2 text-sm font-bold text-pine-700">
              {formatMoney(dashboard?.totalRevenue ?? 0)}
            </span>
          }
        >
          <div className="h-64 p-5 sm:h-72">
            {dashboard?.revenueTrend?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboard.revenueTrend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#E6ECE8" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#5c6b63" }}
                    tickFormatter={(value) => new Date(String(value)).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" })}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#5c6b63" }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid #DCE5E0", boxShadow: "0 8px 24px rgba(22,36,30,.08)" }}
                    labelFormatter={(value) => new Date(String(value)).toLocaleDateString("tr-TR")}
                    formatter={(value) => formatMoney(Number(value))}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Gelir"
                    stroke="#0E5F4F"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 0, fill: "#C9A227" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-ink-muted">
                Henüz gelir verisi bulunmuyor.
              </div>
            )}
          </div>
        </Card>

        <Card title="Sipariş durumu" description="Siparişlerin mevcut aşamalara göre dağılımı">
          <div className="flex flex-col gap-4 p-5 sm:p-6">
            {statusCounts.map((item) => (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="text-ink-soft">{item.label}</span>
                  <span className="font-semibold tabular-nums text-ink">{formatCount(item.value)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-mist-deep">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${Math.min((item.value / totalOrders) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="mt-2 border-t border-line pt-4">
              <p className="text-xs text-ink-muted">Toplam sipariş</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-ink">
                {formatCount(dashboard?.totalOrders ?? 0)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card
        className="p-0"
        title="Son siparişler"
        description="Mağazanızdaki en son siparişler"
        actions={
          <Button variant="secondary" size="sm" onClick={onOpenOrders}>
            Tüm siparişler
          </Button>
        }
      >
        {dashboard?.recentOrders?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-155 text-sm">
              <thead className="bg-mist text-left">
                <tr>
                  <th className="px-5 py-3 text-[11px] font-semibold text-ink-muted sm:px-6">Sipariş</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-ink-muted sm:px-6">Tutar</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-ink-muted sm:px-6">Durum</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-ink-muted sm:px-6">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {dashboard.recentOrders.map((order) => {
                  const status = getOrderStatusView(order.status);
                  return (
                    <tr key={order.orderId} className="transition-colors hover:bg-mist/60">
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink sm:px-6">
                        #{order.orderId.slice(0, 8)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink sm:px-6">
                        {formatMoney(order.totalAmount)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusToneClass(status.tone)}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-ink-muted sm:px-6">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<CalendarDays size={24} aria-hidden="true" />}
            title="Henüz sipariş bulunmuyor"
            description="Yeni siparişler burada görüntülenecek."
          />
        )}
      </Card>
    </div>
  );
}
