
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  RefreshCw,
  Tag,
  CalendarDays,
  Package,
} from "lucide-react";

import {
  getMyBusinesses
} from "../../api/businesses.api";

import {
  getProducts,
  getProduct,
  type Product,
} from "../../api/products.api";
import {
  getPromotions,
  createPromotion,
  activatePromotion,
  pausePromotion,
  cancelPromotion,
  getPromotionById,
updatePromotion,
  type Promotion,
  type DiscountType,
} from "../../api/promotions.api";

const getPromotionStatus = (status: string) => {
  switch (status.toLowerCase()) {
    case "draft":
      return { label: "Taslak", className: "bg-gray-100 text-gray-600" };
    case "scheduled":
      return { label: "Planlandı", className: "bg-blue-50 text-blue-700" };
    case "active":
      return { label: "Aktif", className: "bg-green-50 text-green-700" };
    case "paused":
      return { label: "Duraklatıldı", className: "bg-amber-50 text-amber-700" };
    case "completed":
      return { label: "Tamamlandı", className: "bg-gray-100 text-gray-600" };
    case "cancelled":
      return { label: "İptal Edildi", className: "bg-red-50 text-red-700" };
    default:
      return { label: status, className: "bg-gray-100 text-gray-600" };
  }
};

const getLocalDateTimeValue = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};
export default function PromotionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const surplusProductId = searchParams.get("surplusProductId");
  const [businessId, setBusinessId] = useState("");
  const [businesses, setBusinesses] = useState<
    { id: string; name: string }[]
  >([]);
  const [editingPromotionId, setEditingPromotionId] = useState<string | null>(null);
