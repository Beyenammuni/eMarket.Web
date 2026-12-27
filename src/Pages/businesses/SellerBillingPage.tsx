import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, CreditCard, FileText, RefreshCw, Search, Store, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { Input, Select } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatDateTime } from "../../shared/lib/format";
import { getMyBusinesses, type Business } from "../../api/businesses.api";
import { getSellerPlanPaymentHistory, type SellerPlanPayment } from "../../api/seller-billing.api";

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: currency || "TRY" }).format(amount || 0);
const date = (value: string) => formatDateTime(value);
const paid = (status: string) => ["paid", "success", "succeeded", "completed"].includes(status.toLowerCase());
const refunded = (status: string) => status.toLowerCase() === "refunded";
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
      (statusFilter === "paid" ? paid(payment.status) :
        statusFilter === "refunded" ? refunded(payment.status) :
          !paid(payment.status) && !refunded(payment.status));
    const query = search.trim().toLocaleLowerCase("tr-TR");
    const matchesSearch = !query ||
      payment.planName.toLocaleLowerCase("tr-TR").includes(query) ||
      payment.id.toLocaleLowerCase("tr-TR").includes(query);
    return matchesStatus && matchesSearch;
  }), [payments, search, statusFilter]);

  const paidPayments = payments.filter(payment => paid(payment.status));
  const refundedPayments = payments.filter(payment => refunded(payment.status));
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
body{font:14px Arial,sans-serif;color:#16241E;margin:40px;line-height:1.6}
main{max-width:680px;margin:auto;border:1px solid #DCE5E0;padding:32px}
h1{font-size:24px;margin:0 0 8px}p{color:#5c6b63}.row{display:flex;justify-content:space-between;border-bottom:1px solid #E6ECE8;padding:12px 0}
strong{color:#16241E}.note{margin-top:28px;padding:12px;background:#F4F7F5;font-size:12px}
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
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-7">
      <PageHeader
        eyebrow="Pazora · Finance"
        title="Ödeme geçmişi"
        description="PRO planı için yaptığınız ödemeleri, doğrulama durumlarını ve abonelik hareketlerini tek yerden takip edin."
        actions={
          <Link to="/seller-plans">
            <Button variant="secondary">Planı yönet</Button>
          </Link>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Toplam ödenen"
          value={money(totalPaid, currency)}
          hint="İade edilmiş işlemler hariç doğrulanmış ödemeler"
          icon={CreditCard}
        />
        <StatCard
          label="Başarılı işlemler"
          value={String(paidPayments.length)}
          hint="Doğrulanmış ödeme sayısı"
          icon={CheckCircle2}
          tone="pine"
        />
        <StatCard
          label="Son ödeme"
          value={paidPayments[0] ? date(paidPayments[0].createdAt) : "Henüz ödeme yok"}
          hint="En son başarılı işlem tarihi"
          icon={CalendarDays}
          tone="info"
        />
        <StatCard
          label="İade edilen"
          value={String(refundedPayments.length)}
          hint="Tamamlanmış abonelik iadeleri"
          icon={RotateCcw}
          tone="danger"
        />
      </section>

      <Card>
        <div className="flex flex-col gap-4 border-b border-line p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Ödeme geçmişi</h2>
            <p className="mt-1 text-xs text-ink-muted">Mağazanıza ait abonelik ödeme kayıtları</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              aria-label="Mağaza seçin"
              value={businessId}
              onChange={e => setBusinessId(e.target.value)}
              leadingIcon={<Store size={16} />}
              options={businesses.map(b => ({ value: b.id, label: b.name }))}
              className="sm:min-w-52"
            />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Plan veya işlem no"
              leadingIcon={<Search size={16} />}
              aria-label="Ara"
              className="sm:w-52"
            />
            <Select
              aria-label="Ödeme durumu"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              options={[
                { value: "all", label: "Tüm durumlar" },
                { value: "paid", label: "Başarılı" },
                { value: "refunded", label: "İade edildi" },
                { value: "other", label: "Bekleyen / başarısız" },
              ]}
            />
            <Button
              variant="secondary"
              icon={<RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />}
              onClick={() => void loadPayments(businessId, true)}
              disabled={refreshing || !businessId}
            >
              Yenile
            </Button>
          </div>
        </div>

        {error && <div className="p-5"><Banner tone="danger">{error}</Banner></div>}
        {loading ? (
          <LoadingState label="Ödeme kayıtları yükleniyor…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FileText size={24} aria-hidden="true" />}
            title="Ödeme kaydı bulunamadı"
            description="Seçilen mağazada henüz görüntülenecek bir kayıt yok."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                <tr>
                  <th className="px-5 py-4 font-semibold">Plan</th>
                  <th className="px-5 py-4 font-semibold">Tutar</th>
                  <th className="px-5 py-4 font-semibold">Durum</th>
                  <th className="px-5 py-4 font-semibold">İşlem tarihi</th>
                  <th className="px-5 py-4 font-semibold">Doğrulama</th>
                  <th className="px-5 py-4 font-semibold">İşlem no</th>
                  <th className="px-5 py-4 font-semibold">Belge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map(payment => (
                  <tr key={payment.id} className="transition-colors hover:bg-mist/60">
                    <td className="px-5 py-4 font-semibold text-ink">{payment.planName}</td>
                    <td className="px-5 py-4 font-semibold text-ink">{money(payment.amount, payment.currency)}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        paid(payment.status) ? "bg-ok-soft text-ok" : refunded(payment.status) ? "bg-danger-soft text-danger" : "bg-warn-soft text-warn"
                      }`}>
                        {paid(payment.status) ? <CheckCircle2 size={13} aria-hidden="true" /> : refunded(payment.status) ? <RotateCcw size={13} aria-hidden="true" /> : <Clock3 size={13} aria-hidden="true" />} {payment.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-ink-soft">{date(payment.createdAt)}</td>
                    <td className="px-5 py-4 text-ink-soft">{payment.verifiedAt ? date(payment.verifiedAt) : "—"}</td>
                    <td className="px-5 py-4 font-mono text-xs text-ink-muted">{payment.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => printPaymentReceipt(payment)}
                        disabled={!paid(payment.status)}
                        className="text-xs font-semibold text-pine-700 underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:text-ink-faint"
                      >
                        Makbuz yazdır
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
