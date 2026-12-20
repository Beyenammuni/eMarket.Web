import { useMemo, useState } from "react";
import { CalendarDays, Search, Users, Package, ArrowUpRight, RefreshCw } from "lucide-react";
import type { BusinessSubscription } from "../../api/subscriptions.api";

type Props = {
  subscriptions: BusinessSubscription[];
  loading: boolean;
  error: string;
  orderStatuses: Record<string, string>;
  onOpenSubscription: (subscription: BusinessSubscription) => void;
  onRetry: () => void;
};

const deliveryDays = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

function orderStatusLabel(status?: string) {
  const labels: Record<string, string> = {
    Paid: "Ödendi",
    Processing: "Hazırlanıyor",
    Shipped: "Kargoda",
    Delivered: "Teslim edildi",
    Cancelled: "İptal edildi",
  };
  return status ? labels[status] ?? status : "Bekleniyor";
}

function statusClasses(status: string) {
  if (status === "Active") return "bg-emerald-50 text-emerald-700 ring-emerald-600/15";
  if (status === "Cancelled") return "bg-rose-50 text-rose-700 ring-rose-600/15";
  return "bg-slate-100 text-slate-600 ring-slate-500/10";
}

function orderClasses(status?: string) {
  if (status === "Delivered") return "bg-emerald-50 text-emerald-700";
  if (status === "Cancelled") return "bg-rose-50 text-rose-700";
  if (status === "Shipped") return "bg-indigo-50 text-indigo-700";
  if (status === "Processing") return "bg-blue-50 text-blue-700";
  if (status === "Paid") return "bg-amber-50 text-amber-700";
  return "bg-slate-100 text-slate-600";
}

