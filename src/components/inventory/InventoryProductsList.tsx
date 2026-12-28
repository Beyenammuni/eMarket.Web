import { Boxes } from "lucide-react";
import type { Product } from "../../api/products.api";

interface InventoryProductsListProps {
  products: Product[];
  loading: boolean;
  search: string;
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
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-xs text-ink-muted">Kayıtlı stok özeti</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-ink">
                {product.stockQuantity} <span className="text-xs font-normal text-ink-muted">adet</span>
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-150 text-left text-sm">
          <thead className="bg-mist text-[11px] text-ink-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Ürün</th>
              <th className="px-5 py-3 font-semibold">Ürün ID</th>
              <th className="px-5 py-3 font-semibold">Kayıtlı stok özeti</th>
              <th className="px-5 py-3 font-semibold">Durum</th>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
