import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, Boxes, BrainCircuit,
  ChartNoAxesCombined, Clock3, Package, RefreshCw, ShoppingBag,
  ShoppingCart, Store, Wallet
} from "lucide-react";
import {
  Area, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { Select } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatMoney, formatMoneyCompact, formatCount, formatShortId, formatDate } from "../../shared/lib/format";
import { getOrderStatusView, statusToneClass } from "../../shared/lib/status";
import { getSellerDashboard, type SellerDashboardResponse } from "../../api/seller-dashboard.api";
import { getMyBusinesses, getSellerPlanFeatures, type Business, type SellerPlanFeatures } from "../../api/businesses.api";

export default function DashboardPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [dashboard, setDashboard] = useState<SellerDashboardResponse | null>(null);
  const [features, setFeatures] = useState<SellerPlanFeatures | null>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [paymentResult, setPaymentResult] = useState<"success" | "failed" | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    if (status === "success" || status === "failed") {
      setPaymentResult(status);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getMyBusinesses().then(items => {
      if (!active) return;
      const available = items.filter(item => item.status?.toLowerCase() === "active");
      setBusinesses(available);
      setBusinessId(current => current || available[0]?.id || "");
    }).catch(() => {
      if (active) setError("Mağaza bilgileri yüklenemedi.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!businessId) { setDashboard(null); setFeatures(null); return; }
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([getSellerDashboard(days, businessId), getSellerPlanFeatures(businessId)])
      .then(([data, planFeatures]) => {
        if (!active) return;
        setDashboard(data);
        setFeatures(planFeatures);
      })
      .catch(() => { if (active) { setDashboard(null); setError("Mağaza verileri yüklenemedi. API bağlantınızı kontrol edip yeniden deneyin."); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [businessId, days, refresh]);

  const chartData = useMemo(() => dashboard?.revenueTrend.map(item => ({
    ...item,
    label: new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "short" }).format(new Date(item.date))
  })) ?? [], [dashboard]);

  if (loading && !dashboard) {
    return <LoadingState label="Pazora mağaza verileri hazırlanıyor…" className="min-h-[60vh]" />;
  }

  if (!businesses.length) {
    return (
      <Card scale="panel" className="mx-auto max-w-xl">
        <EmptyState
          icon={<Store size={24} aria-hidden="true" />}
          title="Mağazanız hazır olduğunda buradayız"
          description="Pazora satıcı çalışma alanını kullanmaya başlamak için mağazanızı oluşturun veya başvurunuzun onaylanmasını bekleyin."
          action={<Link to="/businesses"><Button>Mağazalarıma git</Button></Link>}
        />
      </Card>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-7">
      {paymentResult && (
        <Banner tone={paymentResult === "success" ? "ok" : "danger"} action={
          <Link to="/seller-billing" className="text-[13px] font-bold underline">Ödeme geçmişi</Link>
        }>
          {paymentResult === "success"
            ? "PRO ödemeniz başarıyla tamamlandı. Abonelik durumunuz güncelleniyor."
            : "Ödeme tamamlanamadı. Abonelik durumunuzu kontrol edebilirsiniz."}
        </Banner>
      )}

      <PageHeader
        eyebrow="Pazora Seller Center"
        title="Mağaza genel bakışı"
        description="Bugünkü operasyonunuzu, satışlarınızı ve mağaza sağlığınızı tek ekrandan yönetin."
        actions={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label="Mağaza seçin"
              value={businessId}
              onChange={e => setBusinessId(e.target.value)}
              className="sm:min-w-52"
              options={businesses.map(b => ({ value: b.id, label: b.name }))}
            />
            <Select
              aria-label="Rapor dönemi"
              value={days}
              onChange={e => setDays(Number(e.target.value))}
              options={[
                { value: 7, label: "Son 7 gün" },
                { value: 30, label: "Son 30 gün" },
                ...(features?.dashboard.extendedPeriod ? [{ value: 90, label: "Son 90 gün" }] : []),
              ]}
            />
            <Button variant="secondary" icon={<RefreshCw size={15} />} onClick={() => setRefresh(v => v + 1)}>
              Yenile
            </Button>
          </div>
        }
      />

      {error && <Banner tone="danger">{error}</Banner>}
      {!dashboard && !loading && (
        <Card><EmptyState title="Gösterilecek mağaza verisi bulunamadı." /></Card>
      )}
      {dashboard && <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Toplam gelir" value={formatMoneyCompact(dashboard.totalRevenue)} hint={`Bugün ${formatMoney(dashboard.revenueToday)}`} icon={Wallet} />
          <StatCard label="Toplam sipariş" value={formatCount(dashboard.totalOrders)} hint={`Bugün ${formatCount(dashboard.ordersToday)} yeni sipariş`} icon={ShoppingCart} tone="info" />
          <StatCard label="Aktif ürünler" value={formatCount(dashboard.activeProducts)} hint={`${formatCount(dashboard.totalProducts)} ürün kataloğunuzda`} icon={Package} tone="sand" />
          <StatCard label="Stok uyarısı" value={formatCount(dashboard.lowStockProducts + dashboard.outOfStockProducts)} hint={`${formatCount(dashboard.outOfStockProducts)} stokta yok · ${formatCount(dashboard.lowStockProducts)} kritik`} icon={AlertTriangle} tone="warn" />
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.55fr_0.75fr]">
          <Card title="Gelir hareketi" description="Seçilen dönemde günlük satış geliri">
            <div className="h-72 p-4">
              {chartData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{top:10,right:12,left:0,bottom:0}}>
                    <defs>
                      <linearGradient id="pazoraRevenueFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0E5F4F" stopOpacity={0.18}/>
                        <stop offset="95%" stopColor="#0E5F4F" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#E6ECE8" vertical={false}/>
                    <XAxis dataKey="label" tick={{fontSize:11,fill:"#5c6b63"}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:11,fill:"#5c6b63"}} axisLine={false} tickLine={false} width={54} tickFormatter={(value) => formatMoneyCompact(Number(value))}/>
                    <Tooltip formatter={(value) => formatMoney(Number(value))} contentStyle={{border:"1px solid #DCE5E0",borderRadius:12,boxShadow:"0 12px 30px rgba(22,36,30,.12)",fontSize:12}}/>
                    <Area type="monotone" dataKey="revenue" stroke="none" fill="url(#pazoraRevenueFill)" activeDot={false}/>
                    <Line type="monotone" dataKey="revenue" stroke="#0E5F4F" strokeWidth={2.5} dot={false} activeDot={{r:5,fill:"#C9A227",stroke:"#fff",strokeWidth:2}}/>
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-ink-muted">
                  Henüz grafik için yeterli satış verisi yok.
                </div>
              )}
            </div>
          </Card>

          <Card title="Bugünün durumu" className="border-pine-200 bg-pine-50/40">
            <div className="flex flex-col gap-4 p-5">
              <div className="flex items-center gap-2 text-pine-700">
                <Activity size={17} aria-hidden="true" />
                <span className="text-[11px] font-bold tracking-[0.14em]">OPERASYON</span>
              </div>
              {[
                {label:"Ödeme bekliyor",value:dashboard.pendingPaymentOrders},
                {label:"Hazırlanıyor",value:dashboard.processingOrders},
                {label:"Kargoda",value:dashboard.shippedOrders},
                {label:"Teslim edildi",value:dashboard.deliveredOrders},
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between border-b border-pine-200/70 pb-3 last:border-0 last:pb-0">
                  <span className="text-sm text-ink-soft">{item.label}</span>
                  <span className="text-[17px] font-bold text-ink">{formatCount(item.value)}</span>
                </div>
              ))}
              <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-pine-700 hover:text-pine-800">
                Siparişleri yönet <ArrowRight size={15} />
              </Link>
            </div>
          </Card>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold tracking-tight text-ink">Hızlı işlemler</h2>
            <p className="mt-1 text-xs text-ink-muted">Günlük işlerinize doğrudan geçin.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {to:"/products",icon:Package,title:"Ürün ekle",desc:"Kataloğunuzu güncelleyin"},
              {to:"/orders",icon:ShoppingBag,title:"Siparişleri yönet",desc:"Yeni siparişleri inceleyin"},
              {to:"/inventory",icon:Boxes,title:"Stokları kontrol et",desc:"Kritik stokları yönetin"},
              {to:"/reports",icon:ChartNoAxesCombined,title:"Raporları görüntüle",desc:"Satış performansını inceleyin"},
            ].map(item => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="group flex items-center gap-3 rounded-2xl border border-line bg-paper p-4 shadow-soft transition-all duration-150 hover:border-pine-300 hover:shadow-raised">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                    <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-ink-muted">{item.desc}</span>
                  </span>
                  <ArrowUpRight size={16} className="text-ink-faint transition-colors group-hover:text-pine-600" />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <Card title="Son siparişler" description="En son oluşturulan siparişler" actions={
            <Link to="/orders" className="text-xs font-bold text-pine-700 hover:text-pine-800">Tümünü gör →</Link>
          }>
            {dashboard.recentOrders.length ? (
              <div className="divide-y divide-line">
                {dashboard.recentOrders.slice(0,6).map(order => {
                  const statusView = getOrderStatusView(order.status);
                  return (
                    <div key={order.orderId} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-soft">{formatShortId(order.orderId)}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                          <Clock3 size={12} aria-hidden="true" />{formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-ink">{formatMoney(order.totalAmount)}</p>
                        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusToneClass(statusView.tone)}`}>
                          {statusView.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState title="Henüz sipariş bulunmuyor." className="py-8" />
            )}
          </Card>

          <Card title="En çok satan ürünler" description="Ürün bazında satış performansı" actions={
            features?.dashboard.topProducts ? <span className="rounded-full bg-pine-50 px-2.5 py-1 text-[10px] font-bold text-pine-700">PRO</span> : undefined
          }>
            {features?.dashboard.topProducts ? (
              dashboard.topProducts.length ? (
                <div className="divide-y divide-line">
                  {dashboard.topProducts.slice(0,6).map((item, index) => (
                    <div key={item.productId} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-xs font-bold text-pine-700">
                          {index + 1}
                        </span>
                        <span className="truncate text-sm font-medium text-ink-soft">{item.productName}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-ink">{formatCount(item.quantitySold)} adet</p>
                        <p className="text-xs text-ink-muted">{formatMoney(item.revenue)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="Henüz ürün satış verisi yok." className="py-8" />
              )
            ) : (
              <EmptyState
                icon={<BrainCircuit size={24} aria-hidden="true" />}
                title="Detaylı ürün analizi PRO ile açık"
                className="py-8"
                action={<Link to="/seller-plans" className="text-xs font-bold text-pine-700 hover:text-pine-800">PRO planını incele →</Link>}
              />
            )}
          </Card>
        </section>

        <div className="flex flex-col gap-3 rounded-[20px] border border-pine-200 bg-gradient-to-r from-paper to-pine-50/70 p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
              <BrainCircuit size={19} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Pazora AI işletme içgörüleri</p>
              <p className="mt-0.5 text-xs text-ink-muted">Satış ve stok verilerinizden akıllı öneriler alın.</p>
            </div>
          </div>
          <Link to="/seller-ai" className="inline-flex shrink-0">
            <Button icon={<ArrowRight size={15} />} iconRight={undefined}>AI analizini aç</Button>
          </Link>
        </div>
      </>}
    </div>
  );
}
