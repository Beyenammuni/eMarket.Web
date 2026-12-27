import { Minus, Plus } from "lucide-react";
import type { Product } from "../../api/products.api";
import Modal from "../../shared/ui/Modal";
import Button from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";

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
  if (!product) return null;

  const nextStock = Math.max(
    0,
    product.stockQuantity + (operation === "add" ? 1 : -1) * (Number(quantity) || 0)
  );

  return (
    <Modal
      open={product !== null}
      onClose={() => { if (!saving) onClose(); }}
      title={
        <span className="flex items-center gap-3">
          <span className={`inline-flex h-9 w-9 items-center justify-center rounded-[10px] ${operation === "add" ? "bg-pine-50 text-pine-700" : "bg-warn-soft text-warn"}`}>
            {operation === "add" ? <Plus size={18} aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}
          </span>
          {operation === "add" ? "Stok ekle" : "Stok azalt"}
        </span>
      }
      description={product.name}
      size="sm"
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[12px] border border-line bg-mist p-3">
            <p className="text-xs text-ink-muted">Mevcut stok</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-ink">{product.stockQuantity}</p>
          </div>
          <div className="rounded-[12px] border border-pine-200 bg-pine-50/60 p-3">
            <p className="text-xs text-pine-700">İşlem sonrası</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-pine-700">{nextStock}</p>
          </div>
        </div>

        <Input
          label={operation === "add" ? "Eklenecek miktar" : "Çıkarılacak miktar"}
          type="number"
          min="1"
          max={operation === "remove" ? product.stockQuantity : undefined}
          step="1"
          required
          autoFocus
          value={quantity}
          onChange={(event) => onQuantityChange(event.target.value)}
        />

        {error && <Banner tone="danger">{error}</Banner>}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose} block>
            İptal
          </Button>
          <Button type="submit" loading={saving} block>
            {saving ? "Kaydediliyor..." : operation === "add" ? "Stoku artır" : "Stoku azalt"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
