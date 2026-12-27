import { useState } from "react";
import { Package } from "lucide-react";
import Modal from "../../shared/ui/Modal";
import Button from "../../shared/ui/Button";
import { Banner } from "../../shared/ui/States";
import { formatDateTime } from "../../shared/lib/format";
import { getOrderStatusView } from "../../shared/lib/status";
import { cancelOrder, deliverOrder, shipOrder, startProcessing } from "../../api/orders.api";
import type { Order } from "./OrdersList";

interface OrderDetailsModalProps {
  order: Order | null;
  businessId: string;
  onClose: () => void;
  onStatusChanged: (status: string) => void;
}

function formatPrice(amount: number, currency = "TRY") {
  return amount.toLocaleString("tr-TR", { style: "currency", currency });
}

export default function OrderDetailsModal({ order, businessId, onClose, onStatusChanged }: OrderDetailsModalProps) {
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  if (!order) return null;

  const normalizedStatus = order.status.toLowerCase();
  const isPendingPayment = normalizedStatus.includes("pending") || normalizedStatus.includes("awaitingpayment");
  const isPaid = normalizedStatus === "paid";
  const isProcessing = normalizedStatus.includes("processing");
  const isShipped = normalizedStatus.includes("shipped");
  const isTerminal = normalizedStatus.includes("delivered") || normalizedStatus.includes("completed") ||
    normalizedStatus.includes("cancelled") || normalizedStatus.includes("refunded");
  const canCancel = !isTerminal && !isShipped;

  async function runStatusAction(action: () => Promise<void>, nextStatus: string, confirmMessage?: string) {
    if (!businessId || actionLoading) return;
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setActionLoading(true);
    setActionError("");
    try {
      await action();
      onStatusChanged(nextStatus);
    } catch (error: unknown) {
      const apiError = error as {
        response?: { data?: { detail?: string; message?: string; title?: string } };
      };
      const message = apiError.response?.data?.detail ??
        apiError.response?.data?.message ??
        apiError.response?.data?.title ??
        (error instanceof Error ? error.message : "");
      setActionError(message || "Sipariş durumu güncellenemedi. Yetkinizi ve siparişin mevcut durumunu kontrol edin.");
    } finally {
      setActionLoading(false);
    }
  }

  const statusView = getOrderStatusView(order.status);

  return (
    <Modal
      open={order !== null}
      onClose={onClose}
      title={`#${order.orderNumber ?? order.id.slice(0, 8)}`}
      description="Sipariş detayı"
      size="md"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Kapat
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid gap-4 rounded-[12px] bg-mist p-4 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-xs text-ink-muted">Müşteri</p>
            <p className="mt-1 font-medium text-ink">{order.customerName || "Müşteri"}</p>
            {order.customerEmail && <p className="mt-1 break-all text-sm text-ink-muted">{order.customerEmail}</p>}
          </div>
          <div>
            <p className="text-xs text-ink-muted">Sipariş tarihi</p>
            <p className="mt-1 font-medium text-ink">{formatDateTime(order.createdAt)}</p>
          </div>
        </div>

        <section>
          <h3 className="text-[15px] font-bold tracking-tight text-ink">Sipariş ürünleri</h3>
          <div className="mt-3 divide-y divide-line border-y border-line">
            {order.items?.length ? (
              order.items.map((item, index) => (
                <div key={item.id ?? index} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-mist text-ink-muted">
                      <Package size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{item.productName || item.name || "Ürün"}</p>
                      <p className="mt-1 text-xs text-ink-muted">Adet: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-medium tabular-nums text-ink">
                    {formatPrice((item.unitPrice ?? item.price ?? 0) * item.quantity, order.currency ?? "TRY")}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-4 text-sm text-ink-muted">Bu yanıtta ürün detayları bulunmuyor.</p>
            )}
          </div>
        </section>

        <div className="flex items-center justify-between border-t border-line pt-4">
          <span className="font-medium text-ink-soft">Toplam</span>
          <span className="text-xl font-semibold tabular-nums text-ink">
            {formatPrice(order.totalAmount ?? order.total ?? 0, order.currency ?? "TRY")}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-ink-soft">
          <statusView.icon size={17} aria-hidden="true" />
          Durum: {statusView.label}
        </div>

        {(isPendingPayment || isPaid || isProcessing || isShipped || canCancel) && (
          <section className="rounded-[12px] border border-line bg-mist/60 p-4">
            <h3 className="text-sm font-bold text-ink">Sipariş işlemleri</h3>
            {isPendingPayment && (
              <p className="mt-2 text-sm leading-6 text-warn">
                Ödeme onayı bekleniyor. Ödeme başarıyla tamamlanmadan sipariş hazırlamaya alınamaz.
              </p>
            )}
            {actionError && <Banner tone="danger" className="mt-3">{actionError}</Banner>}
            <div className="mt-3 flex flex-wrap gap-2">
              {isPaid && (
                <Button
                  disabled={actionLoading}
                  loading={actionLoading}
                  onClick={() => void runStatusAction(() => startProcessing(businessId, order.id), "Processing")}
                >
                  Hazırlamaya Başla
                </Button>
              )}
              {isProcessing && (
                <Button
                  disabled={actionLoading}
                  loading={actionLoading}
                  onClick={() => void runStatusAction(() => shipOrder(businessId, order.id), "Shipped")}
                >
                  Kargoya Ver
                </Button>
              )}
              {isShipped && (
                <Button
                  disabled={actionLoading}
                  loading={actionLoading}
                  onClick={() => void runStatusAction(() => deliverOrder(businessId, order.id), "Delivered")}
                >
                  Teslim Edildi
                </Button>
              )}
              {canCancel && (
                <Button
                  variant="danger-ghost"
                  disabled={actionLoading}
                  loading={actionLoading}
                  onClick={() => void runStatusAction(() => cancelOrder(businessId, order.id), "Cancelled", "Bu siparişi iptal etmek istediğinizden emin misiniz? Bu işlem geri alınamaz.")}
                >
                  Siparişi İptal Et
                </Button>
              )}
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}
