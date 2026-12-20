import { Plus } from "lucide-react";
import type { Category } from "../../api/categories.api";

type Props = {
  categories: Category[];
  productSearch: string;
  onProductSearchChange: (value: string) => void;
  productCategoryFilter: string;
  onProductCategoryFilterChange: (value: string) => void;
  productPageSize: number;
  onProductPageSizeChange: (size: number) => void;
  onClearFilters: () => void;
  onAddProduct: () => void;
};

export default function BusinessProductsToolbar({
  categories,
  productSearch,
  onProductSearchChange,
  productCategoryFilter,
  onProductCategoryFilterChange,
  productPageSize,
  onProductPageSizeChange,
  onClearFilters,
  onAddProduct,
}: Props) {
  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-950">Ürünler</h2>
          <p className="mt-1 text-sm text-gray-500">
            Bu mağazanın ürünlerini yönetin.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddProduct}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-950/10 transition hover:from-emerald-900 hover:to-teal-800"
        >
          <Plus size={17} />
          Ürün Ekle
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:mt-6 sm:grid-cols-2 sm:p-4 lg:grid-cols-4">
        <input
          type="text"
          placeholder="Ürün ara..."
          value={productSearch}
          onChange={(event) => onProductSearchChange(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
        />
        <select
          value={productCategoryFilter}
          onChange={(event) => onProductCategoryFilterChange(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
        >
          <option value="">Tüm kategoriler</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          value={productPageSize}
          onChange={(event) => onProductPageSizeChange(Number(event.target.value))}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
        >
          <option value={10}>10 ürün</option>
          <option value={20}>20 ürün</option>
          <option value={50}>50 ürün</option>
        </select>
        <button
          type="button"
          onClick={onClearFilters}
          className="min-h-11 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-white hover:text-slate-900"
        >
          Filtreleri Temizle
        </button>
      </div>
    </>
  );
}
