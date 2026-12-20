import type { ProductVariant } from "../../api/products.api";

interface ProductVariantsTableProps {
  variants: ProductVariant[];
}

function formatCurrency(value: number) {
  return value.toLocaleString("tr-TR", {
    style: "currency",
    currency: "TRY",
  });
}

export default function ProductVariantsTable({
  variants,
}: ProductVariantsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#E5EEE8]">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead className="bg-[#F7FAF8] text-xs text-[#718579]">
          <tr>
            <th className="px-4 py-3 font-semibold">Varyant</th>
            <th className="px-4 py-3 font-semibold">SKU</th>
            <th className="px-4 py-3 font-semibold">Fiyat</th>
            <th className="px-4 py-3 font-semibold">Stok</th>
            <th className="px-4 py-3 font-semibold">Durum</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5EEE8]">
          {variants.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-[#82958A]">
                Henüz varyant eklenmemiş.
              </td>
            </tr>
          ) : (
            variants.map((variant) => (
              <tr key={variant.id} className="transition-colors hover:bg-[#F7FAF8]">
                <td className="px-4 py-3 font-medium text-[#173C2B]">{variant.name}</td>
                <td className="px-4 py-3 text-[#718579]">{variant.sku || "—"}</td>
                <td className="px-4 py-3">
                  {variant.promotion ? (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-400 line-through">
                        {formatCurrency(variant.promotion.originalPrice)}
                      </span>
                      <span className="font-bold text-[#173C2B]">
                        {formatCurrency(variant.promotion.discountedPrice)}
                      </span>
                      <span className="text-xs font-medium text-orange-600">
                        {variant.promotion.promotionName}
                      </span>
                    </div>
                  ) : (
                    <span className="font-semibold text-[#173C2B]">
                      {formatCurrency(variant.price)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 tabular-nums text-[#547264]">
                  {variant.stockQuantity}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      variant.isActive
                        ? "inline-flex rounded-full bg-[#EAF4ED] px-2.5 py-1 text-xs font-medium text-[#176B45]"
                        : "inline-flex rounded-full bg-[#FCEEEE] px-2.5 py-1 text-xs font-medium text-[#C45151]"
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
