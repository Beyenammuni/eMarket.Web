import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, Package, Truck, X, XCircle } from "lucide-react";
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

function getStatusLabel(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes("pending")) return "Bekliyor";
  if (normalized === "paid") return "Ödeme alındı";
  if (normalized.includes("confirm")) return "Onaylandı";
  if (normalized.includes("process")) return "Hazırlanıyor";
  if (normalized.includes("ship")) return "Kargoda";
  if (normalized.includes("deliver")) return "Teslim edildi";
  if (normalized.includes("complete")) return "Tamamlandı";
  if (normalized.includes("cancel")) return "İptal edildi";
  if (normalized.includes("refund")) return "İade edildi";
  return status;
}

export default function OrderDetailsModal({ order, businessId, onClose, onStatusChanged }: OrderDetailsModalProps) {
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, onClose]);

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-details-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-gray-200 bg-white shadow-2xl sm:rounded-2xl"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-100 bg-white/95 p-5 backdrop-blur">
          <div>
            <p className="text-sm text-gray-500">Sipariş detayı</p>
            <h2 id="order-details-title" className="mt-1 text-lg font-semibold text-gray-900">
              #{order.orderNumber ?? order.id.slice(0, 8)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>
        </header>

        <div className="space-y-5 p-5">
          <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-500">Müşteri</p>
              <p className="mt-1 font-medium text-gray-900">{order.customerName || "Müşteri"}</p>
              {order.customerEmail && <p className="mt-1 break-all text-sm text-gray-500">{order.customerEmail}</p>}
            </div>
            <div>
              <p className="text-xs text-gray-500">Sipariş tarihi</p>
              <p className="mt-1 font-medium text-gray-900">{new Date(order.createdAt).toLocaleString("tr-TR")}</p>
            </div>
          </div>

          <section>
            <h3 className="font-semibold text-gray-900">Sipariş ürünleri</h3>
            <div className="mt-3 divide-y divide-gray-100 border-y border-gray-100">
              {order.items?.length ? (
                order.items.map((item, index) => (
                  <div key={item.id ?? index} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                        <Package size={17} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900">{item.productName || item.name || "Ürün"}</p>
                        <p className="mt-1 text-xs text-gray-500">Adet: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-medium tabular-nums text-gray-900">
                      {formatPrice((item.unitPrice ?? item.price ?? 0) * item.quantity, order.currency ?? "TRY")}
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-4 text-sm text-gray-500">Bu yanıtta ürün detayları bulunmuyor.</p>
              )}
            </div>
          </section>

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <span className="font-medium text-gray-700">Toplam</span>
            <span className="text-xl font-semibold tabular-nums text-gray-900">
              {formatPrice(order.totalAmount ?? order.total ?? 0, order.currency ?? "TRY")}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            {normalizedStatus.includes("ship") ? <Truck size={17} /> :
              normalizedStatus.includes("cancel") ? <XCircle size={17} /> :
              normalizedStatus.includes("deliver") || normalizedStatus.includes("complete") ? <CheckCircle2 size={17} /> :
              <Clock size={17} />}
            Durum: {getStatusLabel(order.status)}
          </div>

          {(isPendingPayment || isPaid || isProcessing || isShipped || canCancel) && (
            <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <h3 className="text-sm font-semibold text-gray-900">Sipariş işlemleri</h3>
              {isPendingPayment && (
                <p className="mt-2 text-sm leading-6 text-amber-700">
                  Ödeme onayı bekleniyor. Ödeme başarıyla tamamlanmadan sipariş hazırlamaya alınamaz.
                </p>
              )}
              {actionError && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {isPaid && (
                  <button type="button" disabled={actionLoading}
                    onClick={() => void runStatusAction(() => startProcessing(businessId, order.id), "Processing")}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#115E59] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F4C48] disabled:cursor-not-allowed disabled:opacity-60">
                    {actionLoading && <Loader2 size={15} className="animate-spin" />} Hazırlamaya Başla
                  </button>
                )}
                {isProcessing && (
                  <button type="button" disabled={actionLoading}
                    onClick={() => void runStatusAction(() => shipOrder(businessId, order.id), "Shipped")}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#115E59] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F4C48] disabled:cursor-not-allowed disabled:opacity-60">
                    {actionLoading && <Loader2 size={15} className="animate-spin" />} Kargoya Ver
                  </button>
                )}
                {isShipped && (
                  <button type="button" disabled={actionLoading}
                    onClick={() => void runStatusAction(() => deliverOrder(businessId, order.id), "Delivered")}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#115E59] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F4C48] disabled:cursor-not-allowed disabled:opacity-60">
                    {actionLoading && <Loader2 size={15} className="animate-spin" />} Teslim Edildi
                  </button>
                )}
                {canCancel && (
                  <button type="button" disabled={actionLoading}
                    onClick={() => void runStatusAction(() => cancelOrder(businessId, order.id), "Cancelled", "Bu siparişi iptal etmek istediğinizden emin misiniz? Bu işlem geri alınamaz.")}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60">
                    {actionLoading && <Loader2 size={15} className="animate-spin" />} Siparişi İptal Et
                  </button>
                )}
              </div>
            </section>
          )}
        </div>

        <footer className="sticky bottom-0 border-t border-gray-100 bg-white p-4 text-right">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Kapat
          </button>
        </footer>
      </section>
    </div>
  );
}
