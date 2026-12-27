import type { BusinessActivityLogItem } from "../../api/businesses.api";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { LoadingState } from "../../shared/ui/States";
import { formatDateTime } from "../../shared/lib/format";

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
    <Card
      title="Personel İşlem Geçmişi"
      description="Mağazanızdaki personel işlemlerini takip edin."
      actions={<span className="text-sm text-ink-muted">Toplam {totalCount} işlem</span>}
    >
      {loading ? (
        <LoadingState label="İşlem geçmişi yükleniyor..." />
      ) : logs.length === 0 ? (
        <div className="rounded-[12px] border border-dashed border-line py-8 text-center">
          <p className="text-sm text-ink-muted">
            Henüz kaydedilmiş bir personel işlemi bulunmuyor.
          </p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-line">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">
                    {actionLabels[log.action] || log.action}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">{log.description}</p>
                  <p className="mt-2 text-xs text-ink-faint">
                    İşlemi yapan: {log.actorUserId.slice(0, 8)}
                    {log.targetUserId && (
                      <> · İlgili personel: {log.targetUserId.slice(0, 8)}</>
                    )}
                  </p>
                </div>
                <time className="shrink-0 text-xs text-ink-faint">
                  {formatDateTime(log.createdAt)}
                </time>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-line px-5 pt-4 sm:px-6">
            <span className="text-sm text-ink-muted">
              Sayfa {page} / {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => onPageChange(page - 1)}
              >
                Önceki
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages || loading}
                onClick={() => onPageChange(page + 1)}
              >
                Sonraki
              </Button>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
