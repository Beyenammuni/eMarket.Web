import type { FormEvent } from "react";
import type { Category } from "../../api/categories.api";
import type { ProductDetails } from "../../api/products.api";

interface ProductEditFormProps {
  product: ProductDetails;
  categories: Category[];
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSubmit: (formData: FormData) => void | Promise<void>;
}

export default function ProductEditForm({
  product,
  categories,
  saving,
  error,
  onCancel,
  onSubmit,
}: ProductEditFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onSubmit(new FormData(event.currentTarget));
  };

  return (
    <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Ürünü düzenle</h2>
          <p className="mt-1 text-sm text-gray-500">{product.name}</p>
        </div>
        <span className="text-xs text-gray-400">Zorunlu alanlar * ile işaretlidir</span>
      </div>

      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="edit-product-name" className="mb-1.5 block text-sm text-gray-700">
            Ürün adı *
          </label>
          <input
            id="edit-product-name"
            name="name"
            required
            defaultValue={product.name}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div>
          <label htmlFor="edit-product-price" className="mb-1.5 block text-sm text-gray-700">
            Fiyat (₺) *
          </label>
          <input
            id="edit-product-price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            required
            defaultValue={product.price}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div>
          <label htmlFor="edit-product-sku" className="mb-1.5 block text-sm text-gray-700">
            SKU *
          </label>
          <input
            id="edit-product-sku"
            name="sku"
            required
            defaultValue={product.sku}
            placeholder="SKU girin"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div>
          <label htmlFor="edit-product-category" className="mb-1.5 block text-sm text-gray-700">
            Kategori *
          </label>
          <select
            id="edit-product-category"
            name="categoryId"
            required
            defaultValue={product.categoryId}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          >
            <option value="">Kategori seçin</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="edit-product-image" className="mb-1.5 block text-sm text-gray-700">
            Görsel URL
          </label>
          <input
            id="edit-product-image"
            name="imageUrl"
            type="url"
            defaultValue={product.imageUrl ?? ""}
            placeholder="https://..."
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="edit-product-description" className="mb-1.5 block text-sm text-gray-700">
            Açıklama
          </label>
          <textarea
            id="edit-product-description"
            name="description"
            rows={3}
            defaultValue={product.description}
            placeholder="Ürün açıklamasını girin"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-sm text-red-700 sm:col-span-2">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="min-h-10 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-lg bg-[#115E59] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#134E4A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Kaydediliyor..." : "Değişiklikleri kaydet"}
          </button>
        </div>
      </form>
    </section>
  );
}
