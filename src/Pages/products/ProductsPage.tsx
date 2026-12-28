import { useEffect, useState } from "react";
import {
  Search,
  Package,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import Modal from "../../shared/ui/Modal";
import { Input, Select } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState, Skeleton } from "../../shared/ui/States";
import { getCategories, type Category } from "../../api/categories.api";
import {
  getMyBusinesses,
  getSellerPlanFeatures,
  type SellerPlanFeatures,
} from "../../api/businesses.api";
import ProductNutritionEditor from "../../components/products/ProductNutritionEditor";
import ProductsTable from "../../components/products/ProductsTable";
import ProductEditForm from "../../components/products/ProductEditForm";
import ProductCreateForm from "../../components/products/ProductCreateForm";
import ProductVariantsTable from "../../components/products/ProductVariantsTable";
import ProductVariantCreateForm from "../../components/products/ProductVariantCreateForm";
import ProductOptionsManager from "../../components/products/ProductOptionsManager";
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

const emptyForm = {
  name: "",
  description: "",
  price: "",
  sku: "",
  categoryId: "",
  imageUrls: "",
};

export default function ProductsPage() {
  const [businessId, setBusinessId] = useState("");
  const [businesses, setBusinesses] = useState<
    { id: string; name: string }[]
  >([]);
  const [features, setFeatures] = useState<SellerPlanFeatures | null>(null);
  const [featuresLoading, setFeaturesLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<ProductDetails | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [managingProduct, setManagingProduct] = useState<ProductDetails | null>(null);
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

  const [form, setForm] = useState(emptyForm);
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
      } catch (err) {
        if (!cancelled) {
          console.error("Plan özellikleri yüklenemedi:", err);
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
      } catch (err) {
        if (!cancelled) {
          console.error("Ürünler yüklenemedi:", err);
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
    } catch (err) {
      console.error("Ürün detayları yüklenemedi:", err);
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

      const updatedProduct = await getProduct(businessId, managingProduct.id);
      setManagingProduct(updatedProduct);
      setVariantForm({ name: "", sku: "", price: "", stockQuantity: "" });
      setShowVariantForm(false);

      const result = await getProducts(businessId, page, pageSize);
      setProducts(result.items);
    } catch (err) {
      console.error("Varyant eklenemedi:", err);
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

      const updatedProduct = await getProduct(businessId, managingProduct.id);
      setManagingProduct(updatedProduct);
      setOptionGroupForm({
        name: "",
        isRequired: false,
        minSelections: "0",
        maxSelections: "1",
        displayOrder: "0",
      });
      setShowOptionGroupForm(false);
    } catch (err) {
      console.error("Seçenek grubu eklenemedi:", err);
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
      await addProductOption(businessId, managingProduct.id, optionGroupId, {
        name: optionForm.name.trim(),
        additionalPrice,
        displayOrder,
      });

      const updatedProduct = await getProduct(businessId, managingProduct.id);
      setManagingProduct(updatedProduct);
      setOptionForm({ name: "", additionalPrice: "0", displayOrder: "0" });
      setActiveOptionGroupId(null);
    } catch (err) {
      console.error("Seçenek eklenemedi:", err);
      setOptionError("Seçenek eklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setOptionSaving(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <PageHeader
        title="Ürünler"
        description="Mağazanızın ürünlerini yönetin."
        actions={
          <Button
            icon={<Plus size={17} />}
            onClick={() => {
              setForm(emptyForm);
              setFormError("");
              setShowCreateForm(true);
            }}
          >
            Yeni Ürün Ekle
          </Button>
        }
      />

      {/* PRO Product Management */}
      {featuresLoading ? (
        <Skeleton className="h-28 rounded-2xl" />
      ) : features?.products.advancedManagement ? (
        <div className="rounded-2xl border border-pine-200 bg-paper p-5 shadow-soft">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-full bg-pine-50 px-2.5 py-1 text-xs font-bold text-pine-700">PRO</span>
                <span className="text-sm font-semibold text-ink">Gelişmiş ürün yönetimi</span>
              </div>
              <p className="text-sm text-ink-muted">
                Mevcut sayfadaki ürünlerinizin durumunu takip edin.
              </p>
            </div>

            <div className="flex gap-6">
              <div>
                <p className="text-xs text-ink-muted">Aktif</p>
                <p className="mt-1 text-xl font-bold text-pine-700">
                  {products.filter((product) => product.status.toLowerCase() === "active").length}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Pasif</p>
                <p className="mt-1 text-xl font-bold text-ink-soft">
                  {products.filter((product) => product.status.toLowerCase() !== "active").length}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-3 border-t border-line pt-3 text-xs text-ink-faint">
            Bu sayılar yalnızca görüntülenen sayfadaki ürünleri kapsar.
          </p>
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-mist p-5 shadow-soft sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-pine-50 px-2.5 py-1 text-xs font-bold text-pine-700">PRO</span>
              <h3 className="text-sm font-semibold text-ink">Gelişmiş ürün yönetimini keşfedin</h3>
            </div>
            <p className="text-sm text-ink-muted">
              Ürün kataloğunuz için gelişmiş yönetim özelliklerine erişin.
            </p>
          </div>

          <Link to="/seller-plans" className="shrink-0">
            <Button>PRO'yu keşfet</Button>
          </Link>
        </div>
      )}

      {businesses.length > 1 && (
        <Select
          label="Mağaza seçin"
          value={businessId}
          onChange={(event) => {
            setBusinessId(event.target.value);
            setPage(1);
          }}
          options={businesses.map((business) => ({ value: business.id, label: business.name }))}
          containerClassName="max-w-sm"
        />
      )}

      {showCreateForm && (
        <ProductCreateForm
          value={form}
          categories={categories}
          saving={saving}
          error={formError}
          onChange={(field, value) =>
            setForm((current) => ({ ...current, [field]: value }))
          }
          onCancel={() => {
            setShowCreateForm(false);
            setFormError("");
          }}
          onSubmit={async () => {
            if (!businessId) {
              setFormError("Önce bir mağaza seçin.");
              return;
            }

            const price = Number(form.price);
            if (!form.name.trim() || !form.sku.trim() || !form.categoryId || !Number.isFinite(price) || price <= 0) {
              setFormError("Lütfen ürün adı, SKU, kategori ve geçerli bir fiyat girin.");
              return;
            }

            setSaving(true);
            setFormError("");
            try {
              await createProduct(businessId, {
                name: form.name.trim(),
                description: form.description.trim(),
                price,
                currency: 3,
                sku: form.sku.trim(),
                categoryId: form.categoryId.trim(),
                imageUrl: form.imageUrls.split(/\r?\n/).map(url => url.trim()).filter(Boolean)[0] ?? "",
                imageUrls: form.imageUrls.split(/\r?\n/).map(url => url.trim()).filter(Boolean),
              });

              setForm(emptyForm);
              setShowCreateForm(false);
              setPage(1);

              const result = await getProducts(businessId, 1, pageSize);
              setProducts(result.items);
              setTotalCount(result.totalCount);
            } catch {
              setFormError("Ürün eklenemedi. Bilgileri ve kategori kimliğini kontrol edin.");
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      {editingProduct && (
        <ProductEditForm
          key={editingProduct.id}
          product={editingProduct}
          categories={categories}
          saving={saving}
          error={formError}
          onCancel={() => {
            setEditingProduct(null);
            setFormError("");
          }}
          onSubmit={async (formData) => {
            if (!businessId) return;

            setFormError("");
            const name = String(formData.get("name") ?? "").trim();
            const sku = String(formData.get("sku") ?? "").trim();
            const description = String(formData.get("description") ?? "").trim();
            const price = Number(formData.get("price"));
            const categoryId = String(formData.get("categoryId") ?? "");

            if (!name || !sku || !categoryId || !Number.isFinite(price) || price <= 0) {
              setFormError("Lütfen zorunlu alanları doğru şekilde doldurun.");
              return;
            }

            setSaving(true);
            try {
              await updateProduct(businessId, {
                id: editingProduct.id,
                name,
                description,
                price,
                sku,
                categoryId,
                imageUrl: String(formData.get("imageUrls") ?? "").split(/\r?\n/).map(url => url.trim()).filter(Boolean)[0] ?? "",
                imageUrls: String(formData.get("imageUrls") ?? "").split(/\r?\n/).map(url => url.trim()).filter(Boolean),
                currency: 3,
              });

              const result = await getProducts(businessId, page, pageSize);
              setProducts(result.items);
              setTotalCount(result.totalCount);
              setEditingProduct(null);
            } catch {
              setFormError("Ürün güncellenemedi. Bilgileri kontrol edin.");
            } finally {
              setSaving(false);
            }
          }}
        />
      )}

      <Card>
        <div className="flex flex-col justify-between gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Ürün kataloğu</h2>
            <p className="mt-1 text-xs text-ink-muted">{totalCount} ürün</p>
          </div>

          <div className="w-full sm:max-w-xs">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Ürün ara..."
              leadingIcon={<Search size={16} />}
              aria-label="Ürün ara"
            />
          </div>
        </div>

        {error && (
          <div className="p-4">
            <Banner
              tone="danger"
              action={
                <Button variant="secondary" size="sm" onClick={() => setRefreshKey((current) => current + 1)}>
                  Tekrar dene
                </Button>
              }
            >
              {error}
            </Banner>
          </div>
        )}

        {loading ? (
          <LoadingState label="Ürünler yükleniyor..." />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={<Package size={24} aria-hidden="true" />}
            title={search ? "Ürün bulunamadı" : "Henüz ürün yok"}
            description={search ? "Farklı bir arama deneyin." : "Mağazanıza ürün ekleyerek başlayın."}
          />
        ) : (
          <ProductsTable
            products={filteredProducts}
            onEdit={async (product) => {
              if (!businessId) return;
              setFormError("");
              try {
                const details = await getProduct(businessId, product.id);
                setEditingProduct(details);
              } catch {
                setFormError("Ürün bilgileri yüklenemedi.");
              }
            }}
            onManageVariants={(product) => void openVariantManager(product.id)}
            onDelete={async (product) => {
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
            onToggleStatus={async (product) => {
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
          />
        )}

        <div className="flex items-center justify-between border-t border-line px-4 py-3 sm:px-5">
          <p className="text-xs text-ink-muted">
            Sayfa {page} / {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line text-ink-muted transition-colors hover:bg-mist disabled:opacity-40"
              aria-label="Önceki sayfa"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line text-ink-muted transition-colors hover:bg-mist disabled:opacity-40"
              aria-label="Sonraki sayfa"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </Card>

      <Modal
        open={managingProduct !== null}
        onClose={() => {
          setManagingProduct(null);
          setShowVariantForm(false);
          setVariantError("");
        }}
        title="Varyant Yönetimi"
        description={managingProduct?.name}
        size="xl"
      >
        {managingProduct && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-[15px] font-bold tracking-tight text-ink">Ürün Varyantları</h3>
                <p className="mt-1 text-[13px] text-ink-muted">
                  Her varyantın fiyatı ve stok miktarı bağımsızdır.
                </p>
              </div>

              <Button
                icon={<Plus size={15} />}
                onClick={() => {
                  setShowVariantForm((current) => !current);
                  setVariantError("");
                }}
              >
                Yeni Varyant
              </Button>
            </div>

            <ProductVariantCreateForm
              visible={showVariantForm}
              value={variantForm}
              saving={variantSaving}
              error={variantError}
              onChange={(field, value) =>
                setVariantForm((current) => ({ ...current, [field]: value }))
              }
              onCancel={() => {
                setShowVariantForm(false);
                setVariantError("");
              }}
              onSubmit={() => void handleAddVariant()}
            />

            <ProductVariantsTable variants={managingProduct.variants ?? []} />

            <ProductNutritionEditor productId={managingProduct.id} businessId={businessId} />

            <ProductOptionsManager
              groups={managingProduct.optionGroups ?? []}
              groupForm={optionGroupForm}
              showGroupForm={showOptionGroupForm}
              groupSaving={optionGroupSaving}
              groupError={optionGroupError}
              onGroupTextChange={(field, value) =>
                setOptionGroupForm((current) => ({ ...current, [field]: value }))
              }
              onGroupRequiredChange={(value) =>
                setOptionGroupForm((current) => ({ ...current, isRequired: value }))
              }
              onToggleGroupForm={() => {
                setShowOptionGroupForm((current) => !current);
                setOptionGroupError("");
              }}
              onCancelGroupForm={() => setShowOptionGroupForm(false)}
              onAddGroup={() => void handleAddOptionGroup()}
              activeGroupId={activeOptionGroupId}
              optionForm={optionForm}
              optionSaving={optionSaving}
              optionError={optionError}
              onToggleOptionForm={(groupId) => {
                setActiveOptionGroupId(activeOptionGroupId === groupId ? null : groupId);
                setOptionError("");
                setOptionForm({ name: "", additionalPrice: "0", displayOrder: "0" });
              }}
              onOptionFormChange={(field, value) =>
                setOptionForm((current) => ({ ...current, [field]: value }))
              }
              onAddOption={(groupId) => void handleAddOption(groupId)}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
