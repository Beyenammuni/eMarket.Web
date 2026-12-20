import type { FormEvent } from "react";
import type { Category } from "../../api/categories.api";

export interface ProductCreateFormValues {
  name: string;
  description: string;
  price: string;
  sku: string;
  categoryId: string;
  imageUrl: string;
}

interface ProductCreateFormProps {
  value: ProductCreateFormValues;
  categories: Category[];
  saving: boolean;
  error: string;
  onChange: (field: keyof ProductCreateFormValues, value: string) => void;
  onCancel: () => void;
  onSubmit: () => void | Promise<void>;
}

export default function ProductCreateForm({
  value,
  categories,
  saving,
  error,
  onChange,
  onCancel,
  onSubmit,
}: ProductCreateFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onSubmit();
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Yeni ürün ekle</h2>
          <p className="mt-1 text-sm text-gray-500">Ürün bilgilerini doldurarak kataloğunuza ekleyin.</p>
        </div>
        <span className="text-xs text-gray-400">* Zorunlu alanlar</span>
      </div>

      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="new-product-name" className="mb-1.5 block text-sm font-medium text-gray-700">
            Ürün adı *
          </label>
          <input
            id="new-product-name"
            required
            value={value.name}
            onChange={(event) => onChange("name", event.target.value)}
            placeholder="Örn. Organik zeytinyağı"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div>
          <label htmlFor="new-product-sku" className="mb-1.5 block text-sm font-medium text-gray-700">
            SKU *
          </label>
          <input
            id="new-product-sku"
            required
            value={value.sku}
            onChange={(event) => onChange("sku", event.target.value)}
            placeholder="Örn. OLV-001"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div>
          <label htmlFor="new-product-price" className="mb-1.5 block text-sm font-medium text-gray-700">
            Fiyat (₺) *
          </label>
          <input
            id="new-product-price"
            required
            type="number"
            min="0.01"
            step="0.01"
            value={value.price}
            onChange={(event) => onChange("price", event.target.value)}
            placeholder="0,00"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div>
          <label htmlFor="new-product-category" className="mb-1.5 block text-sm font-medium text-gray-700">
            Kategori *
          </label>
          <select
            id="new-product-category"
            required
            value={value.categoryId}
            onChange={(event) => onChange("categoryId", event.target.value)}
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
          <label htmlFor="new-product-image" className="mb-1.5 block text-sm font-medium text-gray-700">
            Görsel URL
          </label>
          <input
            id="new-product-image"
            type="url"
            value={value.imageUrl}
            onChange={(event) => onChange("imageUrl", event.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="new-product-description" className="mb-1.5 block text-sm font-medium text-gray-700">
            Açıklama
          </label>
          <textarea
            id="new-product-description"
            rows={3}
            value={value.description}
            onChange={(event) => onChange("description", event.target.value)}
            placeholder="Ürün hakkında kısa bilgi..."
            className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#115E59] focus:ring-2 focus:ring-[#115E59]/10"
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
            {saving ? "Kaydediliyor..." : "Ürünü kaydet"}
          </button>
        </div>
      </form>
    </section>
  );
}
