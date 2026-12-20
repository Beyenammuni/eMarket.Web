import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, LoaderCircle, ShieldCheck, Store, XCircle } from "lucide-react";
import {
  approveBusiness,
  closeBusiness,
  getPendingBusinesses,
  type PendingBusinessListItem,
} from "../../api/admin-dashboard.api";

const PAGE_SIZE = 20;

function formatSubmissionDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Tarih bilgisi yok"
    : new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function AdminPendingBusinessesPanel() {
  const [items, setItems] = useState<PendingBusinessListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await getPendingBusinesses(page, PAGE_SIZE);
        if (!cancelled) {
          setItems(result.items);
          setTotalCount(result.totalCount);
        }
      } catch {
        if (!cancelled) {
          setError("Bekleyen mağazalar yüklenemedi. Yönetici erişiminizi ve API bağlantısını kontrol edin.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [page, refreshKey]);

  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  async function handleApprove(business: PendingBusinessListItem) {
    setBusyId(business.id);
    setError(null);
    setNotice(null);
    try {
      await approveBusiness(business.id);
      setNotice(`“${business.name}” mağazası onaylandı. Ödeme sağlayıcısı alt üye işyeri kurulumu arka planda devam edebilir.`);
      if (page !== 1) setPage(1);
      setRefreshKey((value) => value + 1);
    } catch {
      setError(`“${business.name}” mağazası onaylanamadı. Durumu kontrol edip tekrar deneyin.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleClose(business: PendingBusinessListItem) {
    const confirmed = window.confirm(
      `“${business.name}” mağazasını kapatmak istediğinizden emin misiniz? Bu işlem mağazanın durumunu kapalı olarak değiştirecektir.`
    );
    if (!confirmed) return;

    setBusyId(business.id);
    setError(null);
    setNotice(null);
    try {
      await closeBusiness(business.id);
      setNotice(`“${business.name}” mağazası kapatıldı.`);
      if (page !== 1) setPage(1);
      setRefreshKey((value) => value + 1);
    } catch {
      setError(`“${business.name}” mağazası kapatılamadı. Durumu kontrol edip tekrar deneyin.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5 border border-gray-200 bg-white p-5 sm:p-6" aria-labelledby="pending-businesses-title">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-green-700" />
            <h2 id="pending-businesses-title" className="text-lg font-semibold text-gray-950">Mağaza başvuruları</h2>
          </div>
          <p className="mt-1 text-sm text-gray-500">Onay bekleyen mağazaları inceleyin ve moderasyon işlemlerini yönetin.</p>
        </div>
        <span className="w-fit border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800">
          {totalCount.toLocaleString("tr-TR")} bekleyen başvuru
        </span>
      </div>

      {notice && <p role="status" className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}
      {error && (
        <div role="alert" className="flex flex-col gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2"><AlertCircle size={17} />{error}</span>
          <button type="button" onClick={() => setRefreshKey((value) => value + 1)} className="font-semibold underline underline-offset-2">Tekrar dene</button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500"><LoaderCircle size={18} className="animate-spin" />Başvurular yükleniyor…</div>
      ) : error && items.length === 0 ? null : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-gray-300 px-5 py-10 text-center">
          <CheckCircle2 size={28} className="text-green-600" />
          <p className="mt-3 font-semibold text-gray-900">Bekleyen başvuru yok</p>
          <p className="mt-1 text-sm text-gray-500">Yeni mağaza başvuruları bu alanda görüntülenecektir.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Mağaza</th>
                  <th className="px-4 py-3 font-semibold">İşletme türü</th>
                  <th className="px-4 py-3 font-semibold">Başvuru tarihi</th>
                  <th className="px-4 py-3 text-right font-semibold">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((business) => (
                  <tr key={business.id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center bg-green-50 text-green-700"><Store size={17} /></span><span className="font-semibold text-gray-900">{business.name}</span></div></td>
                    <td className="px-4 py-4 text-gray-600">{business.typeName}</td>
                    <td className="px-4 py-4 text-gray-600">{formatSubmissionDate(business.createdAt)}</td>
                    <td className="px-4 py-4"><div className="flex justify-end gap-2">
                      <button type="button" disabled={busyId !== null} onClick={() => void handleApprove(business)} className="inline-flex items-center gap-1.5 bg-green-700 px-3 py-2 text-xs font-semibold text-white hover:bg-green-800 disabled:opacity-50"><CheckCircle2 size={14} />{busyId === business.id ? "İşleniyor…" : "Onayla"}</button>
                      <button type="button" disabled={busyId !== null} onClick={() => void handleClose(business)} className="inline-flex items-center gap-1.5 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"><XCircle size={14} />Kapat</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {items.map((business) => (
              <article key={business.id} className="space-y-3 border border-gray-200 p-4">
                <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center bg-green-50 text-green-700"><Store size={18} /></span><div className="min-w-0"><h3 className="break-words font-semibold text-gray-900">{business.name}</h3><p className="mt-1 text-xs text-gray-500">{business.typeName} · {formatSubmissionDate(business.createdAt)}</p></div></div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" disabled={busyId !== null} onClick={() => void handleApprove(business)} className="inline-flex items-center justify-center gap-1.5 bg-green-700 px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-50"><CheckCircle2 size={14} />Onayla</button>
                  <button type="button" disabled={busyId !== null} onClick={() => void handleClose(business)} className="inline-flex items-center justify-center gap-1.5 border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700 disabled:opacity-50"><XCircle size={14} />Kapat</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-500">Sayfa {page} / {pageCount} · {totalCount.toLocaleString("tr-TR")} kayıt</p>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="inline-flex items-center gap-1 border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 disabled:opacity-40"><ChevronLeft size={15} />Önceki</button>
          <button type="button" disabled={page >= pageCount || loading} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} className="inline-flex items-center gap-1 border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 disabled:opacity-40">Sonraki<ChevronRight size={15} /></button>
        </div>
      </div>
    </section>
  );
}
