import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, Boxes, BrainCircuit, CalendarDays, ChartNoAxesCombined,
  CheckCircle2, Clock3, Package, RefreshCw, ShoppingBag,
  ShoppingCart, Store, Wallet
} from "lucide-react";
import {
  Area, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { getSellerDashboard, type SellerDashboardResponse } from "../../api/seller-dashboard.api";
import { getMyBusinesses, getSellerPlanFeatures, type Business, type SellerPlanFeatures } from "../../api/businesses.api";

const money = (value: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(value || 0);
const count = (value: number) => new Intl.NumberFormat("tr-TR").format(value || 0);
const statusLabel = (value: string) => {
  const key = value.toLowerCase();
  if (key.includes("pending")) return "Bekliyor";
  if (key.includes("process")) return "Hazırlanıyor";
  if (key.includes("ship")) return "Kargoda";
  if (key.includes("deliver") || key.includes("complete")) return "Tamamlandı";
  if (key.includes("cancel")) return "İptal";
  if (key.includes("paid")) return "Ödendi";
  return value;
};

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

  if (loading && !dashboard) return <div className="flex min-h-[60vh] items-center justify-center"><div className="flex items-center gap-3 text-sm text-[#718096]"><RefreshCw size={18} className="animate-spin"/> Pazora mağaza verileri hazırlanıyor…</div></div>;

  if (!businesses.length) return <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-sm p-10 text-center"><Store size={34} className="text-[#7F9A88]"/><h1 className="mt-4 text-2xl font-semibold text-[#17212B]">Mağazanız hazır olduğunda buradayız</h1><p className="mt-2 text-sm leading-6 text-[#718096]">Pazora satıcı çalışma alanını kullanmaya başlamak için mağazanızı oluşturun veya başvurunuzun onaylanmasını bekleyin.</p><Link to="/businesses" className="mt-6 bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white">Mağazalarıma git</Link></div>;

  return (
    <div className="pazora-dashboard mx-auto max-w-[1600px] space-y-7 lg:space-y-8">
      {paymentResult && <div role="status" className={`flex items-center gap-3 border p-4 text-sm ${paymentResult === "success" ? "border-[#B9DCD5] bg-[#E6F4F1] text-[#276A43]" : "border-red-200 bg-red-50 text-red-700"}`}><CheckCircle2 size={19}/>{paymentResult === "success" ? "PRO ödemeniz başarıyla tamamlandı. Abonelik durumunuz güncelleniyor." : "Ödeme tamamlanamadı. Abonelik durumunuzu kontrol edebilirsiniz."}<Link to="/seller-billing" className="ml-auto font-semibold underline">Ödeme geçmişi</Link></div>}

      <header className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="text-[11px] font-extrabold tracking-[0.2em] text-emerald-800">PAZORA SELLER CENTER</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[2.1rem]">Mağaza genel bakışı</h1><p className="mt-2 text-sm leading-6 text-slate-500">Bugünkü operasyonunuzu, satışlarınızı ve mağaza sağlığınızı tek ekrandan yönetin.</p></div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative"><Store size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#718096]"/><select aria-label="Mağaza seçin" value={businessId} onChange={e => setBusinessId(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm text-slate-700 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 sm:min-w-52">{businesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
          <label className="relative"><CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#718096]"/><select aria-label="Rapor dönemi" value={days} onChange={e => setDays(Number(e.target.value))} className="rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm text-slate-700 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"><option value={7}>Son 7 gün</option><option value={30}>Son 30 gün</option>{features?.dashboard.extendedPeriod && <option value={90}>Son 90 gün</option>}</select></label>
          <button type="button" onClick={() => setRefresh(v => v + 1)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"><RefreshCw size={15}/> Yenile</button>
        </div>
      </header>

      {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
      {!dashboard && !loading && <div className="pazora-card p-10 text-center text-sm text-[#718096]">Gösterilecek mağaza verisi bulunamadı.</div>}
      {dashboard && <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"><div className="flex items-center justify-between text-[#718096]"><span className="text-sm">Toplam gelir</span><Wallet size={19}/></div><p className="mt-4 text-2xl font-extrabold tracking-tight tabular-nums text-slate-950">{money(dashboard.totalRevenue)}</p><p className="mt-1 text-xs text-[#718096]">Bugün {money(dashboard.revenueToday)}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"><div className="flex items-center justify-between text-[#718096]"><span className="text-sm">Toplam sipariş</span><ShoppingCart size={19}/></div><p className="mt-4 text-2xl font-extrabold tracking-tight tabular-nums text-slate-950">{count(dashboard.totalOrders)}</p><p className="mt-1 text-xs text-[#718096]">Bugün {count(dashboard.ordersToday)} yeni sipariş</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"><div className="flex items-center justify-between text-[#718096]"><span className="text-sm">Aktif ürünler</span><Package size={19}/></div><p className="mt-4 text-2xl font-extrabold tracking-tight tabular-nums text-slate-950">{count(dashboard.activeProducts)}</p><p className="mt-1 text-xs text-[#718096]">{count(dashboard.totalProducts)} ürün kataloğunuzda</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"><div className="flex items-center justify-between text-[#718096]"><span className="text-sm">Stok uyarısı</span><AlertTriangle size={19}/></div><p className="mt-4 text-2xl font-extrabold tracking-tight tabular-nums text-slate-950">{count(dashboard.lowStockProducts + dashboard.outOfStockProducts)}</p><p className="mt-1 text-xs text-[#718096]">{count(dashboard.outOfStockProducts)} stokta yok · {count(dashboard.lowStockProducts)} kritik</p></div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.55fr_0.75fr]">
          <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-2 border-b border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold text-[#17212B]">Gelir hareketi</h2><p className="mt-1 text-xs text-[#718096]">Seçilen dönemde günlük satış geliri</p></div><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]"><span className="h-2 w-2 rounded-full bg-[#0F766E]"/> Satış geliri</span></div>
            <div className="h-72 p-4">{chartData.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{top:10,right:12,left:0,bottom:0}}><defs><linearGradient id="pazoraRevenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0F766E" stopOpacity={0.24}/><stop offset="95%" stopColor="#0F766E" stopOpacity={0.01}/></linearGradient></defs><CartesianGrid stroke="#E9EEF3" vertical={false}/><XAxis dataKey="label" tick={{fontSize:11,fill:"#718096"}} axisLine={false} tickLine={false}/><YAxis tick={{fontSize:11,fill:"#718096"}} axisLine={false} tickLine={false} width={54}/><Tooltip formatter={(value) => money(Number(value))} contentStyle={{border:"1px solid #E4E9EF",borderRadius:12,boxShadow:"0 12px 30px rgba(17,28,44,.12)",fontSize:12}}/><Area type="monotone" dataKey="revenue" stroke="none" fill="url(#pazoraRevenueFill)" activeDot={false}/><Line type="monotone" dataKey="revenue" stroke="#0F766E" strokeWidth={3} dot={false} activeDot={{r:5,fill:"#D6A34A",stroke:"#fff",strokeWidth:2}}/></LineChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-sm text-[#718096]">Henüz grafik için yeterli satış verisi yok.</div>}</div>
          </article>
          <article className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-5 shadow-sm"><div className="flex items-center gap-2 text-[#0F766E]"><Activity size={18}/><span className="text-xs font-bold tracking-widest">OPERASYON</span></div><h2 className="mt-3 text-lg font-semibold text-[#17212B]">Bugünün durumu</h2><div className="mt-5 space-y-4">{[{label:"Ödeme bekliyor",value:dashboard.pendingPaymentOrders},{label:"Hazırlanıyor",value:dashboard.processingOrders},{label:"Kargoda",value:dashboard.shippedOrders},{label:"Teslim edildi",value:dashboard.deliveredOrders}].map(item=><div key={item.label} className="flex items-center justify-between border-b border-[#DFEAE1] pb-3"><span className="text-sm text-[#526274]">{item.label}</span><span className="text-lg font-semibold text-[#17212B]">{count(item.value)}</span></div>)}</div><Link to="/orders" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0F766E]">Siparişleri yönet <ArrowRight size={15}/></Link></article>
        </section>

        <section><div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-semibold text-[#17212B]">Hızlı işlemler</h2><p className="mt-1 text-xs text-[#718096]">Günlük işlerinize doğrudan geçin.</p></div></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[{to:"/products",icon:Package,title:"Ürün ekle",desc:"Kataloğunuzu güncelleyin"},{to:"/orders",icon:ShoppingBag,title:"Siparişleri yönet",desc:"Yeni siparişleri inceleyin"},{to:"/inventory",icon:Boxes,title:"Stokları kontrol et",desc:"Kritik stokları yönetin"},{to:"/reports",icon:ChartNoAxesCombined,title:"Raporları görüntüle",desc:"Satış performansını inceleyin"}].map(item=>{const Icon=item.icon;return <Link key={item.to} to={item.to} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-800 ring-1 ring-emerald-100"><Icon size={19}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-[#17212B]">{item.title}</span><span className="mt-1 block text-xs text-[#718096]">{item.desc}</span></span><ArrowUpRight size={16} className="text-[#98A5B5] transition group-hover:text-[#0F766E]"/></Link>;})}
        </div></section>

        <section className="grid gap-5 xl:grid-cols-2">
          <article className="rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 p-5"><div><h2 className="font-semibold text-[#17212B]">Son siparişler</h2><p className="mt-1 text-xs text-[#718096]">En son oluşturulan siparişler</p></div><Link to="/orders" className="text-xs font-semibold text-[#0F766E]">Tümünü gör →</Link></div>{dashboard.recentOrders.length ? <div className="divide-y divide-[#EEF1F5]">{dashboard.recentOrders.slice(0,6).map(order=><div key={order.orderId} className="flex items-center justify-between gap-4 px-5 py-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#526274]">#{order.orderId.slice(0,8).toUpperCase()}</p><p className="mt-1 flex items-center gap-1 text-xs text-[#718096]"><Clock3 size={12}/>{new Date(order.createdAt).toLocaleDateString("tr-TR")}</p></div><div className="text-right"><p className="text-sm font-semibold text-[#17212B]">{money(order.totalAmount)}</p><p className="mt-1 text-xs text-[#718096]">{statusLabel(order.status)}</p></div></div>)}</div> : <p className="p-8 text-center text-sm text-[#718096]">Henüz sipariş bulunmuyor.</p>}</article>

          <article className="rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 p-5"><div><h2 className="font-semibold text-[#17212B]">En çok satan ürünler</h2><p className="mt-1 text-xs text-[#718096]">Ürün bazında satış performansı</p></div>{features?.dashboard.topProducts && <span className="bg-[#E6F4F1] px-2.5 py-1 text-[10px] font-bold text-[#115E59]">PRO</span>}</div>{features?.dashboard.topProducts ? dashboard.topProducts.length ? <div className="divide-y divide-[#EEF1F5]">{dashboard.topProducts.slice(0,6).map((item,index)=><div key={item.productId} className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-800 ring-1 ring-emerald-100">{index+1}</span><span className="truncate text-sm font-medium text-[#526274]">{item.productName}</span></div><div className="text-right"><p className="text-sm font-semibold text-[#17212B]">{count(item.quantitySold)} adet</p><p className="text-xs text-[#718096]">{money(item.revenue)}</p></div></div>)}</div> : <p className="p-8 text-center text-sm text-[#718096]">Henüz ürün satış verisi yok.</p> : <div className="flex flex-col items-center p-8 text-center"><BrainCircuit size={27} className="text-[#98A5B5]"/><p className="mt-3 text-sm font-semibold text-[#17212B]">Detaylı ürün analizi PRO ile açık</p><Link to="/seller-plans" className="mt-3 text-xs font-semibold text-[#0F766E]">PRO planını incele →</Link></div>}</article>
        </section>
        <div className="flex flex-col gap-3 rounded-3xl border border-emerald-100 bg-gradient-to-r from-white to-emerald-50/60 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-800 ring-1 ring-emerald-100"><BrainCircuit size={19}/></span><div><p className="text-sm font-semibold text-[#17212B]">Pazora AI işletme içgörüleri</p><p className="mt-1 text-xs text-[#718096]">Satış ve stok verilerinizden akıllı öneriler alın.</p></div></div><Link to="/seller-ai" className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-emerald-900 hover:to-teal-800">AI analizini aç <ArrowRight size={15}/></Link></div>
      </>}
    </div>
  );
}
