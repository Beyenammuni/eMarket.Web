import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, ShieldCheck, Store, XCircle } from "lucide-react";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatCount, formatDateTime } from "../../shared/lib/format";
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
    : formatDateTime(value);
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
    <Card
      id="pending-businesses"
      title={
        <span className="flex items-center gap-2">
          <ShieldCheck size={19} className="text-pine-700" aria-hidden="true" />
          Mağaza başvuruları
        </span>
      }
      description="Onay bekleyen mağazaları inceleyin ve moderasyon işlemlerini yönetin."
      actions={
        <span className="inline-flex rounded-full bg-warn-soft px-3 py-1.5 text-sm font-semibold text-warn">
          {formatCount(totalCount)} bekleyen başvuru
        </span>
      }
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        {notice && <Banner tone="ok">{notice}</Banner>}
        {error && (
          <Banner
            tone="danger"
            action={
              <button
                type="button"
                onClick={() => setRefreshKey((value) => value + 1)}
                className="text-xs font-bold underline underline-offset-2"
              >
                Tekrar dene
              </button>
            }
          >
            <span className="flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
              {error}
            </span>
          </Banner>
        )}

        {loading ? (
          <LoadingState label="Başvurular yükleniyor…" />
        ) : error && items.length === 0 ? null : items.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 size={24} className="text-ok" aria-hidden="true" />}
            title="Bekleyen başvuru yok"
            description="Yeni mağaza başvuruları bu alanda görüntülenecektir."
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="rounded-l-[10px] px-4 py-3 font-semibold">Mağaza</th>
                    <th className="px-4 py-3 font-semibold">İşletme türü</th>
                    <th className="px-4 py-3 font-semibold">Başvuru tarihi</th>
                    <th className="rounded-r-[10px] px-4 py-3 text-right font-semibold">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((business) => (
                    <tr key={business.id} className="transition-colors hover:bg-mist/60">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                            <Store size={17} aria-hidden="true" />
                          </span>
                          <span className="font-semibold text-ink">{business.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-ink-soft">{business.typeName}</td>
                      <td className="px-4 py-4 text-ink-soft">{formatSubmissionDate(business.createdAt)}</td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            icon={<CheckCircle2 size={14} />}
                            disabled={busyId !== null}
                            loading={busyId === business.id}
                            onClick={() => void handleApprove(business)}
                          >
                            Onayla
                          </Button>
                          <Button
                            size="sm"
                            variant="danger-ghost"
                            icon={<XCircle size={14} />}
                            disabled={busyId !== null}
                            onClick={() => void handleClose(business)}
                          >
                            Kapat
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {items.map((business) => (
                <article key={business.id} className="flex flex-col gap-3 rounded-[12px] border border-line p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                      <Store size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-ink">{business.name}</h3>
                      <p className="mt-1 text-xs text-ink-muted">
                        {business.typeName} · {formatSubmissionDate(business.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      icon={<CheckCircle2 size={14} />}
                      disabled={busyId !== null}
                      loading={busyId === business.id}
                      onClick={() => void handleApprove(business)}
                    >
                      Onayla
                    </Button>
                    <Button
                      size="sm"
                      variant="danger-ghost"
                      icon={<XCircle size={14} />}
                      disabled={busyId !== null}
                      onClick={() => void handleClose(business)}
                    >
                      Kapat
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted">
            Sayfa {page} / {pageCount} · {formatCount(totalCount)} kayıt
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<ChevronLeft size={15} />}
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              Önceki
            </Button>
            <Button
              variant="secondary"
              size="sm"
              iconRight={<ChevronRight size={15} />}
              disabled={page >= pageCount || loading}
              onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
            >
              Sonraki
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
