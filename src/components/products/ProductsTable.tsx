import { Package, Pencil, Power, Trash2 } from "lucide-react";
import type { Product } from "../../api/products.api";

interface ProductsTableProps {
  products: Product[];
  onEdit: (product: Product) => void | Promise<void>;
  onManageVariants: (product: Product) => void;
  onDelete: (product: Product) => void | Promise<void>;
  onToggleStatus: (product: Product) => void | Promise<void>;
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
      <div className="space-y-3 p-3 md:hidden">
        {products.map((product) => (
          <article key={product.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-start gap-3">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 object-cover" />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                  <Package size={22} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-semibold text-gray-900">{product.name}</h3>
                <p className="mt-1 text-xs text-gray-400">#{product.id.slice(0, 8)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-700">{product.status}</span>
                  <span className="text-xs text-gray-500">Stok: {product.stockQuantity}</span>
                </div>
              </div>
            </div>
            <div className="mt-3 border-t border-gray-100 pt-3">
              {product.promotion ? (
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-xs text-gray-400 line-through">
                    {product.promotion.originalPrice.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}
                  </span>
                  <span className="font-bold text-[#173C2B]">
                    {product.promotion.discountedPrice.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}
                  </span>
                  <span className="text-xs font-medium text-orange-600">{product.promotion.promotionName}</span>
                </div>
              ) : (
                <span className="font-semibold text-gray-900">
                  {product.price.toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}
                </span>
              )}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => void onEdit(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700">
                <Pencil size={15} /> Düzenle
              </button>
              <button type="button" onClick={() => onManageVariants(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E5EEE8] px-3 text-sm font-medium text-[#176B45]">
                <Package size={15} /> Varyantlar
              </button>
              <button type="button" onClick={() => void onToggleStatus(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700">
                <Power size={15} /> {product.status.toLowerCase() === "active" ? "Durdur" : "Aktifleştir"}
              </button>
              <button type="button" onClick={() => void onDelete(product)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600">
                <Trash2 size={15} /> Sil
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-175 text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-5 py-3 font-medium">Ürün</th>
            <th className="px-5 py-3 font-medium">Fiyat</th>
            <th className="px-5 py-3 font-medium">Stok</th>
            <th className="px-5 py-3 font-medium">Durum</th>
            <th className="px-5 py-3 text-right text-xs font-medium text-gray-500">İşlemler</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-gray-50">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-11 w-11 border border-gray-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center bg-gray-100 text-gray-400">
                      <Package size={20} />
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="mt-1 text-xs text-gray-400">{product.id.slice(0, 8)}</p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4">
                {product.promotion ? (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 line-through">
                      {product.promotion.originalPrice.toLocaleString("tr-TR", {
                        style: "currency",
                        currency: "TRY",
                      })}
                    </span>
                    <span className="font-bold text-[#173C2B]">
                      {product.promotion.discountedPrice.toLocaleString("tr-TR", {
                        style: "currency",
                        currency: "TRY",
                      })}
                    </span>
                    <span className="text-xs font-medium text-orange-600">
                      {product.promotion.promotionName}
                    </span>
                  </div>
                ) : (
                  <span className="font-medium text-gray-800">
                    {product.price.toLocaleString("tr-TR", {
                      style: "currency",
                      currency: "TRY",
                    })}
                  </span>
                )}
              </td>
              <td className="px-5 py-4 text-gray-700">{product.stockQuantity}</td>
              <td className="px-5 py-4">
                <span className="inline-flex border border-gray-200 px-2.5 py-1 text-xs text-gray-700">
                  {product.status}
                </span>
              </td>
              <td className="px-5 py-4 text-right">
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => void onEdit(product)}
                    className="inline-flex cursor-pointer items-center gap-2 border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59]"
                  >
                    <Pencil size={15} />
                    Düzenle
                  </button>
                  <button
                    type="button"
                    onClick={() => onManageVariants(product)}
                    title="Varyantları Yönet"
                    className="inline-flex h-9 items-center gap-2 border border-[#E5EEE8] px-3 text-sm font-medium text-[#176B45] transition hover:bg-[#EAF4ED]"
                  >
                    <Package size={16} />
                    Varyantlar
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDelete(product)}
                    className="inline-flex cursor-pointer items-center gap-2 border border-red-200 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    Sil
                  </button>
                  <button
                    type="button"
                    onClick={() => void onToggleStatus(product)}
                    className="inline-flex cursor-pointer items-center gap-2 border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59]"
                  >
                    <Power size={15} />
                    {product.status.toLowerCase() === "active" ? "Durdur" : "Aktifleştir"}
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
