import { useEffect } from "react";
import { Clock, Package, Truck, X, XCircle } from "lucide-react";
import type { Order } from "./OrdersList";

interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
}

function formatPrice(amount: number, currency = "TRY") {
  return amount.toLocaleString("tr-TR", { style: "currency", currency });
}

function getStatusLabel(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes("pending")) return "Bekliyor";
  if (normalized.includes("confirm")) return "Onaylandı";
  if (normalized.includes("process")) return "Hazırlanıyor";
  if (normalized.includes("ship")) return "Kargoda";
  if (normalized.includes("deliver")) return "Teslim edildi";
  if (normalized.includes("complete")) return "Tamamlandı";
  if (normalized.includes("cancel")) return "İptal edildi";
  if (normalized.includes("refund")) return "İade edildi";
  return status;
}

export default function OrderDetailsModal({ order, onClose }: OrderDetailsModalProps) {
  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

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
            {order.status.toLowerCase().includes("ship") ? (
              <Truck size={17} />
            ) : order.status.toLowerCase().includes("cancel") ? (
              <XCircle size={17} />
            ) : (
              <Clock size={17} />
            )}
            Durum: {getStatusLabel(order.status)}
          </div>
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
