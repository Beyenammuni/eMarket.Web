import { Boxes, Minus, Plus } from "lucide-react";
import type { Product } from "../../api/products.api";

interface InventoryProductsListProps {
  products: Product[];
  loading: boolean;
  search: string;
  onAddStock: (product: Product) => void;
  onRemoveStock: (product: Product) => void;
}

function StockStatus({ quantity }: { quantity: number }) {
  if (quantity === 0) {
    return <span className="inline-flex rounded-full bg-danger-soft px-2.5 py-1 text-xs font-semibold text-danger">Tükendi</span>;
  }
  if (quantity <= 5) {
    return <span className="inline-flex rounded-full bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn">Düşük stok</span>;
  }
  return <span className="inline-flex rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok">Stokta</span>;
}

function ProductIdentity({ product }: { product: Product }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-11 w-11 shrink-0 rounded-[10px] border border-line object-cover"
        />
      ) : (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-mist text-ink-faint">
          <Boxes size={19} aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate font-medium text-ink">{product.name}</p>
        <p className="mt-0.5 text-xs text-ink-faint">{product.id.slice(0, 8)}</p>
      </div>
    </div>
  );
}

export default function InventoryProductsList({
  products,
  loading,
  search,
  onAddStock,
  onRemoveStock,
}: InventoryProductsListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-ink-muted">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-pine-600 border-r-transparent" />
        Stok bilgileri yükleniyor...
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center px-5 py-14 text-center">
        <Boxes size={28} className="text-ink-faint" aria-hidden="true" />
        <p className="mt-3 font-medium text-ink-soft">{search ? "Ürün bulunamadı" : "Henüz ürün yok"}</p>
        <p className="mt-1 text-sm text-ink-muted">
          {search ? "Farklı bir ürün adı deneyin." : "Ürün eklediğinizde stoklarınız burada görünecek."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 p-3 md:hidden">
        {products.map((product) => (
          <article key={product.id} className="rounded-[12px] border border-line bg-paper p-4">
            <div className="flex items-start justify-between gap-3">
              <ProductIdentity product={product} />
              <StockStatus quantity={product.stockQuantity} />
            </div>
            <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-3">
              <div>
                <p className="text-xs text-ink-muted">Mevcut stok</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-ink">
                  {product.stockQuantity} <span className="text-xs font-normal text-ink-muted">adet</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onAddStock(product)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] bg-pine-50 px-3 text-xs font-semibold text-pine-700 transition-colors hover:bg-pine-100"
                >
                  <Plus size={14} aria-hidden="true" /> Ekle
                </button>
                <button
                  type="button"
                  disabled={product.stockQuantity <= 0}
                  onClick={() => onRemoveStock(product)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border border-line px-3 text-xs font-semibold text-ink-soft transition-colors hover:border-danger/40 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={14} aria-hidden="true" /> Azalt
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-175 text-left text-sm">
          <thead className="bg-mist text-[11px] text-ink-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Ürün</th>
              <th className="px-5 py-3 font-semibold">SKU / Ürün ID</th>
              <th className="px-5 py-3 font-semibold">Mevcut stok</th>
              <th className="px-5 py-3 font-semibold">Durum</th>
              <th className="px-5 py-3 text-right font-semibold">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((product) => (
              <tr key={product.id} className="transition-colors hover:bg-mist/60">
                <td className="px-5 py-4"><ProductIdentity product={product} /></td>
                <td className="px-5 py-4 text-ink-muted">{product.id.slice(0, 8)}</td>
                <td className="px-5 py-4">
                  <span className="font-semibold tabular-nums text-ink">{product.stockQuantity}</span>
                  <span className="ml-1 text-xs text-ink-muted">adet</span>
                </td>
                <td className="px-5 py-4"><StockStatus quantity={product.stockQuantity} /></td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onAddStock(product)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border border-pine-200 px-3 py-2 text-xs font-medium text-pine-700 transition-colors hover:bg-pine-50"
                    >
                      <Plus size={14} aria-hidden="true" /> Stok ekle
                    </button>
                    <button
                      type="button"
                      disabled={product.stockQuantity <= 0}
                      onClick={() => onRemoveStock(product)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border border-line px-3 py-2 text-xs font-medium text-ink-soft transition-colors hover:border-danger/40 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus size={14} aria-hidden="true" /> Azalt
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
