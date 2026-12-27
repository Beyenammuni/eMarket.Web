import { Package, Pencil, Power, Trash2 } from "lucide-react";
import type { Product } from "../../api/products.api";
import { formatMoney } from "../../shared/lib/format";

interface ProductsTableProps {
  products: Product[];
  onEdit: (product: Product) => void | Promise<void>;
  onManageVariants: (product: Product) => void;
  onDelete: (product: Product) => void | Promise<void>;
  onToggleStatus: (product: Product) => void | Promise<void>;
}

function PriceCell({ product }: { product: Product }) {
  if (product.promotion) {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-ink-faint line-through">
          {formatMoney(product.promotion.originalPrice)}
        </span>
        <span className="font-bold text-ink">{formatMoney(product.promotion.discountedPrice)}</span>
        <span className="text-xs font-medium text-sand-600">{product.promotion.promotionName}</span>
      </div>
    );
  }
  return <span className="font-medium text-ink-soft">{formatMoney(product.price)}</span>;
}

export default function ProductsTable({
  products,
  onEdit,
  onManageVariants,
  onDelete,
  onToggleStatus,
}: ProductsTableProps) {
  return (
    <>
      <div className="flex flex-col gap-3 p-3 md:hidden">
        {products.map((product) => (
          <article key={product.id} className="rounded-[12px] border border-line bg-paper p-4">
            <div className="flex items-start gap-3">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-14 w-14 shrink-0 rounded-[10px] border border-line object-cover" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] bg-mist text-ink-faint">
                  <Package size={22} aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-semibold text-ink">{product.name}</h3>
                <p className="mt-1 text-xs text-ink-faint">#{product.id.slice(0, 8)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-line px-2.5 py-1 text-xs text-ink-soft">{product.status}</span>
                  <span className="text-xs text-ink-muted">Stok: {product.stockQuantity}</span>
                </div>
              </div>
            </div>
            <div className="mt-3 border-t border-line pt-3">
              <PriceCell product={product} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => void onEdit(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-line px-3 text-sm font-medium text-ink-soft transition-colors hover:border-pine-400 hover:text-pine-700">
                <Pencil size={15} aria-hidden="true" /> Düzenle
              </button>
              <button type="button" onClick={() => onManageVariants(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-pine-200 px-3 text-sm font-medium text-pine-700 transition-colors hover:bg-pine-50">
                <Package size={15} aria-hidden="true" /> Varyantlar
              </button>
              <button type="button" onClick={() => void onToggleStatus(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-line px-3 text-sm font-medium text-ink-soft transition-colors hover:border-pine-400 hover:text-pine-700">
                <Power size={15} aria-hidden="true" /> {product.status.toLowerCase() === "active" ? "Durdur" : "Aktifleştir"}
              </button>
              <button type="button" onClick={() => void onDelete(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-danger/25 px-3 text-sm font-medium text-danger transition-colors hover:bg-danger-soft">
                <Trash2 size={15} aria-hidden="true" /> Sil
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-175 text-left text-sm">
          <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Ürün</th>
              <th className="px-5 py-3 font-semibold">Fiyat</th>
              <th className="px-5 py-3 font-semibold">Stok</th>
              <th className="px-5 py-3 font-semibold">Durum</th>
              <th className="px-5 py-3 text-right font-semibold">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((product) => (
              <tr key={product.id} className="transition-colors hover:bg-mist/60">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-11 w-11 rounded-[10px] border border-line object-cover"
                      />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-mist text-ink-faint">
                        <Package size={20} aria-hidden="true" />
                      </span>
                    )}
                    <div>
                      <p className="font-medium text-ink">{product.name}</p>
                      <p className="mt-0.5 text-xs text-ink-faint">{product.id.slice(0, 8)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <PriceCell product={product} />
                </td>
                <td className="px-5 py-4 tabular-nums text-ink-soft">{product.stockQuantity}</td>
                <td className="px-5 py-4">
                  <span className="inline-flex rounded-full border border-line px-2.5 py-1 text-xs text-ink-soft">
                    {product.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => void onEdit(product)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-line px-3 py-1.5 text-[13px] text-ink-soft transition-colors hover:border-pine-400 hover:text-pine-700"
                    >
                      <Pencil size={14} aria-hidden="true" />
                      Düzenle
                    </button>
                    <button
                      type="button"
                      onClick={() => onManageVariants(product)}
                      title="Varyantları Yönet"
                      className="inline-flex h-8.5 items-center gap-2 rounded-[10px] border border-pine-200 px-3 text-[13px] font-medium text-pine-700 transition-colors hover:bg-pine-50"
                    >
                      <Package size={15} aria-hidden="true" />
                      Varyantlar
                    </button>
                    <button
                      type="button"
                      onClick={() => void onToggleStatus(product)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-line px-3 py-1.5 text-[13px] text-ink-soft transition-colors hover:border-pine-400 hover:text-pine-700"
                    >
                      <Power size={14} aria-hidden="true" />
                      {product.status.toLowerCase() === "active" ? "Durdur" : "Aktifleştir"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDelete(product)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-danger/25 px-3 py-1.5 text-[13px] text-danger transition-colors hover:bg-danger-soft"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Sil
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
