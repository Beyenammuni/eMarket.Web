import { useEffect, useState } from "react";
import { CalendarClock, History, Loader2 } from "lucide-react";
import { getSellerPlanSubscriptionHistory, type SellerPlanSubscriptionHistoryItem } from "../../api/admin-dashboard.api";

type Props = { businessId: string };

const formatDate = (value: string) => {
  if (!value || value.startsWith("0001-")) return "—";
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(new Date(value));
};

export default function SellerSubscriptionHistory({ businessId }: Props) {
  const [items, setItems] = useState<SellerPlanSubscriptionHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!businessId) { setItems([]); return; }
    setLoading(true);
    setError("");
    getSellerPlanSubscriptionHistory(businessId)
      .then(result => { if (active) setItems(result); })
      .catch(() => { if (active) setError("Abonelik geçmişi yüklenemedi."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [businessId]);

  return (
    <section className="border border-gray-200 bg-white">
      <div className="flex items-center gap-2 border-b border-gray-100 p-5">
        <History size={18} className="text-green-700"/>
        <div><h2 className="font-semibold text-gray-900">Abonelik geçmişi</h2><p className="mt-1 text-xs text-gray-500">Seçili mağazanın önceki ve mevcut plan kayıtları</p></div>
      </div>
      {loading ? <div className="flex items-center justify-center gap-2 p-8 text-sm text-gray-500"><Loader2 size={16} className="animate-spin"/> Yükleniyor…</div>
        : error ? <p role="alert" className="p-5 text-sm text-red-700">{error}</p>
        : items.length === 0 ? <p className="p-5 text-sm text-gray-500">Henüz abonelik geçmişi bulunmuyor.</p>
        : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-gray-50 text-xs text-gray-500"><tr><th className="px-5 py-3">Plan</th><th className="px-5 py-3">Durum</th><th className="px-5 py-3">Başlangıç</th><th className="px-5 py-3">Bitiş</th><th className="px-5 py-3">Oluşturulma</th></tr></thead><tbody className="divide-y divide-gray-100">{items.map(item => <tr key={item.subscriptionId}><td className="px-5 py-3 font-medium text-gray-800">{item.planName}</td><td className="px-5 py-3"><span className={`rounded px-2 py-1 text-xs font-semibold ${item.isCurrentlyActive ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-600"}`}>{item.isCurrentlyActive ? "Aktif" : item.status}</span></td><td className="px-5 py-3 text-gray-600">{formatDate(item.startedAt)}</td><td className="px-5 py-3 text-gray-600">{item.expiresAt.startsWith("9999") ? "Süresiz" : formatDate(item.expiresAt)}</td><td className="px-5 py-3 text-gray-600"><span className="inline-flex items-center gap-1"><CalendarClock size={13}/>{formatDate(item.createdAt)}</span></td></tr>)}</tbody></table></div>}
    </section>
  );
}
