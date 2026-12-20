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
          <p className="mt-1 text-xs text-gray-500">
            Bu mağazaya ürün eklediğinizde burada görünecek.
          </p>
        </div>
      )}

      {!productsLoading && !productsError && products.length > 0 && (
        <div className="mt-6 space-y-3">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4"
            >
              <div className="flex min-w-0 items-center gap-4">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0F766E]">
                    <Store size={22} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {product.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Kategori:{" "}
                    {categories.find((category) => category.id === product.categoryId)?.name ?? "—"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Stok: {product.stockQuantity}
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0 sm:gap-3">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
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
                  className="cursor-pointer rounded-lg border border-[#B9DCD5] bg-white px-3 py-2 text-xs font-semibold text-[#0F766E] transition hover:bg-[#E6F4F1]"
                >
                  + Stok Ekle
                </button>
                <button
                  type="button"
                  onClick={() => onStockChange(product, "remove")}
                  className="cursor-pointer rounded-lg border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                >
                  − Stok Azalt
                </button>
                <button
                  type="button"
                  onClick={() => onEditProduct(product)}
                  className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-teal-500 hover:text-[#0F766E]"
                >
                  Düzenle
                </button>

                {product.status === "Active" && (
                  <button
                    type="button"
                    onClick={() => onDeactivateProduct(product)}
                    className="cursor-pointer rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Devre Dışı Bırak
                  </button>
                )}

                {(product.status === "Draft" || product.status === "Inactive") && (
                  <button
                    type="button"
                    onClick={() => onActivateProduct(product.id)}
                    className="cursor-pointer rounded-lg border border-[#B9DCD5] bg-white px-3 py-2 text-xs font-semibold text-[#0F766E] transition hover:bg-[#E6F4F1]"
                  >
                    Aktifleştir
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onDeleteProduct(product.id)}
                  disabled={deletingProductId === product.id}
                  className="cursor-pointer rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingProductId === product.id ? "Siliniyor..." : "Sil"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!productsLoading && !productsError && productsTotalCount > productsPageSize && (
        <div className="mt-6 flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Sayfa {productsPage} / {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={productsPage === 1}
              onClick={() => onPageChange((page) => page - 1)}
              className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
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