const [productSearch, setProductSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [saving, setSaving] = useState(false);
const [formError, setFormError] = useState("");
const [successMessage, setSuccessMessage] = useState("");
const [promotionForm, setPromotionForm] = useState({
  name: "",
  description: "",
  startsAt: "",
  endsAt: "",
  discountType: 1 as DiscountType,
  discountValue: "",
  selectedProductIds: [] as string[],
});

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      try {
        const result = await getMyBusinesses();

        if (cancelled) return;

        setBusinesses(
          result.map((business) => ({
            id: business.id,
            name: business.name,
          }))
        );

        if (result.length > 0) {
          setBusinessId(result[0].id);
        }
      } catch (error) {
        console.error("Mağazalar yüklenemedi:", error);
        if (!cancelled) {
          setError("Mağazalar yüklenemedi.");
        }
      }
    }

    void loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!businessId) {
      setPromotions([]);
      setProducts([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [promotionResult, productResult] = await Promise.all([
          getPromotions(businessId),
          getProducts(businessId, 1, 100),
        ]);

        if (cancelled) return;

        setPromotions(promotionResult);
        setProducts(productResult.items);
      } catch (error) {
        console.error("Kampanyalar yüklenemedi:", error);

        if (!cancelled) {
          setError("Kampanyalar yüklenemedi. Lütfen tekrar deneyin.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [businessId]);

  // A surplus candidate can open a prefilled campaign draft, but the seller
  // must verify expiry/storage and choose the discount before saving.
  useEffect(() => {
    if (!surplusProductId || !businessId || loading) return;

    let cancelled = false;

    const prepareCampaignDraft = async () => {
      let product = products.find((item) => item.id === surplusProductId);

      if (!product) {
        try {
          product = await getProduct(businessId, surplusProductId);
        } catch {
          if (cancelled) return;
          setError("Seçilen ürün bu mağazanın ürün kataloğunda bulunamadı.");
          setSearchParams({}, { replace: true });
          return;
        }
      }

      if (cancelled) return;

      const startsAtDate = new Date();
      startsAtDate.setMinutes(startsAtDate.getMinutes() + 2, 0, 0);
      const toLocalDateTimeInput = (date: Date) => {
        const localDate = new Date(
          date.getTime() - date.getTimezoneOffset() * 60_000
        );
        return localDate.toISOString().slice(0, 16);
      };
      const startsAt = toLocalDateTimeInput(startsAtDate);
      const endsAtDate = new Date(startsAtDate);
      endsAtDate.setDate(endsAtDate.getDate() + 3);
      const endsAt = toLocalDateTimeInput(endsAtDate);

      setPromotionForm({
        name: `Fazla Stok Değerlendirme - ${product.name}`,
        description: "Kampanya oluşturmadan önce ürünün gerçek şube stoğunu, parti/lot bilgisini, son kullanma tarihini ve saklama koşullarını doğrulayın. Bu öneri tek başına ürünün bozulmaya yakın olduğunu kanıtlamaz.",
        startsAt,
        endsAt,
        discountType: 1,
        discountValue: "",
        selectedProductIds: [product.id],
      });
      setProductSearch(product.name);
      setEditingPromotionId(null);
      setShowCreateForm(true);
      setSearchParams({}, { replace: true });
    };

    void prepareCampaignDraft();

    return () => {
      cancelled = true;
    };
  }, [businessId, loading, products, surplusProductId, setSearchParams]);

  const refreshPromotions = async () => {
    if (!businessId) return;

    try {
      setLoading(true);
      const result = await getPromotions(businessId);
      setPromotions(result);
    } catch (error) {
      console.error("Kampanyalar yenilenemedi:", error);
      setError("Kampanyalar yenilenemedi.");
    } finally {
      setLoading(false);
    }
  };

const handlePromotionAction = async (
  promotionId: string,
  action: "activate" | "pause" | "cancel"
) => {
  if (!businessId) return;

  setActionLoading(promotionId);
  setError("");
  setSuccessMessage("");

  try {
    if (action === "activate") {
      await activatePromotion(businessId, promotionId);
      setSuccessMessage("Kampanya başarıyla aktifleştirildi.");
    } else if (action === "pause") {
      await pausePromotion(businessId, promotionId);
      setSuccessMessage("Kampanya geçici olarak duraklatıldı.");
    } else {
      await cancelPromotion(businessId, promotionId);
      setSuccessMessage("Kampanya başarıyla iptal edildi.");
    }

    await refreshPromotions();
  } catch (error) {
    console.error("Kampanya işlemi başarısız:", error);
    setError("Kampanya işlemi gerçekleştirilemedi.");
  } finally {
    setActionLoading(null);
  }
};
const handleEditPromotion = async (promotionId: string) => {
  if (!businessId) return;

  setActionLoading(promotionId);
  setError("");
  setFormError("");

  try {
    const promotion = await getPromotionById(
      businessId,
      promotionId
    );

    if (promotion.items.length === 0) {
      setError("Kampanyada düzenlenecek ürün bulunamadı.");
      return;
    }

    const firstItem = promotion.items[0];

    // Formumuz şu anda tüm ürünler için ortak indirim kullanıyor.
    const hasDifferentDiscounts = promotion.items.some(
      (item) =>
        item.discountType !== firstItem.discountType ||
        item.discountValue !== firstItem.discountValue
    );

    if (hasDifferentDiscounts) {
      setError(
        "Bu kampanyadaki ürünlerin indirimleri farklı. Düzenleme için ürün bazlı indirim desteği gerekiyor."
      );
      return;
    }

    const toLocalDateTime = (value: string) => {
      const date = new Date(value);
      date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
      return date.toISOString().slice(0, 16);
    };

    setPromotionForm({
      name: promotion.name,
      description: promotion.description ?? "",
      startsAt: toLocalDateTime(promotion.startsAtUtc),
      endsAt: toLocalDateTime(promotion.endsAtUtc),
      discountType: firstItem.discountType as DiscountType,
      discountValue: String(firstItem.discountValue),
      selectedProductIds: promotion.items.map(
        (item) => item.productId
      ),
    });

    setProductSearch("");
    setEditingPromotionId(promotionId);
    setShowCreateForm(true);
  } catch (error) {
    console.error("Kampanya bilgileri alınamadı:", error);
    setError("Kampanya bilgileri alınamadı.");
  } finally {
    setActionLoading(null);
  }
};


const handleCreatePromotion = async () => {
  if (!businessId || saving) return;

  const {
    name,
    description,
    startsAt,
    endsAt,
    discountType,
    discountValue,
    selectedProductIds,
  } = promotionForm;

  if (
    !name.trim() ||
    !startsAt ||
    !endsAt ||
    !discountValue ||
    selectedProductIds.length === 0
  ) {
    setFormError("Tüm zorunlu alanları doldurun.");
    return;
  }

  const value = Number(discountValue);

  if (
    !Number.isFinite(value) ||
    value <= 0 ||
    (discountType === 1 && value > 100)
  ) {
    setFormError("İndirim değeri geçersiz.");
    return;
  }

  const startDate = new Date(startsAt);
  const endDate = new Date(endsAt);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime())
  ) {
    setFormError("Geçerli bir kampanya tarihi girin.");
    return;
  }

  if (!editingPromotionId && startDate < new Date()) {
    setFormError("Kampanya başlangıç tarihi geçmişte olamaz.");
    return;
  }

  if (endDate <= startDate || endDate <= new Date()) {
    setFormError(
      "Kampanya bitiş tarihi başlangıç tarihinden sonra ve gelecekte olmalıdır."
    );
    return;
  }

  setSaving(true);
  setFormError("");
  setSuccessMessage("");

  try {
    const requestData = {
      name: name.trim(),
      description: description.trim() || null,
      startsAtUtc: startDate.toISOString(),
      endsAtUtc: endDate.toISOString(),
      items: selectedProductIds.map((productId) => ({
        productId,
        discountType,
        discountValue: value,
      })),
    };

    const isEditing = Boolean(editingPromotionId);

    if (editingPromotionId) {
      await updatePromotion(
        businessId,
        editingPromotionId,
        requestData
      );
    } else {
      await createPromotion(businessId, requestData);
    }

    setPromotionForm({
      name: "",
      description: "",
      startsAt: "",
      endsAt: "",
      discountType: 1,
      discountValue: "",
      selectedProductIds: [],
    });

    setProductSearch("");
    setEditingPromotionId(null);
    setShowCreateForm(false);

    await refreshPromotions();

    setSuccessMessage(
      isEditing
        ? "Kampanya başarıyla güncellendi."
        : "Kampanya başarıyla oluşturuldu."
    );
  } catch (error) {
    console.error("Kampanya kaydedilemedi:", error);
    setFormError("Kampanya kaydedilemedi. Lütfen tekrar deneyin.");
  } finally {
    setSaving(false);
  }
};

const handleClosePromotionForm = () => {
  setShowCreateForm(false);
  setEditingPromotionId(null);
  setFormError("");
  setProductSearch("");

  setPromotionForm({
    name: "",
    description: "",
    startsAt: "",
    endsAt: "",
    discountType: 1,
    discountValue: "",
    selectedProductIds: [],
  });
};

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#173C2B]">
            Kampanya Yönetimi
          </h1>
          <p className="mt-1 text-sm text-[#82958A]">
            Mağazanız için kampanyalar oluşturun ve yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm(true)}
          disabled={!businessId}
          className="inline-flex h-11 items-center justify-center gap-2 bg-[#176B45] px-5 text-sm font-semibold text-white transition hover:bg-[#123D2B] disabled:opacity-50"
        >
          <Plus size={17} />
          Yeni Kampanya
        </button>
      </div>

      {businesses.length > 1 && (
        <div className="max-w-sm">
          <label className="mb-2 block text-sm font-medium text-[#547264]">
            Mağaza Seçin
          </label>
          <select
            value={businessId}
            onChange={(e) => setBusinessId(e.target.value)}
            className="h-11 w-full border border-[#E5EEE8] bg-white px-3 text-sm outline-none focus:border-[#176B45]"
          >
            {businesses.map((business) => (
              <option key={business.id} value={business.id}>
                {business.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-[#E5EEE8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#82958A]">Toplam Kampanya</span>
            <Tag size={19} className="text-[#176B45]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#173C2B]">
            {promotions.length}
          </p>
        </div>

        <div className="border border-[#E5EEE8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#82958A]">Aktif Kampanya</span>
            <CalendarDays size={19} className="text-[#176B45]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#173C2B]">
            {promotions.filter((p) =>
              p.status.toLowerCase() === "active"
            ).length}
          </p>
        </div>

        <div className="border border-[#E5EEE8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#82958A]">Kampanyalı Ürün</span>
            <Package size={19} className="text-[#176B45]" />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#173C2B]">
            {new Set(promotions.flatMap((p) =>
              p.items.map((item) => item.productId)
            )).size}
          </p>
        </div>
      </div>

{successMessage && (
  <div className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
    {successMessage}
  </div>
)}
      {error && (
        <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}


{showCreateForm && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#123D2B]/50 p-4">
    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#E5EEE8] bg-white shadow-2xl">

      <div className="flex items-center justify-between border-b border-[#E5EEE8] px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-[#173C2B]">
  {editingPromotionId ? "Kampanyayı Düzenle" : "Yeni Kampanya Oluştur"}
</h2>
<p className="mt-1 text-sm text-[#82958A]">
  {editingPromotionId
    ? "Kampanya bilgilerini ve indirim ayarlarını güncelleyin."
    : "Ürünlerinize özel indirim kampanyası oluşturun."}
</p>
        </div>

        <button
          type="button"
          onClick={handleClosePromotionForm}
          className="text-2xl text-[#82958A] hover:text-[#173C2B]"
        >
          ×
        </button>
      </div>

      <div className="space-y-6 p-6">

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#173C2B]">
            Kampanya Adı *
          </label>
          <input
            value={promotionForm.name}
            onChange={(e) =>
              setPromotionForm((current) => ({
                ...current,
                name: e.target.value,
              }))
            }
            placeholder="Örn. Kasım İndirimleri"
            className="h-11 w-full border border-[#E5EEE8] px-3 text-sm outline-none focus:border-[#176B45]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#173C2B]">
            Açıklama
          </label>
          <textarea
            value={promotionForm.description}
            onChange={(e) =>
              setPromotionForm((current) => ({
                ...current,
                description: e.target.value,
              }))
            }
            rows={3}
            placeholder="Kampanya hakkında kısa bilgi..."
            className="w-full resize-none border border-[#E5EEE8] p-3 text-sm outline-none focus:border-[#176B45]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
  <div>
    <label className="mb-2 block text-sm font-semibold text-[#173C2B]">
      Başlangıç Tarihi *
    </label>
    <input
      type="datetime-local"
   min={editingPromotionId ? undefined : getLocalDateTimeValue()}
      value={promotionForm.startsAt}
      onChange={(e) =>
        setPromotionForm((current) => ({
          ...current,
          startsAt: e.target.value,
          endsAt:
            current.endsAt && current.endsAt <= e.target.value
              ? ""
              : current.endsAt,
        }))
      }
      className="h-11 w-full border border-[#E5EEE8] px-3 text-sm outline-none focus:border-[#176B45]"
    />
  </div>

  <div>
    <label className="mb-2 block text-sm font-semibold text-[#173C2B]">
      Bitiş Tarihi *
    </label>
    <input
      type="datetime-local"
      min={promotionForm.startsAt || new Date().toISOString().slice(0, 16)}
      value={promotionForm.endsAt}
      onChange={(e) =>
        setPromotionForm((current) => ({
          ...current,
          endsAt: e.target.value,
        }))
      }
      disabled={!promotionForm.startsAt}
      className="h-11 w-full border border-[#E5EEE8] px-3 text-sm outline-none focus:border-[#176B45] disabled:cursor-not-allowed disabled:bg-gray-100"
    />
  </div>
</div>

        <div className="border-t border-[#E5EEE8] pt-5">
          <h3 className="mb-4 font-semibold text-[#173C2B]">
            İndirim Ayarları
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#547264]">
                İndirim Türü
              </label>
              <select
                value={promotionForm.discountType}
                onChange={(e) =>
                  setPromotionForm((current) => ({
                    ...current,
                    discountType: Number(e.target.value) as DiscountType,
                  }))
                }
                className="h-11 w-full border border-[#E5EEE8] bg-white px-3 text-sm outline-none focus:border-[#176B45]"
              >
                <option value={1}>Yüzdelik İndirim (%)</option>
                <option value={2}>Sabit Tutar (₺)</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#547264]">
                İndirim Değeri *
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                max={promotionForm.discountType === 1 ? 100 : undefined}
                value={promotionForm.discountValue}
                onChange={(e) =>
                  setPromotionForm((current) => ({
                    ...current,
                    discountValue: e.target.value,
                  }))
                }
                placeholder={
                  promotionForm.discountType === 1 ? "Örn. 20" : "Örn. 50"
                }
                className="h-11 w-full border border-[#E5EEE8] px-3 text-sm outline-none focus:border-[#176B45]"
              />
            </div>
          </div>
        </div>

{promotionForm.discountValue &&
  Number(promotionForm.discountValue) > 0 &&
  promotionForm.selectedProductIds.length > 0 && (
    <div className="border border-[#E5EEE8] bg-[#F7FAF8] p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-[#173C2B]">
          İndirim Önizlemesi
        </h3>
        <span className="text-xs text-[#82958A]">
          Tahmini fiyatlar
        </span>
      </div>

      <div className="space-y-3">
        {products
          .filter((product) =>
            promotionForm.selectedProductIds.includes(product.id)
          )
          .map((product) => {
            const discountValue = Number(promotionForm.discountValue);

            const discountedPrice =
              promotionForm.discountType === 1
                ? product.price * (1 - discountValue / 100)
                : Math.max(0, product.price - discountValue);

            const discountAmount = product.price - discountedPrice;

            return (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EEE8] pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium text-[#173C2B]">
                    {product.name}
                  </p>
                  <p className="text-xs text-[#82958A]">
                    {promotionForm.discountType === 1
                      ? `%${discountValue} indirim`
                      : `${discountValue.toLocaleString("tr-TR")} ₺ indirim`}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[#82958A] line-through">
                    {product.price.toLocaleString("tr-TR", {
                      style: "currency",
                      currency: "TRY",
                    })}
                  </p>

                  <p className="font-bold text-[#176B45]">
                    {discountedPrice.toLocaleString("tr-TR", {
                      style: "currency",
                      currency: "TRY",
                    })}
                  </p>

                  <p className="text-xs text-[#176B45]">
                    {discountAmount.toLocaleString("tr-TR", {
                      style: "currency",
                      currency: "TRY",
                    })}{" "}
                    tasarruf
                  </p>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  )}
        <div className="border-t border-[#E5EEE8] pt-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-[#173C2B]">
                Kampanyaya Dahil Ürünler *
              </h3>
              <p className="mt-1 text-xs text-[#82958A]">
                İndirim uygulanacak ürünleri seçin.
              </p>
            </div>

            <span className="text-sm font-semibold text-[#176B45]">
              {promotionForm.selectedProductIds.length} ürün seçildi
            </span>
          </div>

       <div className="space-y-3">
  <div className="flex flex-wrap items-center justify-between gap-2">
    <span className="text-sm font-semibold text-[#173C2B]">
      Kampanyaya Dahil Edilecek Ürünler
    </span>

    <span className="bg-[#EAF4ED] px-3 py-1 text-xs font-semibold text-[#176B45]">
      {promotionForm.selectedProductIds.length} ürün seçildi
    </span>
  </div>

  <input
    type="text"
    value={productSearch}
    onChange={(e) => setProductSearch(e.target.value)}
    placeholder="Ürün adıyla ara..."
    className="h-11 w-full border border-[#E5EEE8] px-3 text-sm outline-none focus:border-[#176B45]"
  />

  <div className="max-h-64 space-y-2 overflow-y-auto border border-[#E5EEE8] p-3">
    {products.filter((product) =>
      product.name.toLocaleLowerCase("tr-TR").includes(
        productSearch.toLocaleLowerCase("tr-TR").trim()
      )
    ).length === 0 ? (
      <p className="py-6 text-center text-sm text-[#82958A]">
        Ürün bulunamadı.
      </p>
    ) : (
      products
        .filter((product) =>
          product.name.toLocaleLowerCase("tr-TR").includes(
            productSearch.toLocaleLowerCase("tr-TR").trim()
          )
        )
        .map((product) => {
          const selected =
            promotionForm.selectedProductIds.includes(product.id);

          return (
            <label
              key={product.id}
              className={`flex cursor-pointer items-center justify-between gap-3 border p-3 transition ${
                selected
                  ? "border-[#176B45] bg-[#F0F7F2]"
                  : "border-[#E5EEE8] hover:bg-[#F7FAF8]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={(e) =>
                    setPromotionForm((current) => ({
                      ...current,
                      selectedProductIds: e.target.checked
                        ? [...current.selectedProductIds, product.id]
                        : current.selectedProductIds.filter(
                            (id) => id !== product.id
                          ),
                    }))
                  }
                  className="h-4 w-4 accent-[#176B45]"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#173C2B]">
                    {product.name}
                  </p>
                  <p className="text-xs text-[#82958A]">
                    Stok: {product.stockQuantity}
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-sm font-semibold text-[#173C2B]">
                {product.price.toLocaleString("tr-TR", {
                  style: "currency",
                  currency: "TRY",
                })}
              </span>
            </label>
          );
        })
    )}
  </div>
</div>
        </div>

        {formError && (
          <div className="border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {formError}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-[#E5EEE8] pt-5">
          <button
            type="button"
            onClick={handleClosePromotionForm}
            className="h-11 border border-[#E5EEE8] px-5 text-sm font-medium text-[#547264] hover:bg-[#F7FAF8]"
          >
            Vazgeç
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleCreatePromotion()}
            className="h-11 bg-[#176B45] px-6 text-sm font-semibold text-white transition hover:bg-[#123D2B] disabled:opacity-50"
          >
           {saving
  ? "Kaydediliyor..."
  : editingPromotionId
    ? "Değişiklikleri Kaydet"
    : "Kampanyayı Oluştur"}
          </button>
        </div>
      </div>
    </div>
  </div>
)}


      <div className="border border-[#E5EEE8] bg-white">
        <div className="flex items-center justify-between border-b border-[#E5EEE8] p-5">
          <h2 className="font-semibold text-[#173C2B]">
            Kampanyalarınız
          </h2>

          <button
            type="button"
            onClick={() => void refreshPromotions()}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-[#547264] hover:text-[#176B45]"
          >
            <RefreshCw size={16} />
            Yenile
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#82958A]">
            Kampanyalar yükleniyor...
          </div>
        ) : promotions.length === 0 ? (
          <div className="p-12 text-center">
            <Tag size={32} className="mx-auto text-[#A8C4B2]" />
            <h3 className="mt-4 font-semibold text-[#173C2B]">
              Henüz kampanya bulunmuyor
            </h3>
            <p className="mt-2 text-sm text-[#82958A]">
              İlk kampanyanızı oluşturarak ürünlerinize indirim uygulayın.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5EEE8]">
            {promotions.map((promotion) => (
              <div
                key={promotion.promotionId}
                className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
              >
                <div>
                  <h3 className="font-semibold text-[#173C2B]">
                    {promotion.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#82958A]">
                    {promotion.items.length} ürün
                    {" · "}
                    {new Date(promotion.startsAtUtc).toLocaleDateString("tr-TR")}
                    {" – "}
                    {new Date(promotion.endsAtUtc).toLocaleDateString("tr-TR")}
                  </p>
<div className="mt-4 space-y-2">
  {promotion.items.map((item) => (
    <div
      key={item.productId}
      className="flex flex-wrap items-center justify-between gap-3 bg-[#F7FAF8] px-3 py-2"
    >
      <span className="text-sm text-[#547264]">
        {item.productName}
      </span>

      <div className="flex items-center gap-3 text-sm">
        <span className="text-[#82958A] line-through">
          {item.originalPrice.toLocaleString("tr-TR")} ₺
        </span>

        <span className="font-semibold text-[#176B45]">
          {item.discountedPrice.toLocaleString("tr-TR")} ₺
        </span>
      </div>
    </div>
  ))}
</div>
                  {(() => {
  const status = getPromotionStatus(promotion.status);

  return (
    <span
      className={`mt-2 inline-flex items-center px-3 py-1 text-xs font-semibold ${status.className}`}
    >
      {status.label}
    </span>
  );
})()}
                </div>

                <div className="flex flex-wrap gap-2">
                  {["draft", "scheduled", "paused"].includes(
  promotion.status.toLowerCase()
) && (
  <button
    type="button"
    onClick={() => void handleEditPromotion(promotion.promotionId)}
    className="border border-[#E5EEE8] px-3 py-2 text-sm text-[#547264] hover:bg-[#F7FAF8]"
  >
    Düzenle
  </button>
)}
  {promotion.status.toLowerCase() === "active" && (
    <button
      type="button"
      disabled={actionLoading === promotion.promotionId}
      onClick={() =>
        void handlePromotionAction(promotion.promotionId, "pause")
      }
      className="border border-[#E5EEE8] px-3 py-2 text-sm text-[#547264] hover:bg-[#F7FAF8] disabled:opacity-50"
    >
      Duraklat
    </button>
  )}

  {promotion.status.toLowerCase() === "paused" && (
    <button
      type="button"
      disabled={actionLoading === promotion.promotionId}
      onClick={() =>
        void handlePromotionAction(promotion.promotionId, "activate")
      }
      className="border border-[#176B45] px-3 py-2 text-sm text-[#176B45] hover:bg-[#EAF4ED] disabled:opacity-50"
    >
      Aktifleştir
    </button>
  )}

  {["draft", "scheduled", "active", "paused"].includes(
    promotion.status.toLowerCase()
  ) && (
    <button
      type="button"
      disabled={actionLoading === promotion.promotionId}
      onClick={() => {
        if (
          window.confirm(
            "Bu kampanyayı iptal etmek istediğinize emin misiniz?"
          )
        ) {
          void handlePromotionAction(promotion.promotionId, "cancel");
        }
      }}
      className="border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
      İptal Et
    </button>
  )}
</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
