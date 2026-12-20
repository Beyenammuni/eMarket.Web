import { useEffect, useState } from "react";
import {
  Search,
  Package,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Power,
  X
} from "lucide-react";
import { getCategories, type Category } from "../../api/categories.api";
import {
  getMyBusinesses,
  getSellerPlanFeatures,
  type SellerPlanFeatures,
} from "../../api/businesses.api";
import ProductNutritionEditor from "../../components/products/ProductNutritionEditor";
import {
  getProducts,
  getProduct,
  deleteProduct,
  createProduct,
  activateProduct,
  deactivateProduct,
  updateProduct,
  addProductVariant,
  addProductOptionGroup,
  addProductOption,
  type Product,
  type ProductDetails,
} from "../../api/products.api";

export default function ProductsPage() {
  const [businessId, setBusinessId] = useState("");
  const [businesses, setBusinesses] = useState<
    { id: string; name: string }[]
  >([]);
  const [features, setFeatures] =
  useState<SellerPlanFeatures | null>(null);

const [featuresLoading, setFeaturesLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
const [editingProduct, setEditingProduct] =
  useState<ProductDetails | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [showCreateForm, setShowCreateForm] = useState(false);
const [saving, setSaving] = useState(false);
const [formError, setFormError] = useState("");
const [managingProduct, setManagingProduct] =
  useState<ProductDetails | null>(null);
const [activeOptionGroupId, setActiveOptionGroupId] = useState<string | null>(null);
const [optionSaving, setOptionSaving] = useState(false);
const [optionError, setOptionError] = useState("");

const [optionForm, setOptionForm] = useState({
  name: "",
  additionalPrice: "0",
  displayOrder: "0",
});
  const [showOptionGroupForm, setShowOptionGroupForm] = useState(false);
const [optionGroupSaving, setOptionGroupSaving] = useState(false);
const [optionGroupError, setOptionGroupError] = useState("");


const [optionGroupForm, setOptionGroupForm] = useState({
  name: "",
  isRequired: false,
  minSelections: "0",
  maxSelections: "1",
  displayOrder: "0",
});
const [showVariantForm, setShowVariantForm] = useState(false);

const [variantSaving, setVariantSaving] = useState(false);

const [variantError, setVariantError] = useState("");

const [variantForm, setVariantForm] = useState({
  name: "",
  sku: "",
  price: "",
  stockQuantity: "",
});

const [form, setForm] = useState({
  name: "",
  description: "",
  price: "",
  sku: "",
  categoryId: "",
  imageUrl: "",
});
  const pageSize = 10;
  useEffect(() => {
  if (!businessId) {
    setFeatures(null);
    return;
  }

  let cancelled = false;

  async function loadFeatures() {
    setFeaturesLoading(true);

    try {
      const result = await getSellerPlanFeatures(businessId);

      if (!cancelled) {
        setFeatures(result);
      }
    } catch (error) {
      if (!cancelled) {
        console.error("Plan özellikleri yüklenemedi:", error);
        setFeatures(null);
      }
    } finally {
      if (!cancelled) {
        setFeaturesLoading(false);
      }
    }
  }

  void loadFeatures();

  return () => {
    cancelled = true;
  };
}, [businessId]);

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const result = await getMyBusinesses();
        setBusinesses(result);

        if (result.length > 0) {
          setBusinessId(result[0].id);
        }
      } catch {
        setError("Mağazalar yüklenemedi.");
        setLoading(false);
      }
    }

    void loadBusinesses();
  }, []);

 useEffect(() => {
  if (!businessId) {
    setProducts([]);
    setCategories([]);
    setLoading(false);
    return;
  }

  let cancelled = false;

  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const [categoryResult, productResult] = await Promise.all([
        getCategories(businessId),
        getProducts(businessId, page, pageSize),
      ]);

      if (cancelled) return;

      setCategories(
        categoryResult.filter(
          (category) => category.status.toLowerCase() === "active"
        )
      );

      setProducts(productResult.items);
      setTotalCount(productResult.totalCount);
    } catch (error) {
      if (!cancelled) {
        console.error("Ürünler yüklenemedi:", error);
        setError("Ürünler yüklenemedi. Lütfen tekrar deneyin.");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  void loadProducts();

  return () => {
    cancelled = true;
  };
}, [businessId, page, refreshKey]);

  const filteredProducts = products.filter((product) =>
    product.name.toLocaleLowerCase("tr-TR").includes(
      search.toLocaleLowerCase("tr-TR")
    )
  );

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const openVariantManager = async (productId: string) => {
  if (!businessId) return;

  try {
    setError("");

    const product = await getProduct(businessId, productId);

    setManagingProduct(product);
    setShowVariantForm(false);
    setVariantError("");
  } catch (error) {
    console.error("Ürün detayları yüklenemedi:", error);
    setError("Ürün detayları yüklenemedi.");
  }
};

const handleAddVariant = async () => {
  if (!businessId || !managingProduct) return;

  if (!variantForm.name.trim() || !variantForm.price.trim()) {
    setVariantError("Varyant adı ve fiyatı zorunludur.");
    return;
  }

  const price = Number(variantForm.price);
  const stockQuantity = Number(variantForm.stockQuantity || 0);

  if (!Number.isFinite(price) || price < 0 ||
      !Number.isInteger(stockQuantity) || stockQuantity < 0) {
    setVariantError("Fiyat veya stok miktarı geçersiz.");
    return;
  }

  setVariantSaving(true);
  setVariantError("");

  try {
    await addProductVariant(
      businessId,
      managingProduct.id,
      {
        name: variantForm.name.trim(),
        sku: variantForm.sku.trim() || null,
        price,
        stockQuantity,
      }
    );

    const updatedProduct = await getProduct(
      businessId,
      managingProduct.id
    );

    setManagingProduct(updatedProduct);
    setVariantForm({
      name: "",
      sku: "",
      price: "",
      stockQuantity: "",
    });

    setShowVariantForm(false);

    const result = await getProducts(businessId, page, pageSize);
    setProducts(result.items);
  } catch (error) {
    console.error("Varyant eklenemedi:", error);
    setVariantError("Varyant eklenemedi. Lütfen tekrar deneyin.");
  } finally {
    setVariantSaving(false);
  }
};

const handleAddOptionGroup = async () => {
  if (!businessId || !managingProduct) return;

  if (!optionGroupForm.name.trim()) {
    setOptionGroupError("Grup adı zorunludur.");
    return;
  }

  const minSelections = Number(optionGroupForm.minSelections);
  const maxSelections = Number(optionGroupForm.maxSelections);
  const displayOrder = Number(optionGroupForm.displayOrder);

  if (
    !Number.isInteger(minSelections) ||
    !Number.isInteger(maxSelections) ||
    !Number.isInteger(displayOrder) ||
    minSelections < 0 ||
    maxSelections < 1 ||
    minSelections > maxSelections ||
    displayOrder < 0
  ) {
    setOptionGroupError("Seçim değerleri geçersiz.");
    return;
  }

  setOptionGroupSaving(true);
  setOptionGroupError("");

  try {
    await addProductOptionGroup(businessId, managingProduct.id, {
      name: optionGroupForm.name.trim(),
      isRequired: optionGroupForm.isRequired,
      minSelections,
      maxSelections,
      displayOrder,
    });

    const updatedProduct = await getProduct(
      businessId,
      managingProduct.id
    );

    setManagingProduct(updatedProduct);
    setOptionGroupForm({
      name: "",
      isRequired: false,
      minSelections: "0",
      maxSelections: "1",
      displayOrder: "0",
    });
    setShowOptionGroupForm(false);
  } catch (error) {
    console.error("Seçenek grubu eklenemedi:", error);
    setOptionGroupError("Seçenek grubu eklenemedi.");
  } finally {
    setOptionGroupSaving(false);
  }
};

const handleAddOption = async (optionGroupId: string) => {
  if (!businessId || !managingProduct) return;

  if (!optionForm.name.trim()) {
    setOptionError("Seçenek adı zorunludur.");
    return;
  }

  const additionalPrice = Number(optionForm.additionalPrice);
  const displayOrder = Number(optionForm.displayOrder);

  if (
    !Number.isFinite(additionalPrice) ||
    additionalPrice < 0 ||
    !Number.isInteger(displayOrder) ||
    displayOrder < 0
  ) {
    setOptionError("Fiyat veya sıralama değeri geçersiz.");
    return;
  }

  setOptionSaving(true);
  setOptionError("");

  try {
    await addProductOption(
      businessId,
      managingProduct.id,
      optionGroupId,
      {
        name: optionForm.name.trim(),
        additionalPrice,
        displayOrder,
      }
    );

    const updatedProduct = await getProduct(
      businessId,
      managingProduct.id
    );

    setManagingProduct(updatedProduct);
    setOptionForm({
      name: "",
      additionalPrice: "0",
      displayOrder: "0",
    });
    setActiveOptionGroupId(null);
  } catch (error) {
    console.error("Seçenek eklenemedi:", error);
    setOptionError("Seçenek eklenemedi. Lütfen tekrar deneyin.");
  } finally {
    setOptionSaving(false);
  }
};

  return (
    <div className="pazora-workspace space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Ürünler
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Mağazanızın ürünlerini yönetin.
          </p>
        </div>

     <button
  type="button"
  onClick={() => {
    setFormError("");
    setShowCreateForm(true);
  }}
  className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#115E59] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#134E4A]"
>
  <Plus size={18} />
  Yeni Ürün Ekle
</button>
           </div>

      {/* PRO Product Management */}
      {featuresLoading ? (
        <div className="h-28 animate-pulse border border-gray-200 bg-gray-50" />
      ) : features?.products.advancedManagement ? (
        <div className="border border-[#B9DCD5] bg-white p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="bg-[#D5ECE7] px-2 py-1 text-xs font-bold text-[#134E4A]">
                  PRO
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  Gelişmiş ürün yönetimi
                </span>
              </div>
              <p className="text-sm text-gray-500">
                Mevcut sayfadaki ürünlerinizin durumunu takip edin.
              </p>
            </div>

            <div className="flex gap-6">
              <div>
                <p className="text-xs text-gray-500">Aktif</p>
                <p className="mt-1 text-xl font-bold text-[#115E59]">
                  {products.filter(
                    (product) => product.status.toLowerCase() === "active"
                  ).length}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Pasif</p>
                <p className="mt-1 text-xl font-bold text-gray-700">
                  {products.filter(
                    (product) => product.status.toLowerCase() !== "active"
                  ).length}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-400">
            Bu sayılar yalnızca görüntülenen sayfadaki ürünleri kapsar.
          </p>
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-4 border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="bg-[#D5ECE7] px-2 py-1 text-xs font-bold text-[#134E4A]">
                PRO
              </span>
              <h3 className="text-sm font-semibold text-gray-900">
                Gelişmiş ürün yönetimini keşfedin
              </h3>
            </div>
            <p className="text-sm text-gray-500">
              Ürün kataloğunuz için gelişmiş yönetim özelliklerine erişin.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.location.assign("/seller-plans")}
            className="shrink-0 bg-[#115E59] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#134E4A]"
          >
            PRO'yu keşfet
          </button>
        </div>
      )}

      {businesses.length > 1 && (
        <div className="max-w-sm">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Mağaza seçin
          </label>
          <select
            value={businessId}
            onChange={(event) => {
              setBusinessId(event.target.value);
              setPage(1);
            }}
            className="w-full border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
          >
            {businesses.map((business) => (
              <option key={business.id} value={business.id}>
                {business.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {showCreateForm && (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
    <h2 className="text-lg font-semibold text-gray-900">
      Yeni ürün ekle
    </h2>

    <form
      className="mt-5 grid gap-4 sm:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();

        if (!businessId) {
          setFormError("Önce bir mağaza seçin.");
          return;
        }

        setSaving(true);
        setFormError("");

        try {
          await createProduct(businessId, {
            name: form.name.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            currency: 3,
            sku: form.sku.trim(),
            categoryId: form.categoryId.trim(),
            imageUrl: form.imageUrl.trim(),
          });

          setForm({
            name: "",
            description: "",
            price: "",
            sku: "",
            categoryId: "",
            imageUrl: "",
          });

          setShowCreateForm(false);
          setPage(1);

          const result = await getProducts(businessId, 1, pageSize);
          setProducts(result.items);
          setTotalCount(result.totalCount);
        } catch {
          setFormError(
            "Ürün eklenemedi. Bilgileri ve kategori kimliğini kontrol edin."
          );
        } finally {
          setSaving(false);
        }
      }}
    >
      <div>
        <label className="mb-1.5 block text-sm text-gray-700">
          Ürün adı *
        </label>
        <input
          required
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-gray-700">
          SKU *
        </label>
        <input
          required
          value={form.sku}
          onChange={(e) =>
            setForm({ ...form, sku: e.target.value })
          }
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-gray-700">
          Fiyat (₺) *
        </label>
        <input
          required
          type="number"
          min="0.01"
          step="0.01"
          value={form.price}
          onChange={(e) =>
            setForm({ ...form, price: e.target.value })
          }
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div>
  <label className="mb-1.5 block text-sm text-gray-700">
    Kategori *
  </label>

  <select
    required
    value={form.categoryId}
    onChange={(e) =>
      setForm({ ...form, categoryId: e.target.value })
    }
    className="w-full border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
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
        <label className="mb-1.5 block text-sm text-gray-700">
          Görsel URL
        </label>
        <input
          type="url"
          value={form.imageUrl}
          onChange={(e) =>
            setForm({ ...form, imageUrl: e.target.value })
          }
          placeholder="https://..."
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm text-gray-700">
          Açıklama
        </label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      {formError && (
        <p className="text-sm text-red-600 sm:col-span-2">
          {formError}
        </p>
      )}

      <div className="flex justify-end gap-3 sm:col-span-2">
        <button
          type="button"
          onClick={() => setShowCreateForm(false)}
          className="border cursor-pointer border-gray-200 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          İptal
        </button>

        <button
          type="submit"
          disabled={saving}
          className="bg-[#115E59] cursor-pointer px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#134E4A] disabled:opacity-50"
        >
          {saving ? "Kaydediliyor..." : "Ürünü kaydet"}
        </button>
      </div>
    </form>
  </div>
)}
{editingProduct && (
  <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
    <h2 className="text-lg font-semibold text-gray-900">
      Ürünü düzenle
    </h2>

    <form
      className="mt-5 grid gap-4 sm:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();

        if (!businessId) return;

        const formData = new FormData(event.currentTarget);

        setFormError("");
        const name = String(formData.get("name") ?? "").trim();
        const sku = String(formData.get("sku") ?? "").trim();
        const description = String(formData.get("description") ?? "").trim();
        const price = Number(formData.get("price"));
        const categoryId = String(formData.get("categoryId") ?? "");

        if (!name || !sku || !description || !categoryId || !Number.isFinite(price) || price <= 0) {
          setFormError("Lütfen tüm zorunlu alanları doğru şekilde doldurun.");
          return;
        }

        setSaving(true);
        try {
          await updateProduct(businessId, {
            id: editingProduct.id,
            name: String(formData.get("name")).trim(),
            description: String(formData.get("description")).trim(),
            price: Number(formData.get("price")),
            sku: String(formData.get("sku")).trim(),
            categoryId: String(formData.get("categoryId")),
            imageUrl: String(formData.get("imageUrl")).trim(),
            currency: 3,
          });

          const result = await getProducts(
            businessId,
            page,
            pageSize
          );

          setProducts(result.items);
          setTotalCount(result.totalCount);
          setEditingProduct(null);
        } catch {
          setFormError("Ürün güncellenemedi. Bilgileri kontrol edin.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <div>
        <label className="mb-1.5 block text-sm text-gray-700">
          Ürün adı *
        </label>
        <input
          name="name"
          required
          defaultValue={editingProduct.name}
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-gray-700">
          Fiyat (₺) *
        </label>
        <input
          name="price"
          type="number"
          min="0.01"
          step="0.01"
          required
          defaultValue={editingProduct.price}
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-gray-700">
          SKU *
        </label>
        <input
          name="sku"
          required
          defaultValue={editingProduct.sku}
          placeholder="SKU girin"
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm text-gray-700">
          Kategori *
        </label>
        <select
          name="categoryId"
          required
          defaultValue={editingProduct.categoryId}
          className="w-full border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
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
        <label className="mb-1.5 block text-sm text-gray-700">
          Görsel URL
        </label>
        <input
          name="imageUrl"
          type="url"
          defaultValue={editingProduct.imageUrl ?? ""}
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-sm text-gray-700">
          Açıklama
        </label>
        <textarea
          name="description"
          rows={3}
          defaultValue={editingProduct.description}
          placeholder="Ürün açıklamasını girin"
          className="w-full border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        />
      </div>

      {formError && (
        <p className="sm:col-span-2 text-sm text-red-600">
          {formError}
        </p>
      )}

      <div className="flex gap-3 sm:col-span-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-[#115E59] cursor-pointer px-5 py-2.5 text-sm font-medium text-white hover:bg-[#134E4A] disabled:opacity-50"
        >
          {saving ? "Kaydediliyor..." : "Değişiklikleri kaydet"}
        </button>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setFormError("");
          }}
          className="border cursor-pointer border-gray-200 px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          İptal
        </button>
        
      </div>
      
    </form>
  </div>
)}


      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Ürün kataloğu
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {totalCount} ürün
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Ürün ara..."
              className="w-full border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#115E59]"
            />
          </div>
        </div>

        {error && (
          <div className="m-4 flex items-center gap-2 bg-red-50 p-3 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
              className="ml-auto cursor-pointer inline-flex items-center gap-1 font-medium"
            >
              <RefreshCw size={14} />
              Tekrar dene
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-gray-500">
            <RefreshCw size={17} className="animate-spin" />
            Ürünler yükleniyor...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-14 text-center">
            <Package size={32} className="text-gray-300" />
            <p className="mt-3 font-medium text-gray-800">
              {search ? "Ürün bulunamadı" : "Henüz ürün yok"}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {search
                ? "Farklı bir arama deneyin."
                : "Mağazanıza ürün ekleyerek başlayın."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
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
                {filteredProducts.map((product) => (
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
                          <p className="font-medium text-gray-900">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {product.id.slice(0, 8)}
                          </p>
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
                    <td className="px-5 py-4 text-gray-700">
                      {product.stockQuantity}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex border border-gray-200 px-2.5 py-1 text-xs text-gray-700">
                        {product.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
  <button
    type="button"
    onClick={async () => {
  if (!businessId) return;

  setFormError("");

  try {
    const details = await getProduct(businessId, product.id);
    setEditingProduct(details);
  } catch {
    setFormError("Ürün bilgileri yüklenemedi.");
  }
}}
    className="inline-flex cursor-pointer items-center gap-2 border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59]"
  >
    <Pencil size={15} />
    Düzenle
  </button>
  <button
  type="button"
  onClick={() => void openVariantManager(product.id)}
  title="Varyantları Yönet"
  className="inline-flex h-9 items-center gap-2 border border-[#E5EEE8] px-3 text-sm font-medium text-[#176B45] transition hover:bg-[#EAF4ED]"
>
  <Package size={16} />
  Varyantlar
</button>
  <button
  type="button"
  onClick={async () => {
    if (!businessId) return;

    const confirmed = window.confirm(
      "Bu ürünü silmek istediğinizden emin misiniz?"
    );

    if (!confirmed) return;

    try {
      await deleteProduct(businessId, product.id);

      const result = await getProducts(businessId, page, pageSize);

      if (result.items.length === 0 && page > 1) {
        setTotalCount(result.totalCount);
        setPage((current) => Math.max(1, current - 1));
      } else {
        setProducts(result.items);
        setTotalCount(result.totalCount);
      }

      setFormError("");
    } catch {
      setFormError("Ürün silinemedi. Lütfen tekrar deneyin.");
    }
  }}
  className="ml-2 inline-flex cursor-pointer items-center gap-2 border border-red-200 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
>
  <Trash2 size={15} />
  Sil
</button>
<button
  type="button"
  onClick={async () => {
    if (!businessId) return;

    try {
      if (product.status.toLowerCase() === "active") {
        await deactivateProduct(businessId, product.id);
      } else {
        await activateProduct(businessId, product.id);
      }

      const result = await getProducts(businessId, page, pageSize);
      setProducts(result.items);
      setTotalCount(result.totalCount);
    } catch {
      setFormError("Ürün durumu değiştirilemedi.");
    }
  }}
  className="ml-2 inline-flex cursor-pointer items-center gap-2 border border-gray-200 px-3 py-2 text-sm text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59]"
>
  <Power size={15} />
  {product.status.toLowerCase() === "active" ? "Durdur" : "Aktifleştir"}
</button>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
          <p className="text-xs text-gray-500">
            Sayfa {page} / {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="border cursor-pointer border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Önceki sayfa"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="border cursor-pointer border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Sonraki sayfa"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>
      {managingProduct && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#123D2B]/45 p-4">
    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#E5EEE8] bg-white shadow-2xl">

      <div className="flex items-center justify-between border-b border-[#E5EEE8] px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-[#173C2B]">
            Varyant Yönetimi
          </h2>
          <p className="mt-1 text-sm text-[#718579]">
            {managingProduct.name}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setManagingProduct(null);
            setShowVariantForm(false);
            setVariantError("");
          }}
          className="flex h-9 w-9 items-center justify-center text-[#547264] transition hover:bg-[#F7FAF8]"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-5 p-6">

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-[#173C2B]">
              Ürün Varyantları
            </h3>
            <p className="mt-1 text-sm text-[#82958A]">
              Her varyantın fiyatı ve stok miktarı bağımsızdır.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowVariantForm((current) => !current);
              setVariantError("");
            }}
            className="inline-flex items-center justify-center gap-2 bg-[#176B45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123D2B]"
          >
            <Plus size={16} />
            Yeni Varyant
          </button>
        </div>

        {showVariantForm && (
          <div className="border border-[#E5EEE8] bg-[#F7FAF8] p-5">
            <h4 className="mb-4 font-semibold text-[#173C2B]">
              Yeni Varyant Ekle
            </h4>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#547264]">
                  Varyant Adı *
                </label>
                <input
                  value={variantForm.name}
                  onChange={(e) =>
                    setVariantForm((current) => ({
                      ...current,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Örn. Siyah / M"
                  className="w-full border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#176B45]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#547264]">
                  SKU
                </label>
                <input
                  value={variantForm.sku}
                  onChange={(e) =>
                    setVariantForm((current) => ({
                      ...current,
                      sku: e.target.value,
                    }))
                  }
                  placeholder="Örn. TSH-BLK-M"
                  className="w-full border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#176B45]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#547264]">
                  Fiyat (₺) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={variantForm.price}
                  onChange={(e) =>
                    setVariantForm((current) => ({
                      ...current,
                      price: e.target.value,
                    }))
                  }
                  placeholder="450.00"
                  className="w-full border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#176B45]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#547264]">
                  Stok Miktarı
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={variantForm.stockQuantity}
                  onChange={(e) =>
                    setVariantForm((current) => ({
                      ...current,
                      stockQuantity: e.target.value,
                    }))
                  }
                  placeholder="0"
                  className="w-full border border-[#E5EEE8] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#176B45]"
                />
              </div>
            </div>

            {variantError && (
              <p className="mt-3 text-sm text-red-600">
                {variantError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowVariantForm(false);
                  setVariantError("");
                }}
                className="border border-[#E5EEE8] px-4 py-2 text-sm font-medium text-[#547264] hover:bg-white"
              >
                Vazgeç
              </button>

              <button
                type="button"
                disabled={variantSaving}
                onClick={() => void handleAddVariant()}
                className="bg-[#176B45] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#123D2B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {variantSaving ? "Kaydediliyor..." : "Varyantı Kaydet"}
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto border border-[#E5EEE8]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7FAF8] text-xs text-[#718579]">
              <tr>
                <th className="px-4 py-3 font-semibold">Varyant</th>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Fiyat</th>
                <th className="px-4 py-3 font-semibold">Stok</th>
                <th className="px-4 py-3 font-semibold">Durum</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5EEE8]">
              {managingProduct.variants.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#82958A]">
                    Henüz varyant eklenmemiş.
                  </td>
                </tr>
              ) : (
                managingProduct.variants.map((variant) => (
                  <tr key={variant.id} className="hover:bg-[#F7FAF8]">
                    <td className="px-4 py-3 font-medium text-[#173C2B]">
                      {variant.name}
                    </td>
                    <td className="px-4 py-3 text-[#718579]">
                      {variant.sku || "—"}
                    </td>
                    <td className="px-4 py-3">
  {variant.promotion ? (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-gray-400 line-through">
        {variant.promotion.originalPrice.toLocaleString("tr-TR", {
          style: "currency",
          currency: "TRY",
        })}
      </span>

      <span className="font-bold text-[#173C2B]">
        {variant.promotion.discountedPrice.toLocaleString("tr-TR", {
          style: "currency",
          currency: "TRY",
        })}
      </span>

      <span className="text-xs font-medium text-orange-600">
        {variant.promotion.promotionName}
      </span>
    </div>
  ) : (
    <span className="font-semibold text-[#173C2B]">
      {variant.price.toLocaleString("tr-TR", {
        style: "currency",
        currency: "TRY",
      })}
    </span>
  )}
</td>
                    <td className="px-4 py-3 text-[#547264]">
                      {variant.stockQuantity}
                    </td>
                    <td className="px-4 py-3">
                      <span className={variant.isActive
                        ? "bg-[#EAF4ED] px-2.5 py-1 text-xs font-medium text-[#176B45]"
                        : "bg-[#FCEEEE] px-2.5 py-1 text-xs font-medium text-[#C45151]"
                      }>
                        {variant.isActive ? "Aktif" : "Pasif"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <ProductNutritionEditor productId={managingProduct.id} businessId={businessId} />

       {/* Option Groups */}
<div className="mt-8 border-t border-[#E5EEE8] pt-6">
  <div className="flex items-center justify-between gap-4">
    <div>
      <h3 className="text-lg font-semibold text-[#173C2B]">
        Ürün Seçenekleri
      </h3>
      <p className="mt-1 text-sm text-[#82958A]">
        Beden, renk ve ürün seçeneklerini yönetin.
      </p>
    </div>

    <button
      type="button"
      onClick={() => {
        setShowOptionGroupForm((current) => !current);
        setOptionGroupError("");
      }}
      className="inline-flex h-10 items-center gap-2 border border-[#176B45] px-4 text-sm font-semibold text-[#176B45] transition hover:bg-[#EAF4ED]"
    >
      <Plus size={16} />
      Yeni Seçenek Grubu
    </button>
  </div>

  {showOptionGroupForm && (
    <div className="mt-5 border border-[#E5EEE8] bg-[#F8FBF9] p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-medium text-[#173C2B]">
            Grup Adı
          </label>
          <input
            value={optionGroupForm.name}
            onChange={(e) =>
              setOptionGroupForm((current) => ({
                ...current,
                name: e.target.value,
              }))
            }
            placeholder="Örn. Beden, Renk, Ekstralar"
            className="h-11 w-full border border-[#DCE8DF] bg-white px-3 text-sm outline-none focus:border-[#176B45]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#173C2B]">
            Minimum Seçim
          </label>
          <input
            type="number"
            min="0"
            value={optionGroupForm.minSelections}
            onChange={(e) =>
              setOptionGroupForm((current) => ({
                ...current,
                minSelections: e.target.value,
              }))
            }
            className="h-11 w-full border border-[#DCE8DF] bg-white px-3 text-sm outline-none focus:border-[#176B45]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#173C2B]">
            Maksimum Seçim
          </label>
          <input
            type="number"
            min="1"
            value={optionGroupForm.maxSelections}
            onChange={(e) =>
              setOptionGroupForm((current) => ({
                ...current,
                maxSelections: e.target.value,
              }))
            }
            className="h-11 w-full border border-[#DCE8DF] bg-white px-3 text-sm outline-none focus:border-[#176B45]"
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-[#173C2B] sm:col-span-2">
          <input
            type="checkbox"
            checked={optionGroupForm.isRequired}
            onChange={(e) =>
              setOptionGroupForm((current) => ({
                ...current,
                isRequired: e.target.checked,
              }))
            }
            className="h-4 w-4 accent-[#176B45]"
          />
          Bu grup zorunlu olarak seçilmeli
        </label>
      </div>

      {optionGroupError && (
        <p className="mt-3 text-sm text-red-600">{optionGroupError}</p>
      )}

      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setShowOptionGroupForm(false)}
          className="h-10 border border-[#DCE8DF] px-4 text-sm text-[#547264] hover:bg-white"
        >
          Vazgeç
        </button>

        <button
          type="button"
          disabled={optionGroupSaving}
          onClick={() => void handleAddOptionGroup()}
          className="h-10 bg-[#176B45] px-5 text-sm font-semibold text-white transition hover:bg-[#125536] disabled:opacity-60"
        >
          {optionGroupSaving ? "Kaydediliyor..." : "Grubu Kaydet"}
        </button>
      </div>
    </div>
  )}

  <div className="mt-5 space-y-3">
    {(managingProduct.optionGroups ?? []).map((group) => (
      <div
        key={group.id}
        className="border border-[#E5EEE8] bg-white p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-semibold text-[#173C2B]">
              {group.name}
            </h4>
            <p className="mt-1 text-xs text-[#82958A]">
              {group.isRequired ? "Zorunlu" : "İsteğe bağlı"}
              {" · "}
              En az {group.minSelections}, en fazla {group.maxSelections} seçim
            </p>
          </div>

          <div className="flex items-center gap-3">
  <span className="text-xs text-[#82958A]">
    {group.options?.length ?? 0} seçenek
  </span>

  <button
    type="button"
    onClick={() => {
      setActiveOptionGroupId(
        activeOptionGroupId === group.id ? null : group.id
      );
      setOptionError("");
      setOptionForm({
        name: "",
        additionalPrice: "0",
        displayOrder: "0",
      });
    }}
    className="text-sm font-semibold text-[#176B45] hover:underline"
  >
    + Seçenek Ekle
  </button>
</div>
        </div>
        {activeOptionGroupId === group.id && (
  <div className="mt-5 border-t border-[#E5EEE8] pt-4">
    <div className="grid gap-3 sm:grid-cols-3">
      <input
        value={optionForm.name}
        onChange={(e) =>
          setOptionForm((current) => ({
            ...current,
            name: e.target.value,
          }))
        }
        placeholder="Seçenek adı"
        className="h-10 border border-[#DCE8DF] px-3 text-sm outline-none focus:border-[#176B45]"
      />

      <input
        type="number"
        min="0"
        step="0.01"
        value={optionForm.additionalPrice}
        onChange={(e) =>
          setOptionForm((current) => ({
            ...current,
            additionalPrice: e.target.value,
          }))
        }
        placeholder="Ek fiyat (₺)"
        className="h-10 border border-[#DCE8DF] px-3 text-sm outline-none focus:border-[#176B45]"
      />

      <input
        type="number"
        min="0"
        step="1"
        value={optionForm.displayOrder}
        onChange={(e) =>
          setOptionForm((current) => ({
            ...current,
            displayOrder: e.target.value,
          }))
        }
        placeholder="Sıralama"
        className="h-10 border border-[#DCE8DF] px-3 text-sm outline-none focus:border-[#176B45]"
      />
    </div>

    {optionError && (
      <p className="mt-2 text-sm text-red-600">{optionError}</p>
    )}

    <div className="mt-3 flex justify-end">
      <button
        type="button"
        disabled={optionSaving}
        onClick={() => void handleAddOption(group.id)}
        className="bg-[#176B45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123D2B] disabled:opacity-60"
      >
        {optionSaving ? "Kaydediliyor..." : "Seçeneği Kaydet"}
      </button>
    </div>
  </div>
)}

<div className="mt-4 flex flex-wrap gap-2">
  {(group.options ?? []).map((option) => (
    <span
      key={option.id}
      className="inline-flex items-center gap-2 border border-[#E5EEE8] bg-[#F7FAF8] px-3 py-2 text-sm text-[#173C2B]"
    >
      {option.name}
      {option.additionalPrice > 0 && (
        <span className="font-semibold text-[#176B45]">
          +{option.additionalPrice.toLocaleString("tr-TR")} ₺
        </span>
      )}
      {!option.isActive && (
        <span className="text-xs text-red-500">Pasif</span>
      )}
    </span>
  ))}
</div>
      </div>
    ))}

    {(managingProduct.optionGroups ?? []).length === 0 && (
      <p className="border border-dashed border-[#DCE8DF] py-6 text-center text-sm text-[#82958A]">
        Henüz seçenek grubu eklenmedi.
      </p>
    )}
  </div>
</div>
      </div>
    </div>
  </div>
)}
    </div>
    
  );
}
