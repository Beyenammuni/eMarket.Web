import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, RefreshCw, ShieldCheck } from "lucide-react";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Checkbox, Input, Select, Textarea } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatCount, formatDateTime } from "../../shared/lib/format";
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

const statusPillStyles: Record<MarketplaceApprovalStatus, string> = {
  Pending: "bg-mist-deep text-ink-muted",
  Processing: "bg-warn-soft text-warn",
  Succeeded: "bg-ok-soft text-ok",
  Failed: "bg-danger-soft text-danger",
  Unknown: "bg-sand-100 text-sand-600",
};

function formatDate(value: string | null) {
  return value ? formatDateTime(value) : "—";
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
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow="Super Admin · Finans Operasyonları"
        title="iyzico Marketplace onayları"
        description="Teslim edilen siparişlerin ürün bazlı satıcı onaylarını izleyin ve belirsiz sonuçları iyzico kanıtına dayanarak mutabık hale getirin."
        actions={
          <Button
            variant="secondary"
            icon={<RefreshCw size={16} className={loading ? "animate-spin" : ""} />}
            disabled={loading}
            onClick={() => void load()}
          >
            Yenile
          </Button>
        }
      />

      <Banner tone="warn">
        <span className="flex items-start gap-2.5">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-bold">Güvenlik kuralı: bilinmeyen işlemi tekrar göndermeyin.</span>
            <span className="mt-1 block font-normal leading-6">
              Processing veya Unknown kaydı iyzico tarafından zaten kabul edilmiş olabilir. Unknown kayıtlarını yalnızca iyzico panelindeki kesin kanıtı kontrol ettikten sonra aşağıdaki mutabakat formuyla kapatın. Processing kayıtları bu ekrandan değiştirilemez.
            </span>
          </span>
        </span>
      </Banner>

      {notice && <Banner tone="ok">{notice}</Banner>}
      {error && (
        <Banner
          tone="danger"
          action={
            <button
              type="button"
              onClick={() => void load()}
              className="text-xs font-bold underline underline-offset-2"
            >
              Tekrar dene
            </button>
          }
        >
          {error}
        </Banner>
      )}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {(["Pending", "Processing", "Unknown", "Succeeded", "Failed"] as MarketplaceApprovalStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            aria-pressed={filter === status}
            className={`min-w-0 rounded-[12px] border bg-paper p-4 text-left transition-colors ${
              filter === status ? "border-pine-500 bg-pine-50/50" : "border-line hover:border-pine-300"
            }`}
          >
            <span className="block text-xs text-ink-muted">{statusLabels[status]}</span>
            <span className="mt-2 block text-2xl font-bold tabular-nums text-ink">
              {loading ? "—" : formatCount(counts[status] ?? 0)}
            </span>
          </button>
        ))}
      </section>

      <Card
        title="İşlem kuyruğu"
        description="En eski kayıtlar önce gösterilir · en fazla 200 kayıt"
        scale="panel"
        flat
        actions={
          <Select
            value={filter}
            onChange={(event) => setFilter(event.target.value as FilterStatus)}
            aria-label="Durum filtresi"
            options={[
              { value: "All", label: "Tüm durumlar" },
              ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
            ]}
            containerClassName="w-56"
          />
        }
      >
        {loading ? (
          <LoadingState label="Onay kayıtları yükleniyor…" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 size={24} className="text-ok" aria-hidden="true" />}
            title="Bu filtrede kayıt bulunamadı"
            description="Yeni kayıtlar teslimat onayından sonra kuyruğa eklenir."
          />
        ) : (
          <div className="divide-y divide-line">
            {items.map((item) => (
              <article key={item.id} className="p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                  <div className="flex min-w-0 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusPillStyles[item.status]}`}
                      >
                        {statusLabels[item.status]}
                      </span>
                      <span className="text-xs text-ink-faint">Deneme: {item.attemptCount}</span>
                    </div>
                    <div className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                      <p><span className="text-ink-muted">Ödeme:</span> <span className="font-mono text-xs text-ink-soft">{item.paymentId}</span></p>
                      <p><span className="text-ink-muted">Ürün:</span> <span className="font-medium text-ink">{item.itemId}</span></p>
                      <p><span className="text-ink-muted">iyzico paymentTransactionId:</span> <span className="break-all font-mono text-xs text-ink-soft">{item.paymentTransactionId}</span></p>
                      <p><span className="text-ink-muted">Conversation:</span> <span className="break-all font-mono text-xs text-ink-soft">{item.conversationId}</span></p>
                      <p><span className="text-ink-muted">Oluşturulma:</span> <span className="text-ink-soft">{formatDate(item.createdAtUtc)}</span></p>
                      <p><span className="text-ink-muted">Son güncelleme:</span> <span className="text-ink-soft">{formatDate(item.updatedAtUtc)}</span></p>
                    </div>
                    {item.lastError && <p className="break-words text-xs text-danger">Son hata: {item.lastError}</p>}
                    {item.reconciliationReference && (
                      <div className="rounded-r-[10px] border-l-[3px] border-pine-500 bg-mist px-3 py-2 text-xs text-ink-soft">
                        <p>Mutabakat referansı: <span className="font-mono">{item.reconciliationReference}</span></p>
                        <p className="mt-1">{item.reconciliationNote}</p>
                        <p className="mt-1">Mutabakat tarihi: {formatDate(item.reconciledAtUtc)}</p>
                      </div>
                    )}
                  </div>
                  {item.status === "Unknown" && (
                    <Button
                      variant="sand"
                      className="shrink-0"
                      onClick={() => (expandedId === item.id ? setExpandedId(null) : openReconciliation(item))}
                    >
                      {expandedId === item.id ? "Formu kapat" : "Kanıtla mutabık hale getir"}
                    </Button>
                  )}
                  {item.status === "Processing" && (
                    <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-warn">
                      <Clock3 size={15} aria-hidden="true" /> Manuel kontrol gerekli
                    </span>
                  )}
                </div>

                {expandedId === item.id && item.status === "Unknown" && (
                  <div className="mt-5 flex flex-col gap-4 rounded-[12px] border border-sand-200 bg-sand-50/60 p-4 sm:p-5">
                    <div>
                      <h3 className="font-semibold text-ink">iyzico kanıtı ile mutabakat</h3>
                      <p className="mt-1 text-xs leading-5 text-ink-muted">
                        Önce iyzico Marketplace panelinde aynı paymentTransactionId kaydını bulun. Bu işlem iyzico'ya yeni bir istek göndermez; yalnızca yerel kaydı ve denetim izini günceller.
                      </p>
                    </div>
                    <Select
                      label="Sağlayıcı sonucu"
                      value={providerApproved ? "approved" : "not-approved"}
                      onChange={(event) => setProviderApproved(event.target.value === "approved")}
                      options={[
                        { value: "approved", label: "iyzico onaylandığını doğruladı" },
                        { value: "not-approved", label: "iyzico onaylanmadığını doğruladı" },
                      ]}
                    />
                    <Input
                      label="iyzico kanıt / destek referansı"
                      value={providerReference}
                      onChange={(event) => setProviderReference(event.target.value)}
                      maxLength={200}
                      placeholder="Örn. işlem referansı veya destek kayıt numarası"
                    />
                    <Textarea
                      label="Mutabakat notu"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      maxLength={1000}
                      rows={3}
                      placeholder="Kontrol edilen kanıtı ve sonucu açıklayın…"
                    />
                    <Checkbox
                      checked={evidenceConfirmed}
                      onChange={(event) => setEvidenceConfirmed(event.target.checked)}
                      label="iyzico panelinde bu paymentTransactionId kaydını bizzat kontrol ettim; referans ve sonuç doğrudur."
                    />
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button variant="secondary" onClick={() => setExpandedId(null)}>
                        Vazgeç
                      </Button>
                      <Button
                        icon={<ShieldCheck size={16} />}
                        disabled={!evidenceConfirmed || !providerReference.trim() || !note.trim() || busyId === item.id}
                        loading={busyId === item.id}
                        onClick={() => void submitReconciliation(item)}
                      >
                        Mutabakatı kaydet
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
