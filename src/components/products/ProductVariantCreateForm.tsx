import Button from "../../shared/ui/Button";
import { Input } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";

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
    <section className="rounded-[12px] border border-line bg-mist/60 p-4 sm:p-5">
      <h4 className="mb-4 text-[15px] font-bold tracking-tight text-ink">Yeni Varyant Ekle</h4>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Varyant Adı *"
          value={value.name}
          onChange={(event) => onChange("name", event.target.value)}
          placeholder="Örn. Siyah / M"
        />
        <Input
          label="SKU"
          value={value.sku}
          onChange={(event) => onChange("sku", event.target.value)}
          placeholder="Örn. TSH-BLK-M"
        />
        <Input
          label="Fiyat (₺) *"
          type="number"
          min="0"
          step="0.01"
          value={value.price}
          onChange={(event) => onChange("price", event.target.value)}
          placeholder="450.00"
        />
        <Input
          label="Stok Miktarı"
          type="number"
          min="0"
          step="1"
          value={value.stockQuantity}
          onChange={(event) => onChange("stockQuantity", event.target.value)}
          placeholder="0"
        />
      </div>

      {error && <Banner tone="danger" className="mt-3">{error}</Banner>}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
          Vazgeç
        </Button>
        <Button type="button" loading={saving} onClick={onSubmit}>
          {saving ? "Kaydediliyor..." : "Varyantı Kaydet"}
        </Button>
      </div>
    </section>
  );
}
