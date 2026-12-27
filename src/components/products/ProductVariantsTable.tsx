import type { ProductVariant } from "../../api/products.api";
import { formatMoney } from "../../shared/lib/format";

interface ProductVariantsTableProps {
  variants: ProductVariant[];
}

export default function ProductVariantsTable({
  variants,
}: ProductVariantsTableProps) {
  return (
    <div className="overflow-x-auto rounded-[12px] border border-line">
      <table className="w-full min-w-155 text-left text-sm">
        <thead className="bg-mist text-[11px] text-ink-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">Varyant</th>
            <th className="px-4 py-3 font-semibold">SKU</th>
            <th className="px-4 py-3 font-semibold">Fiyat</th>
            <th className="px-4 py-3 font-semibold">Stok</th>
            <th className="px-4 py-3 font-semibold">Durum</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {variants.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">
                Henüz varyant eklenmemiş.
              </td>
            </tr>
          ) : (
            variants.map((variant) => (
              <tr key={variant.id} className="transition-colors hover:bg-mist/60">
                <td className="px-4 py-3 font-medium text-ink">{variant.name}</td>
                <td className="px-4 py-3 text-ink-muted">{variant.sku || "—"}</td>
                <td className="px-4 py-3">
                  {variant.promotion ? (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-ink-faint line-through">
                        {formatMoney(variant.promotion.originalPrice)}
                      </span>
                      <span className="font-bold text-ink">
                        {formatMoney(variant.promotion.discountedPrice)}
                      </span>
                      <span className="text-xs font-medium text-sand-600">
                        {variant.promotion.promotionName}
                      </span>
                    </div>
                  ) : (
                    <span className="font-semibold text-ink">
                      {formatMoney(variant.price)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 tabular-nums text-ink-soft">
                  {variant.stockQuantity}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      variant.isActive
                        ? "inline-flex rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok"
                        : "inline-flex rounded-full bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger"
                    }
                  >
                    {variant.isActive ? "Aktif" : "Pasif"}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
