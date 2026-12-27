import type { FormEvent } from "react";
import type { Category } from "../../api/categories.api";
import type { ProductDetails } from "../../api/products.api";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Input, Select, Textarea } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";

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
    <Card
      title="Ürünü düzenle"
      description={product.name}
      actions={<span className="text-xs text-ink-faint">Zorunlu alanlar * ile işaretlidir</span>}
      className="mb-6"
    >
      <form className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6" onSubmit={handleSubmit}>
        <Input
          label="Ürün adı *"
          name="name"
          required
          defaultValue={product.name}
        />
        <Input
          label="Fiyat (₺) *"
          name="price"
          type="number"
          min="0.01"
          step="0.01"
          required
          defaultValue={product.price}
        />
        <Input
          label="SKU *"
          name="sku"
          required
          defaultValue={product.sku}
          placeholder="SKU girin"
        />
        <Select
          label="Kategori *"
          name="categoryId"
          required
          defaultValue={product.categoryId}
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
          name="imageUrls"
          rows={4}
          defaultValue={(product.images?.length ? [...product.images].sort((a, b) => a.displayOrder - b.displayOrder).map(image => image.imageUrl) : [product.imageUrl ?? ""]).filter(Boolean).join("\n")}
          placeholder={"https://example.com/product-main.jpg\nhttps://example.com/product-side.jpg"}
          containerClassName="sm:col-span-2"
        />
        <Textarea
          label="Açıklama"
          name="description"
          rows={3}
          defaultValue={product.description}
          placeholder="Ürün açıklamasını girin"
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
            {saving ? "Kaydediliyor..." : "Değişiklikleri kaydet"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
