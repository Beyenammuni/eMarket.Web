interface ProductVariantFormValues {
  name: string;
  sku: string;
  price: string;
  stockQuantity: string;
}

type ProductVariantFormField = keyof ProductVariantFormValues;

interface ProductVariantCreateFormProps {
  visible: boolean;
  value: ProductVariantFormValues;
  saving: boolean;
  error: string;
  onChange: (field: ProductVariantFormField, value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export default function ProductVariantCreateForm({
  visible,
  value,
  saving,
  error,
  onChange,
  onCancel,
  onSubmit,
}: ProductVariantCreateFormProps) {
  if (!visible) return null;

  return (
    <section className="rounded-xl border border-[#E5EEE8] bg-[#F7FAF8] p-4 sm:p-5">
      <h4 className="mb-4 font-semibold text-[#173C2B]">Yeni Varyant Ekle</h4>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="variant-name" className="mb-1.5 block text-sm font-medium text-[#547264]">
            Varyant Adı *
          </label>
          <input
            id="variant-name"
            value={value.name}
            onChange={(event) => onChange("name", event.target.value)}
            placeholder="Örn. Siyah / M"
            className="w-full rounded-lg border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
          />
        </div>

        <div>
          <label htmlFor="variant-sku" className="mb-1.5 block text-sm font-medium text-[#547264]">
            SKU
          </label>
          <input
            id="variant-sku"
            value={value.sku}
            onChange={(event) => onChange("sku", event.target.value)}
            placeholder="Örn. TSH-BLK-M"
            className="w-full rounded-lg border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
          />
        </div>

        <div>
          <label htmlFor="variant-price" className="mb-1.5 block text-sm font-medium text-[#547264]">
            Fiyat (₺) *
          </label>
          <input
            id="variant-price"
            type="number"
            min="0"
            step="0.01"
            value={value.price}
            onChange={(event) => onChange("price", event.target.value)}
            placeholder="450.00"
            className="w-full rounded-lg border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
          />
        </div>

        <div>
          <label htmlFor="variant-stock" className="mb-1.5 block text-sm font-medium text-[#547264]">
            Stok Miktarı
          </label>
          <input
            id="variant-stock"
            type="number"
            min="0"
            step="1"
            value={value.stockQuantity}
            onChange={(event) => onChange("stockQuantity", event.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/10"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="min-h-10 rounded-lg border border-[#E5EEE8] bg-white px-4 py-2 text-sm font-medium text-[#547264] transition hover:bg-gray-50 disabled:opacity-50"
        >
          Vazgeç
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onSubmit}
          className="min-h-10 rounded-lg bg-[#176B45] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#123D2B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Kaydediliyor..." : "Varyantı Kaydet"}
        </button>
      </div>
    </section>
  );
}
