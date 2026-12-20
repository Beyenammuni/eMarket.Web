import { useEffect } from "react";
import { Minus, Plus, X } from "lucide-react";
import type { Product } from "../../api/products.api";

interface StockAdjustmentDialogProps {
  product: Product | null;
  operation: "add" | "remove";
  quantity: string;
  saving: boolean;
  error: string;
  onQuantityChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export default function StockAdjustmentDialog({
  product,
  operation,
  quantity,
  saving,
  error,
  onQuantityChange,
  onClose,
  onSubmit,
}: StockAdjustmentDialogProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, saving, onClose]);

  if (!product) return null;

  const nextStock = Math.max(
    0,
    product.stockQuantity + (operation === "add" ? 1 : -1) * (Number(quantity) || 0)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-dialog-title"
        className="w-full max-w-md rounded-t-2xl border border-gray-200 bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#115E59]">
              {operation === "add" ? <Plus size={18} /> : <Minus size={18} />}
            </span>
            <h2 id="stock-dialog-title" className="mt-3 text-lg font-semibold text-gray-900">
              {operation === "add" ? "Stok ekle" : "Stok azalt"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{product.name}</p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            aria-label="Kapat"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Mevcut stok</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-gray-900">{product.stockQuantity}</p>
          </div>
          <div className="rounded-xl border border-[#B9DCD5] bg-[#E6F4F1]/60 p-3">
            <p className="text-xs text-[#547264]">İşlem sonrası</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-[#115E59]">{nextStock}</p>
          </div>
        </div>

        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <div>
            <label htmlFor="stock-adjustment-quantity" className="mb-1.5 block text-sm font-medium text-gray-700">
              {operation === "add" ? "Eklenecek miktar" : "Çıkarılacak miktar"}
            </label>
            <input
              id="stock-adjustment-quantity"
              type="number"
              min="1"
              max={operation === "remove" ? product.stockQuantity : undefined}
              step="1"
              required
              autoFocus
              value={quantity}
              onChange={(event) => onQuantityChange(event.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-3 text-base outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="min-h-11 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 flex-1 rounded-xl bg-[#115E59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#134E4A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Kaydediliyor..."
                : operation === "add"
                  ? "Stoku artır"
                  : "Stoku azalt"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
