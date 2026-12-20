import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, CreditCard, FileText, RefreshCw, Search, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { getMyBusinesses, type Business } from "../../api/businesses.api";
import { getSellerPlanPaymentHistory, type SellerPlanPayment } from "../../api/seller-billing.api";

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: currency || "TRY" }).format(amount || 0);
const date = (value: string) =>
  new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
const paid = (status: string) => ["paid", "success", "succeeded", "completed"].includes(status.toLowerCase());
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char] ?? char));

export default function SellerBillingPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [payments, setPayments] = useState<SellerPlanPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let active = true;
    getMyBusinesses().then(items => {
      if (!active) return;
      const available = items.filter(item => item.status?.toLowerCase() === "active");
      setBusinesses(available);
      setBusinessId(available[0]?.id ?? "");
      setLoading(false);
    }).catch(() => {
      if (active) { setError("Mağaza bilgileri yüklenemedi."); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  const loadPayments = async (id: string, refresh = false) => {
    if (!id) { setPayments([]); return; }
    refresh ? setRefreshing(true) : setLoading(true);
    setError("");
    try {
      setPayments(await getSellerPlanPaymentHistory(id));
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(status === 403
        ? "Bu mağazanın ödeme geçmişini görüntüleme yetkiniz bulunmuyor."
        : "Ödeme geçmişi yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (businessId) void loadPayments(businessId);
    else setPayments([]);
  }, [businessId]);

  const filtered = useMemo(() => payments.filter(payment => {
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "paid" ? paid(payment.status) : !paid(payment.status));
    const query = search.trim().toLocaleLowerCase("tr-TR");
    const matchesSearch = !query ||
      payment.planName.toLocaleLowerCase("tr-TR").includes(query) ||
      payment.id.toLocaleLowerCase("tr-TR").includes(query);
    return matchesStatus && matchesSearch;
  }), [payments, search, statusFilter]);

  const paidPayments = payments.filter(payment => paid(payment.status));
  const totalPaid = paidPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const currency = paidPayments[0]?.currency || "TRY";

  const printPaymentReceipt = (payment: SellerPlanPayment) => {
    if (!paid(payment.status)) return;
    const businessName = businesses.find(item => item.id === businessId)?.name ?? "Pazora mağazası";
    const receiptWindow = window.open("", "_blank", "width=760,height=820");
    if (!receiptWindow) {
      setError("Makbuz penceresi açılamadı. Tarayıcınızın açılır pencere iznini kontrol edin.");
      return;
    }

    receiptWindow.opener = null;
    receiptWindow.document.write(`<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><title>Ödeme makbuzu</title>
<style>
body{font:14px Arial,sans-serif;color:#20382b;margin:40px;line-height:1.6}
main{max-width:680px;margin:auto;border:1px solid #dbe6de;padding:32px}
h1{font-size:24px;margin:0 0 8px}p{color:#64776a}.row{display:flex;justify-content:space-between;border-bottom:1px solid #e7eee9;padding:12px 0}
strong{color:#173c2b}.note{margin-top:28px;padding:12px;background:#f4f8f5;font-size:12px}
@media print{body{margin:0}main{border:0}}
</style></head><body><main>
<h1>PAZORA · ÖDEME MAKBUZU</h1><p>Bu belge, Pazora sistemindeki ödeme kaydının özetidir.</p>
<div class="row"><span>Mağaza</span><strong>${escapeHtml(businessName)}</strong></div>
<div class="row"><span>Plan</span><strong>${escapeHtml(payment.planName)}</strong></div>
<div class="row"><span>Ödenen tutar</span><strong>${escapeHtml(money(payment.amount, payment.currency))}</strong></div>
<div class="row"><span>İşlem durumu</span><strong>${escapeHtml(payment.status)}</strong></div>
<div class="row"><span>İşlem tarihi</span><strong>${escapeHtml(date(payment.createdAt))}</strong></div>
<div class="row"><span>Doğrulama tarihi</span><strong>${escapeHtml(payment.verifiedAt ? date(payment.verifiedAt) : "—")}</strong></div>
<div class="row"><span>Pazora işlem numarası</span><strong>${escapeHtml(payment.id)}</strong></div>
<div class="note">Önemli: Bu çıktı ödeme makbuzudur; resmi vergi faturası veya e-Fatura yerine geçmez.</div>
</main><script>window.onload=()=>window.print()</script></body></html>`);
    receiptWindow.document.close();
  };

  return (
    <div className="pazora-workspace mx-auto max-w-7xl space-y-7">
      <header className="flex flex-col gap-5 border-b border-[#E2EAE4] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#27805A]">PAZORA · FINANCE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#163B2A]">Ödeme geçmişi</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#718579]">PRO planı için yaptığınız ödemeleri, doğrulama durumlarını ve abonelik hareketlerini tek yerden takip edin.</p>
        </div>
        <Link to="/seller-plans" className="inline-flex items-center justify-center gap-2 border border-[#D8E5DC] bg-white px-4 py-3 text-sm font-semibold text-[#24583C] hover:bg-[#F3F8F4]">Planı yönet</Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="border border-[#E1EAE3] bg-white p-5">
          <div className="flex items-center justify-between text-[#6E8275]"><span className="text-sm">Toplam ödenen</span><CreditCard size={19}/></div>
          <p className="mt-4 text-2xl font-semibold text-[#173C2B]">{money(totalPaid, currency)}</p>
          <p className="mt-1 text-xs text-[#82958A]">Başarılı ödeme kayıtlarının toplamı</p>
        </div>
        <div className="border border-[#E1EAE3] bg-white p-5">
          <div className="flex items-center justify-between text-[#6E8275]"><span className="text-sm">Başarılı işlemler</span><CheckCircle2 size={19}/></div>
          <p className="mt-4 text-2xl font-semibold text-[#173C2B]">{paidPayments.length}</p>
          <p className="mt-1 text-xs text-[#82958A]">Doğrulanmış ödeme sayısı</p>
        </div>
        <div className="border border-[#E1EAE3] bg-white p-5">
          <div className="flex items-center justify-between text-[#6E8275]"><span className="text-sm">Son ödeme</span><CalendarDays size={19}/></div>
          <p className="mt-4 text-lg font-semibold text-[#173C2B]">{paidPayments[0] ? date(paidPayments[0].createdAt) : "Henüz ödeme yok"}</p>
          <p className="mt-1 text-xs text-[#82958A]">En son başarılı işlem tarihi</p>
        </div>
      </section>

      <section className="border border-[#E1EAE3] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EAF0EB] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="font-semibold text-[#173C2B]">Ödeme geçmişi</h2><p className="mt-1 text-xs text-[#82958A]">Mağazanıza ait abonelik ödeme kayıtları</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative"><Store size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82958A]"/><select aria-label="Mağaza seçin" value={businessId} onChange={e => setBusinessId(e.target.value)} className="w-full border border-[#DCE7DF] bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-[#27805A] sm:min-w-52">{businesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
            <label className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82958A]"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Plan veya işlem no" className="w-full border border-[#DCE7DF] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#27805A] sm:w-52"/></label>
            <select aria-label="Ödeme durumu" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm outline-none"><option value="all">Tüm durumlar</option><option value="paid">Başarılı</option><option value="other">Diğer</option></select>
            <button type="button" onClick={() => void loadPayments(businessId, true)} disabled={refreshing || !businessId} className="inline-flex items-center justify-center gap-2 border border-[#DCE7DF] px-3 py-2.5 text-sm font-medium text-[#365B45] disabled:opacity-50"><RefreshCw size={15} className={refreshing ? "animate-spin" : ""}/> Yenile</button>
          </div>
        </div>

        {error && <div role="alert" className="m-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {loading ? <div className="p-12 text-center text-sm text-[#718579]">Ödeme kayıtları yükleniyor…</div> :
          filtered.length === 0 ? <div className="flex flex-col items-center p-12 text-center"><FileText size={30} className="text-[#A4B5A8]"/><p className="mt-3 font-semibold text-[#244A36]">Ödeme kaydı bulunamadı</p><p className="mt-1 text-sm text-[#82958A]">Seçilen mağazada henüz görüntülenecek bir kayıt yok.</p></div> :
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#F7FAF8] text-xs uppercase tracking-wide text-[#82958A]"><tr><th className="px-5 py-4 font-semibold">Plan</th><th className="px-5 py-4 font-semibold">Tutar</th><th className="px-5 py-4 font-semibold">Durum</th><th className="px-5 py-4 font-semibold">İşlem tarihi</th><th className="px-5 py-4 font-semibold">Doğrulama</th><th className="px-5 py-4 font-semibold">İşlem no</th><th className="px-5 py-4 font-semibold">Belge</th></tr></thead>
              <tbody className="divide-y divide-[#EDF2EE]">{filtered.map(payment => <tr key={payment.id} className="hover:bg-[#FAFCFA]"><td className="px-5 py-4 font-semibold text-[#244A36]">{payment.planName}</td><td className="px-5 py-4 font-semibold text-[#173C2B]">{money(payment.amount, payment.currency)}</td><td className="px-5 py-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold ${paid(payment.status) ? "bg-[#EAF5ED] text-[#28734A]" : "bg-[#FFF4E5] text-[#A96B22]"}`}>{paid(payment.status) ? <CheckCircle2 size={13}/> : <Clock3 size={13}/>} {payment.status}</span></td><td className="px-5 py-4 text-[#64776A]">{date(payment.createdAt)}</td><td className="px-5 py-4 text-[#64776A]">{payment.verifiedAt ? date(payment.verifiedAt) : "—"}</td><td className="px-5 py-4 font-mono text-xs text-[#82958A]">{payment.id.slice(0, 8).toUpperCase()}</td><td className="px-5 py-4"><button type="button" onClick={() => printPaymentReceipt(payment)} disabled={!paid(payment.status)} className="text-xs font-semibold text-[#176B45] underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:text-[#A4B5A8]">Makbuz yazdır</button></td></tr>)}</tbody>
            </table>
          </div>}
      </section>
    </div>
  );
}