export default function BusinessSubscriptionsPanel({
  subscriptions,
  loading,
  error,
  orderStatuses,
  onOpenSubscription,
  onRetry,
}: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredSubscriptions = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");
    return subscriptions.filter((subscription) => {
      const matchesSearch =
        !query ||
        subscription.customerName.toLocaleLowerCase("tr-TR").includes(query) ||
        subscription.customerUsername.toLocaleLowerCase("tr-TR").includes(query) ||
        subscription.id.toLocaleLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && subscription.status === "Active") ||
        (statusFilter === "cancelled" && subscription.status === "Cancelled");
      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, search, statusFilter]);

  const activeCount = subscriptions.filter((item) => item.status === "Active").length;
  const cancelledCount = subscriptions.filter((item) => item.status === "Cancelled").length;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F766E]">
            <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
            MAĞAZA YÖNETİMİ
          </div>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">Müşteri abonelikleri</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
            Tekrarlayan teslimatları, müşteri bilgilerini ve abonelik siparişlerinin durumunu tek yerden takip edin.
          </p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          disabled={loading}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Yenile
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Toplam abonelik</span>
            <span className="rounded-xl bg-slate-100 p-2 text-slate-600"><Users size={17} /></span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">{subscriptions.length}</p>
          <p className="mt-1 text-xs text-slate-400">Mağazanıza bağlı kayıtlar</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Aktif</span>
            <span className="rounded-xl bg-emerald-50 p-2 text-emerald-700"><RefreshCw size={17} /></span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-emerald-700">{activeCount}</p>
          <p className="mt-1 text-xs text-slate-400">Teslimat planı devam edenler</p>
        </div>
        <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">İptal edilen</span>
            <span className="rounded-xl bg-rose-50 p-2 text-rose-700"><Package size={17} /></span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-rose-700">{cancelledCount}</p>
          <p className="mt-1 text-xs text-slate-400">Geçmiş abonelik kayıtları</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h3 className="font-semibold text-slate-900">Abonelik listesi</h3>
            <p className="mt-1 text-xs text-slate-500">{filteredSubscriptions.length} kayıt gösteriliyor</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative block">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Müşteri veya abonelik ara"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/10 sm:w-64"
              />
            </label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/10"
            >
              <option value="all">Tüm durumlar</option>
              <option value="active">Aktif</option>
              <option value="cancelled">İptal edildi</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : error ? (
          <div className="m-5 rounded-xl border border-rose-100 bg-rose-50 p-5 text-center">
            <p className="text-sm font-medium text-rose-700">{error}</p>
            <button type="button" onClick={onRetry} className="mt-3 text-sm font-semibold text-rose-700 underline underline-offset-4">Tekrar dene</button>
          </div>
        ) : filteredSubscriptions.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><CalendarDays size={22} /></span>
            <h4 className="mt-4 text-sm font-semibold text-slate-900">
              {subscriptions.length === 0 ? "Henüz abonelik bulunmuyor" : "Aramanızla eşleşen kayıt yok"}
            </h4>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              {subscriptions.length === 0 ? "Mağazanıza ait müşteri abonelikleri burada listelenecek." : "Arama kelimesini veya durum filtresini değiştirmeyi deneyin."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Abonelik / Müşteri</th>
                    <th className="px-5 py-3.5">Abonelik durumu</th>
                    <th className="px-5 py-3.5">Son sipariş</th>
                    <th className="px-5 py-3.5">Sonraki teslimat</th>
                    <th className="px-5 py-3.5 text-center">Ürün</th>
                    <th className="px-5 py-3.5 text-right"> </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubscriptions.map((subscription) => (
                    <tr key={subscription.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{subscription.customerName}</p>
                        <p className="mt-1 text-xs text-slate-500">@{subscription.customerUsername} · #{subscription.id.slice(0, 8)}</p>
                      </td>
                      <td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClasses(subscription.status)}`}>{subscription.status === "Active" ? "Aktif" : subscription.status === "Cancelled" ? "İptal edildi" : subscription.status}</span></td>
                      <td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${orderClasses(orderStatuses[subscription.id])}`}>{subscription.lastGeneratedOrderId ? orderStatusLabel(orderStatuses[subscription.id]) : "Henüz sipariş yok"}</span></td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">{new Date(subscription.nextDeliveryDate).toLocaleDateString("tr-TR")}</p>
                        <p className="mt-1 text-xs text-slate-500">{deliveryDays[subscription.deliveryDay] ?? "Gün belirtilmedi"}</p>
                      </td>
                      <td className="px-5 py-4 text-center font-medium text-slate-700">{subscription.items.length}</td>
                      <td className="px-5 py-4 text-right">
                        <button type="button" onClick={() => onOpenSubscription(subscription)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0F766E]/30 hover:bg-[#0F766E]/5 hover:text-[#0F766E]">
                          Detaylar <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {filteredSubscriptions.map((subscription) => (
                <article key={subscription.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{subscription.customerName}</p>
                      <p className="mt-1 truncate text-xs text-slate-500">@{subscription.customerUsername}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClasses(subscription.status)}`}>{subscription.status === "Active" ? "Aktif" : subscription.status === "Cancelled" ? "İptal edildi" : subscription.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                    <div><p className="text-[11px] text-slate-500">Sonraki teslimat</p><p className="mt-1 text-sm font-semibold text-slate-800">{new Date(subscription.nextDeliveryDate).toLocaleDateString("tr-TR")}</p></div>
                    <div><p className="text-[11px] text-slate-500">Ürün sayısı</p><p className="mt-1 text-sm font-semibold text-slate-800">{subscription.items.length}</p></div>
                    <div className="col-span-2"><p className="text-[11px] text-slate-500">Son sipariş</p><span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${orderClasses(orderStatuses[subscription.id])}`}>{subscription.lastGeneratedOrderId ? orderStatusLabel(orderStatuses[subscription.id]) : "Henüz sipariş yok"}</span></div>
                  </div>
                  <button type="button" onClick={() => onOpenSubscription(subscription)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Aboneliği görüntüle <ArrowUpRight size={15} /></button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
