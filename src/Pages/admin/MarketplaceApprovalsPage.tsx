import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, RefreshCw, ShieldCheck } from "lucide-react";
import {
  getMarketplaceApprovals,
  reconcileMarketplaceApproval,
  type MarketplaceApprovalItem,
  type MarketplaceApprovalQueue,
  type MarketplaceApprovalStatus,
} from "../../api/marketplace-approvals.api";

type FilterStatus = MarketplaceApprovalStatus | "All";

const statusLabels: Record<MarketplaceApprovalStatus, string> = {
  Pending: "Bekliyor",
  Processing: "İşleniyor / sonucu belirsiz olabilir",
  Succeeded: "Onaylandı",
  Failed: "Başarısız",
  Unknown: "Mutabakat gerekli",
};

const statusStyles: Record<MarketplaceApprovalStatus, string> = {
  Pending: "border-slate-200 bg-slate-50 text-slate-700",
  Processing: "border-amber-200 bg-amber-50 text-amber-800",
  Succeeded: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Failed: "border-rose-200 bg-rose-50 text-rose-800",
  Unknown: "border-orange-200 bg-orange-50 text-orange-800",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function MarketplaceApprovalsPage() {
  const [queue, setQueue] = useState<MarketplaceApprovalQueue | null>(null);
  const [filter, setFilter] = useState<FilterStatus>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [providerReference, setProviderReference] = useState("");
  const [note, setNote] = useState("");
  const [providerApproved, setProviderApproved] = useState(true);
  const [evidenceConfirmed, setEvidenceConfirmed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getMarketplaceApprovals(filter, 200);
      setQueue(result);
    } catch {
      setError("Marketplace onay kayıtları yüklenemedi. Yönetici erişimini ve API bağlantısını kontrol edin.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const openReconciliation = (item: MarketplaceApprovalItem) => {
    setExpandedId(item.id);
    setProviderReference("");
    setNote("");
    setProviderApproved(true);
    setEvidenceConfirmed(false);
    setNotice(null);
  };

  const submitReconciliation = async (item: MarketplaceApprovalItem) => {
    if (!evidenceConfirmed || !providerReference.trim() || !note.trim()) return;
    const outcome = providerApproved ? "başarılı olarak onaylandı" : "onaylanmadı";
    if (!window.confirm(
      `iyzico panelinde bu işlem için kanıtı kontrol ettiğinizi ve işlemin ${outcome} olduğunu doğruluyor musunuz? Bu kayıt terminal duruma alınacak; otomatik tekrar yapılmayacak.`
    )) return;

    setBusyId(item.id);
    setError(null);
    setNotice(null);
    try {
      await reconcileMarketplaceApproval(item.id, {
        providerEvidenceConfirmed: true,
        providerConfirmedApproved: providerApproved,
        providerReference: providerReference.trim(),
        note: note.trim(),
      });
      setExpandedId(null);
      setNotice("Mutabakat sonucu denetim bilgileriyle kaydedildi. Otomatik yeniden deneme yapılmadı.");
      await load();
    } catch {
      setError("Mutabakat kaydedilemedi. Kayıt durumu değişmiş olabilir; listeyi yenileyip tekrar kontrol edin.");
    } finally {
      setBusyId(null);
    }
  };

  const counts = queue?.counts ?? {};
  const items = queue?.items ?? [];

  return (
    <div className="pazora-admin-approvals min-w-0 space-y-6 bg-[#f8faf8] p-4 text-gray-900 sm:p-6 xl:p-8">
      <header className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Super Admin · Finans Operasyonları</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950">iyzico Marketplace onayları</h1>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-500">
            Teslim edilen siparişlerin ürün bazlı satıcı onaylarını izleyin ve belirsiz sonuçları iyzico kanıtına dayanarak mutabık hale getirin.
          </p>
        </div>
        <button onClick={() => void load()} disabled={loading} className="inline-flex items-center justify-center gap-2 border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Yenile
        </button>
      </header>

      <div className="flex items-start gap-3 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <AlertTriangle size={19} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold">Güvenlik kuralı: bilinmeyen işlemi tekrar göndermeyin.</p>
          <p className="mt-1 leading-6">Processing veya Unknown kaydı iyzico tarafından zaten kabul edilmiş olabilir. Unknown kayıtlarını yalnızca iyzico panelindeki kesin kanıtı kontrol ettikten sonra aşağıdaki mutabakat formuyla kapatın. Processing kayıtları bu ekrandan değiştirilemez.</p>
        </div>
      </div>

      {notice && <div role="status" className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      {error && <div role="alert" className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {(["Pending", "Processing", "Unknown", "Succeeded", "Failed"] as MarketplaceApprovalStatus[]).map((status) => (
          <button key={status} onClick={() => setFilter(status)} className={`border p-4 text-left transition hover:border-green-300 ${filter === status ? "border-green-600 bg-green-50" : "border-gray-200 bg-white"}`}>
            <span className="block text-xs text-gray-500">{statusLabels[status]}</span>
            <span className="mt-2 block text-2xl font-semibold tabular-nums text-gray-950">{loading ? "—" : counts[status] ?? 0}</span>
          </button>
        ))}
      </section>

      <section className="overflow-hidden border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h2 className="font-semibold text-gray-950">İşlem kuyruğu</h2>
            <p className="mt-1 text-xs text-gray-500">En eski kayıtlar önce gösterilir · en fazla 200 kayıt</p>
          </div>
          <select value={filter} onChange={(event) => setFilter(event.target.value as FilterStatus)} className="border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700">
            <option value="All">Tüm durumlar</option>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">Onay kayıtları yükleniyor…</div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <CheckCircle2 size={28} className="mx-auto text-emerald-600" />
            <p className="mt-3 font-medium text-gray-900">Bu filtrede kayıt bulunamadı</p>
            <p className="mt-1 text-sm text-gray-500">Yeni kayıtlar teslimat onayından sonra kuyruğa eklenir.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((item) => (
              <article key={item.id} className="p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex border px-2.5 py-1 text-xs font-semibold ${statusStyles[item.status]}`}>{statusLabels[item.status]}</span>
                      <span className="text-xs text-gray-400">Deneme: {item.attemptCount}</span>
                    </div>
                    <div className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                      <p><span className="text-gray-500">Ödeme:</span> <span className="font-mono text-xs text-gray-800">{item.paymentId}</span></p>
                      <p><span className="text-gray-500">Ürün:</span> <span className="font-medium text-gray-900">{item.itemId}</span></p>
                      <p><span className="text-gray-500">iyzico paymentTransactionId:</span> <span className="break-all font-mono text-xs text-gray-800">{item.paymentTransactionId}</span></p>
                      <p><span className="text-gray-500">Conversation:</span> <span className="break-all font-mono text-xs text-gray-800">{item.conversationId}</span></p>
                      <p><span className="text-gray-500">Oluşturulma:</span> {formatDate(item.createdAtUtc)}</p>
                      <p><span className="text-gray-500">Son güncelleme:</span> {formatDate(item.updatedAtUtc)}</p>
                    </div>
                    {item.lastError && <p className="break-words text-xs text-rose-700">Son hata: {item.lastError}</p>}
                    {item.reconciliationReference && (
                      <div className="border-l-2 border-emerald-500 pl-3 text-xs text-gray-600">
                        <p>Mutabakat referansı: <span className="font-mono">{item.reconciliationReference}</span></p>
                        <p className="mt-1">{item.reconciliationNote}</p>
                        <p className="mt-1">Mutabakat tarihi: {formatDate(item.reconciledAtUtc)}</p>
                      </div>
                    )}
                  </div>
                  {item.status === "Unknown" && (
                    <button onClick={() => expandedId === item.id ? setExpandedId(null) : openReconciliation(item)} className="shrink-0 border border-orange-300 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-800 hover:bg-orange-100">
                      {expandedId === item.id ? "Formu kapat" : "Kanıtla mutabık hale getir"}
                    </button>
                  )}
                  {item.status === "Processing" && (
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-amber-700"><Clock3 size={15} /> Manuel kontrol gerekli</span>
                  )}
                </div>

                {expandedId === item.id && item.status === "Unknown" && (
                  <div className="mt-5 grid gap-4 border border-orange-200 bg-orange-50/50 p-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">iyzico kanıtı ile mutabakat</h3>
                      <p className="mt-1 text-xs leading-5 text-gray-600">Önce iyzico Marketplace panelinde aynı paymentTransactionId kaydını bulun. Bu işlem iyzico'ya yeni bir istek göndermez; yalnızca yerel kaydı ve denetim izini günceller.</p>
                    </div>
                    <label className="block text-sm font-medium text-gray-700">
                      Sağlayıcı sonucu
                      <select value={providerApproved ? "approved" : "not-approved"} onChange={(event) => setProviderApproved(event.target.value === "approved")} className="mt-1 block w-full border border-gray-300 bg-white px-3 py-2">
                        <option value="approved">iyzico onaylandığını doğruladı</option>
                        <option value="not-approved">iyzico onaylanmadığını doğruladı</option>
                      </select>
                    </label>
                    <label className="block text-sm font-medium text-gray-700">
                      iyzico kanıt / destek referansı
                      <input value={providerReference} onChange={(event) => setProviderReference(event.target.value)} maxLength={200} placeholder="Örn. işlem referansı veya destek kayıt numarası" className="mt-1 block w-full border border-gray-300 bg-white px-3 py-2 text-sm" />
                    </label>
                    <label className="block text-sm font-medium text-gray-700">
                      Mutabakat notu
                      <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} rows={3} placeholder="Kontrol edilen kanıtı ve sonucu açıklayın…" className="mt-1 block w-full border border-gray-300 bg-white px-3 py-2 text-sm" />
                    </label>
                    <label className="flex items-start gap-2 text-sm text-gray-700">
                      <input type="checkbox" checked={evidenceConfirmed} onChange={(event) => setEvidenceConfirmed(event.target.checked)} className="mt-1" />
                      <span>iyzico panelinde bu paymentTransactionId kaydını bizzat kontrol ettim; referans ve sonuç doğrudur.</span>
                    </label>
                    <div className="flex flex-wrap justify-end gap-2">
                      <button onClick={() => setExpandedId(null)} className="border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700">Vazgeç</button>
                      <button disabled={!evidenceConfirmed || !providerReference.trim() || !note.trim() || busyId === item.id} onClick={() => void submitReconciliation(item)} className="inline-flex items-center gap-2 bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40">
                        <ShieldCheck size={16} /> {busyId === item.id ? "Kaydediliyor…" : "Mutabakatı kaydet"}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
