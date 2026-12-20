import type { BusinessActivityLogItem } from "../../api/businesses.api";

interface StaffActivityHistoryProps {
  logs: BusinessActivityLogItem[];
  loading: boolean;
  totalCount: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

const actionLabels: Record<string, string> = {
  MemberAdded: "Personel eklendi",
  MemberRemoved: "Personel kaldırıldı",
  MemberRoleChanged: "Personel rolü değiştirildi",
  MemberPermissionChanged: "Personel izni güncellendi",
};

export default function StaffActivityHistory({
  logs,
  loading,
  totalCount,
  page,
  pageSize,
  onPageChange,
}: StaffActivityHistoryProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Personel İşlem Geçmişi
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Mağazanızdaki personel işlemlerini takip edin.
          </p>
        </div>
        <span className="text-sm text-slate-500">Toplam {totalCount} işlem</span>
      </div>

      {loading ? (
        <div className="py-8 text-center text-sm text-slate-500">
          İşlem geçmişi yükleniyor...
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-500">
            Henüz kaydedilmiş bir personel işlemi bulunmuyor.
          </p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800">
                    {actionLabels[log.action] || log.action}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{log.description}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    İşlemi yapan: {log.actorUserId.slice(0, 8)}
                    {log.targetUserId && (
                      <> · İlgili personel: {log.targetUserId.slice(0, 8)}</>
                    )}
                  </p>
                </div>
                <time className="shrink-0 text-xs text-slate-400">
                  {new Date(log.createdAt).toLocaleString("tr-TR")}
                </time>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-500">
              Sayfa {page} / {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => onPageChange(page - 1)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Önceki
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => onPageChange(page + 1)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sonraki
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
