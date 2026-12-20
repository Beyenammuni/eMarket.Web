import { Store } from "lucide-react";
import type { Category } from "../../api/categories.api";
import type { Product } from "../../api/products.api";

type StockAction = "add" | "remove";

type Props = {
  products: Product[];
  filteredProducts: Product[];
  categories: Category[];
  productsLoading: boolean;
  productsError: string;
  productsTotalCount: number;
  productsPageSize: number;
  productsPage: number;
  deletingProductId: string | null;
  onPageChange: (updater: (page: number) => number) => void;
  onStockChange: (product: Product, action: StockAction) => void;
  onEditProduct: (product: Product) => void;
  onDeactivateProduct: (product: Product) => void;
  onActivateProduct: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
};

export default function BusinessProductsList({
  products,
  filteredProducts,
  categories,
  productsLoading,
  productsError,
  productsTotalCount,
  productsPageSize,
  productsPage,
  deletingProductId,
  onPageChange,
  onStockChange,
  onEditProduct,
  onDeactivateProduct,
  onActivateProduct,
  onDeleteProduct,
}: Props) {
  const totalPages = Math.ceil(productsTotalCount / productsPageSize);

  return (
    <>
      {productsLoading && (
        <div className="mt-6 rounded-xl bg-gray-50 px-6 py-10 text-center">
          <p className="text-sm text-gray-500">Ürünler yükleniyor...</p>
        </div>
      )}

      {productsError && !productsLoading && (
        <div className="mt-6 rounded-xl bg-red-50 px-6 py-4 text-center">
          <p className="text-sm text-red-600">{productsError}</p>
        </div>
      )}

      {!productsLoading && !productsError && products.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center">
          <Store size={30} className="mx-auto text-gray-400" />
          <p className="mt-3 text-sm font-medium text-gray-700">
            Henüz ürün bulunmuyor.
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Bu mağazaya ürün eklediğinizde burada görünecek.
          </p>
        </div>
      )}

      {!productsLoading && !productsError && products.length > 0 && (
        <div className="mt-6 space-y-4">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-4">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-slate-200/80"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-100 text-teal-700 ring-1 ring-teal-100">
                    <Store size={22} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {product.name}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Kategori:{" "}
                    {categories.find((category) => category.id === product.categoryId)?.name ?? "—"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Stok: {product.stockQuantity}
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2 border-t border-slate-100 pt-3 sm:w-auto sm:shrink-0 sm:justify-end sm:border-0 sm:pt-0">
                <div className="min-w-20 text-left sm:text-right">
                  <p className="text-sm font-bold tabular-nums text-slate-900">
                    {product.price.toFixed(2)} ₺
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {product.status === "Active"
                      ? "Aktif"
                      : product.status === "Draft"
                        ? "Taslak"
                        : product.status === "Inactive"
                          ? "Pasif"
                          : "Arşivlendi"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStockChange(product, "add")}
                  className="min-h-9 cursor-pointer rounded-xl border border-teal-100 bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:border-teal-300 hover:bg-teal-100 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1"
                >
                  + Stok Ekle
                </button>
                <button
                  type="button"
                  onClick={() => onStockChange(product, "remove")}
                  className="min-h-9 cursor-pointer rounded-xl border border-orange-100 bg-orange-50/70 px-3 py-2 text-xs font-semibold text-orange-700 transition hover:border-orange-300 hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-1"
                >
                  − Stok Azalt
                </button>
                <button
                  type="button"
                  onClick={() => onEditProduct(product)}
                  className="min-h-9 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1"
                >
                  Düzenle
                </button>

                {product.status === "Active" && (
                  <button
                    type="button"
                    onClick={() => onDeactivateProduct(product)}
                    className="min-h-9 cursor-pointer rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-1"
                  >
                    Devre Dışı Bırak
                  </button>
                )}

                {(product.status === "Draft" || product.status === "Inactive") && (
                  <button
                    type="button"
                    onClick={() => onActivateProduct(product.id)}
                    className="min-h-9 cursor-pointer rounded-xl border border-teal-100 bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:border-teal-300 hover:bg-teal-100 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1"
                  >
                    Aktifleştir
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onDeleteProduct(product.id)}
                  disabled={deletingProductId === product.id}
                  className="min-h-9 cursor-pointer rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingProductId === product.id ? "Siliniyor..." : "Sil"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!productsLoading && !productsError && productsTotalCount > productsPageSize && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Sayfa {productsPage} / {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={productsPage === 1}
              onClick={() => onPageChange((page) => page - 1)}
              className="min-h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Önceki
            </button>
            <button
              type="button"
              disabled={productsPage >= totalPages}
              onClick={() => onPageChange((page) => page + 1)}
              className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sonraki
            </button>
          </div>
        </div>
      )}
    </>
  );
}
