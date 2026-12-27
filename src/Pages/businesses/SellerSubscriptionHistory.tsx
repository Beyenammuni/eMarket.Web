import { useEffect, useState } from "react";
import { CalendarClock, History } from "lucide-react";
import Card from "../../shared/ui/Card";
import { LoadingState } from "../../shared/ui/States";
import { formatDate } from "../../shared/lib/format";
import { getSellerPlanSubscriptionHistory, type SellerPlanSubscriptionHistoryItem } from "../../api/admin-dashboard.api";

type Props = { businessId: string };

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
    <Card>
      <div className="flex items-center gap-2.5 border-b border-line p-5">
        <History size={18} className="text-pine-700" aria-hidden="true" />
        <div>
          <h2 className="text-[15px] font-bold tracking-tight text-ink">Abonelik geçmişi</h2>
          <p className="mt-1 text-xs text-ink-muted">Seçili mağazanın önceki ve mevcut plan kayıtları</p>
        </div>
      </div>
      {loading ? (
        <LoadingState label="Yükleniyor…" />
      ) : error ? (
        <p role="alert" className="p-5 text-sm font-medium text-danger">{error}</p>
      ) : items.length === 0 ? (
        <p className="p-5 text-sm text-ink-muted">Henüz abonelik geçmişi bulunmuyor.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="bg-mist text-[11px] text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Plan</th>
                <th className="px-5 py-3 font-semibold">Durum</th>
                <th className="px-5 py-3 font-semibold">Başlangıç</th>
                <th className="px-5 py-3 font-semibold">Bitiş</th>
                <th className="px-5 py-3 font-semibold">Oluşturulma</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map(item => (
                <tr key={item.subscriptionId} className="transition-colors hover:bg-mist/60">
                  <td className="px-5 py-3 font-medium text-ink">{item.planName}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      item.isCurrentlyActive ? "bg-ok-soft text-ok" : "bg-mist-deep text-ink-muted"
                    }`}>
                      {item.isCurrentlyActive ? "Aktif" : item.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-ink-soft">{formatDate(item.startedAt)}</td>
                  <td className="px-5 py-3 text-ink-soft">
                    {item.expiresAt.startsWith("9999") ? "Süresiz" : formatDate(item.expiresAt)}
                  </td>
                  <td className="px-5 py-3 text-ink-soft">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock size={13} aria-hidden="true" />
                      {formatDate(item.createdAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
