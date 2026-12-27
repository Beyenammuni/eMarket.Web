import type { FormEvent } from "react";
import type { Category } from "../../api/categories.api";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Input, Select, Textarea } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";

export interface ProductCreateFormValues {
  name: string;
  description: string;
  price: string;
  sku: string;
  categoryId: string;
  imageUrls: string;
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
    <Card
      title="Yeni ürün ekle"
      description="Ürün bilgilerini doldurarak kataloğunuza ekleyin."
      actions={<span className="text-xs text-ink-faint">* Zorunlu alanlar</span>}
    >
      <form className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6" onSubmit={handleSubmit}>
        <Input
          label="Ürün adı *"
          required
          value={value.name}
          onChange={(event) => onChange("name", event.target.value)}
          placeholder="Örn. Organik zeytinyağı"
        />
        <Input
          label="SKU *"
          required
          value={value.sku}
          onChange={(event) => onChange("sku", event.target.value)}
          placeholder="Örn. OLV-001"
        />
        <Input
          label="Fiyat (₺) *"
          required
          type="number"
          min="0.01"
          step="0.01"
          value={value.price}
          onChange={(event) => onChange("price", event.target.value)}
          placeholder="0,00"
        />
        <Select
          label="Kategori *"
          required
          value={value.categoryId}
          onChange={(event) => onChange("categoryId", event.target.value)}
        >
          <option value="">Kategori seçin</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Textarea
          label="Ürün görselleri (her satıra bir URL, en fazla 10)"
          rows={4}
          value={value.imageUrls}
          onChange={(event) => onChange("imageUrls", event.target.value)}
          placeholder={"https://example.com/product-main.jpg\nhttps://example.com/product-side.jpg"}
          containerClassName="sm:col-span-2"
        />
        <Textarea
          label="Açıklama"
          rows={3}
          value={value.description}
          onChange={(event) => onChange("description", event.target.value)}
          placeholder="Ürün hakkında kısa bilgi..."
          containerClassName="sm:col-span-2"
        />

        {error && (
          <div className="sm:col-span-2">
            <Banner tone="danger">{error}</Banner>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
            İptal
          </Button>
          <Button type="submit" loading={saving}>
            {saving ? "Kaydediliyor..." : "Ürünü kaydet"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
