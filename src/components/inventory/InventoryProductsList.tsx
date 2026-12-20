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
    return <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">Tükendi</span>;
  }
  if (quantity <= 5) {
    return <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">Düşük stok</span>;
  }
  return <span className="inline-flex rounded-full border border-[#B9DCD5] bg-[#E6F4F1] px-2.5 py-1 text-xs font-medium text-[#115E59]">Stokta</span>;
}

function ProductIdentity({ product }: { product: Product }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-11 w-11 shrink-0 rounded-lg border border-gray-100 object-cover"
        />
      ) : (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
          <Boxes size={19} />
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate font-medium text-gray-900">{product.name}</p>
        <p className="mt-1 text-xs text-gray-400">{product.id.slice(0, 8)}</p>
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
      <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-gray-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#115E59] border-r-transparent" />
        Stok bilgileri yükleniyor...
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center px-5 py-14 text-center">
        <Boxes size={30} className="text-gray-300" />
        <p className="mt-3 font-medium text-gray-700">{search ? "Ürün bulunamadı" : "Henüz ürün yok"}</p>
        <p className="mt-1 text-sm text-gray-500">
          {search ? "Farklı bir ürün adı deneyin." : "Ürün eklediğinizde stoklarınız burada görünecek."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3 p-3 md:hidden">
        {products.map((product) => (
          <article key={product.id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <ProductIdentity product={product} />
              <StockStatus quantity={product.stockQuantity} />
            </div>
            <div className="mt-4 flex items-end justify-between gap-3 border-t border-gray-100 pt-3">
              <div>
                <p className="text-xs text-gray-500">Mevcut stok</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-gray-900">
                  {product.stockQuantity} <span className="text-xs font-normal text-gray-500">adet</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onAddStock(product)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#E6F4F1] px-3 text-xs font-semibold text-[#115E59] transition hover:bg-[#D5ECE6]"
                >
                  <Plus size={14} /> Ekle
                </button>
                <button
                  type="button"
                  disabled={product.stockQuantity <= 0}
                  onClick={() => onRemoveStock(product)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-700 transition hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={14} /> Azalt
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-175 text-left text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="px-5 py-3 font-medium">Ürün</th>
              <th className="px-5 py-3 font-medium">SKU / Ürün ID</th>
              <th className="px-5 py-3 font-medium">Mevcut stok</th>
              <th className="px-5 py-3 font-medium">Durum</th>
              <th className="px-5 py-3 text-right font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="transition hover:bg-gray-50">
                <td className="px-5 py-4"><ProductIdentity product={product} /></td>
                <td className="px-5 py-4 text-gray-500">{product.id.slice(0, 8)}</td>
                <td className="px-5 py-4">
                  <span className="font-semibold tabular-nums text-gray-900">{product.stockQuantity}</span>
                  <span className="ml-1 text-xs text-gray-500">adet</span>
                </td>
                <td className="px-5 py-4"><StockStatus quantity={product.stockQuantity} /></td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onAddStock(product)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#B9DCD5] px-3 py-2 text-xs font-medium text-[#115E59] transition hover:bg-[#E6F4F1]"
                    >
                      <Plus size={14} /> Stok ekle
                    </button>
                    <button
                      type="button"
                      disabled={product.stockQuantity <= 0}
                      onClick={() => onRemoveStock(product)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus size={14} /> Azalt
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
