import { useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  Tag,
  CalendarDays,
  Package,
} from "lucide-react";

import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import Modal from "../../shared/ui/Modal";
import { Checkbox, Input, Select, Textarea } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatMoney, formatDate } from "../../shared/lib/format";
import { getPromotionStatusView, statusToneClass } from "../../shared/lib/status";
import {
  getMyBusinesses
} from "../../api/businesses.api";

import {
  getProducts,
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

const getLocalDateTimeValue = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const emptyForm = {
  name: "",
  description: "",
  startsAt: "",
  endsAt: "",
  discountType: 1 as DiscountType,
  discountValue: "",
  selectedProductIds: [] as string[],
};

export default function PromotionsPage() {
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
  const [promotionForm, setPromotionForm] = useState(emptyForm);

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
          result.map((business) => ({ id: business.id, name: business.name }))
        );
        if (result.length > 0) {
          setBusinessId(result[0].id);
        }
      } catch (err) {
        console.error("Mağazalar yüklenemedi:", err);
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
      } catch (err) {
        console.error("Kampanyalar yüklenemedi:", err);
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

  const refreshPromotions = async () => {
    if (!businessId) return;

    try {
      setLoading(true);
      const result = await getPromotions(businessId);
      setPromotions(result);
    } catch (err) {
      console.error("Kampanyalar yenilenemedi:", err);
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
    } catch (err) {
      console.error("Kampanya işlemi başarısız:", err);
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
      const promotion = await getPromotionById(businessId, promotionId);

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
        selectedProductIds: promotion.items.map((item) => item.productId),
      });

      setProductSearch("");
      setEditingPromotionId(promotionId);
      setShowCreateForm(true);
    } catch (err) {
      console.error("Kampanya bilgileri alınamadı:", err);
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
        await updatePromotion(businessId, editingPromotionId, requestData);
      } else {
        await createPromotion(businessId, requestData);
      }

      setPromotionForm(emptyForm);
      setProductSearch("");
      setEditingPromotionId(null);
      setShowCreateForm(false);

      await refreshPromotions();

      setSuccessMessage(
        isEditing
          ? "Kampanya başarıyla güncellendi."
          : "Kampanya başarıyla oluşturuldu."
      );
    } catch (err) {
      console.error("Kampanya kaydedilemedi:", err);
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
    setPromotionForm(emptyForm);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <PageHeader
        title="Kampanya Yönetimi"
        description="Mağazanız için kampanyalar oluşturun ve yönetin."
        actions={
          <Button
            icon={<Plus size={17} />}
            onClick={() => setShowCreateForm(true)}
            disabled={!businessId}
          >
            Yeni Kampanya
          </Button>
        }
      />

      {businesses.length > 1 && (
        <Select
          label="Mağaza Seçin"
          value={businessId}
          onChange={(e) => setBusinessId(e.target.value)}
          options={businesses.map((business) => ({ value: business.id, label: business.name }))}
          containerClassName="max-w-sm"
        />
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Toplam Kampanya" value={String(promotions.length)} icon={Tag} />
        <StatCard
          label="Aktif Kampanya"
          value={String(promotions.filter((p) => p.status.toLowerCase() === "active").length)}
          icon={CalendarDays}
          tone="pine"
        />
        <StatCard
          label="Kampanyalı Ürün"
          value={String(new Set(promotions.flatMap((p) => p.items.map((item) => item.productId))).size)}
          icon={Package}
          tone="sand"
        />
      </section>

      {successMessage && <Banner tone="ok">{successMessage}</Banner>}
      {error && <Banner tone="danger">{error}</Banner>}

      <Modal
        open={showCreateForm}
        onClose={handleClosePromotionForm}
        title={editingPromotionId ? "Kampanyayı Düzenle" : "Yeni Kampanya Oluştur"}
        description={
          editingPromotionId
            ? "Kampanya bilgilerini ve indirim ayarlarını güncelleyin."
            : "Ürünlerinize özel indirim kampanyası oluşturun."
        }
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={handleClosePromotionForm}>
              Vazgeç
            </Button>
            <Button disabled={saving} loading={saving} onClick={() => void handleCreatePromotion()}>
              {saving
                ? "Kaydediliyor..."
                : editingPromotionId
                  ? "Değişiklikleri Kaydet"
                  : "Kampanyayı Oluştur"}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <Input
            label="Kampanya Adı *"
            value={promotionForm.name}
            onChange={(e) =>
              setPromotionForm((current) => ({ ...current, name: e.target.value }))
            }
            placeholder="Örn. Kasım İndirimleri"
          />

          <Textarea
            label="Açıklama"
            value={promotionForm.description}
            onChange={(e) =>
              setPromotionForm((current) => ({ ...current, description: e.target.value }))
            }
            rows={3}
            placeholder="Kampanya hakkında kısa bilgi..."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Başlangıç Tarihi *"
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
            />

            <Input
              label="Bitiş Tarihi *"
              type="datetime-local"
              min={promotionForm.startsAt || new Date().toISOString().slice(0, 16)}
              value={promotionForm.endsAt}
              onChange={(e) =>
                setPromotionForm((current) => ({ ...current, endsAt: e.target.value }))
              }
              disabled={!promotionForm.startsAt}
            />
          </div>

          <div className="border-t border-line pt-5">
            <h3 className="mb-4 text-[15px] font-bold tracking-tight text-ink">İndirim Ayarları</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="İndirim Türü"
                value={promotionForm.discountType}
                onChange={(e) =>
                  setPromotionForm((current) => ({
                    ...current,
                    discountType: Number(e.target.value) as DiscountType,
                  }))
                }
                options={[
                  { value: 1, label: "Yüzdelik İndirim (%)" },
                  { value: 2, label: "Sabit Tutar (₺)" },
                ]}
              />

              <Input
                label="İndirim Değeri *"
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
                placeholder={promotionForm.discountType === 1 ? "Örn. 20" : "Örn. 50"}
              />
            </div>
          </div>

          {promotionForm.discountValue &&
            Number(promotionForm.discountValue) > 0 &&
            promotionForm.selectedProductIds.length > 0 && (
              <div className="rounded-[12px] border border-line bg-mist/60 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[15px] font-bold tracking-tight text-ink">İndirim Önizlemesi</h3>
                  <span className="text-xs text-ink-muted">Tahmini fiyatlar</span>
                </div>

                <div className="flex flex-col gap-3">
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
                          className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0"
                        >
                          <div>
                            <p className="text-sm font-medium text-ink">{product.name}</p>
                            <p className="text-xs text-ink-muted">
                              {promotionForm.discountType === 1
                                ? `%${discountValue} indirim`
                                : `${discountValue.toLocaleString("tr-TR")} ₺ indirim`}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-ink-faint line-through">
                              {formatMoney(product.price)}
                            </p>
                            <p className="font-bold text-pine-700">{formatMoney(discountedPrice)}</p>
                            <p className="text-xs text-pine-600">
                              {formatMoney(discountAmount)} tasarruf
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

          <div className="border-t border-line pt-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold tracking-tight text-ink">
                  Kampanyaya Dahil Ürünler *
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  İndirim uygulanacak ürünleri seçin.
                </p>
              </div>

              <span className="rounded-full bg-pine-50 px-3 py-1 text-xs font-semibold text-pine-700">
                {promotionForm.selectedProductIds.length} ürün seçildi
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <Input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Ürün adıyla ara..."
              />

              <div className="scroll-slim max-h-64 overflow-y-auto rounded-[12px] border border-line p-3">
                {products.filter((product) =>
                  product.name.toLocaleLowerCase("tr-TR").includes(
                    productSearch.toLocaleLowerCase("tr-TR").trim()
                  )
                ).length === 0 ? (
                  <p className="py-6 text-center text-sm text-ink-muted">Ürün bulunamadı.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {products
                      .filter((product) =>
                        product.name.toLocaleLowerCase("tr-TR").includes(
                          productSearch.toLocaleLowerCase("tr-TR").trim()
                        )
                      )
                      .map((product) => {
                        const selected = promotionForm.selectedProductIds.includes(product.id);

                        return (
                          <Checkbox
                            key={product.id}
                            checked={selected}
                            onChange={(e) =>
                              setPromotionForm((current) => ({
                                ...current,
                                selectedProductIds: e.target.checked
                                  ? [...current.selectedProductIds, product.id]
                                  : current.selectedProductIds.filter((id) => id !== product.id),
                              }))
                            }
                            label={
                              <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-medium text-ink">
                                    {product.name}
                                  </span>
                                  <span className="text-xs text-ink-muted">
                                    Stok: {product.stockQuantity}
                                  </span>
                                </span>
                                <span className="shrink-0 text-sm font-semibold text-ink">
                                  {formatMoney(product.price)}
                                </span>
                              </span>
                            }
                          />
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {formError && <Banner tone="danger">{formError}</Banner>}
        </div>
      </Modal>

      <Card>
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 className="text-[15px] font-bold tracking-tight text-ink">Kampanyalarınız</h2>

          <Button
            variant="ghost"
            size="sm"
            icon={<RefreshCw size={15} />}
            onClick={() => void refreshPromotions()}
            disabled={loading}
          >
            Yenile
          </Button>
        </div>

        {loading ? (
          <LoadingState label="Kampanyalar yükleniyor..." />
        ) : promotions.length === 0 ? (
          <EmptyState
            icon={<Tag size={24} aria-hidden="true" />}
            title="Henüz kampanya bulunmuyor"
            description="İlk kampanyanızı oluşturarak ürünlerinize indirim uygulayın."
          />
        ) : (
          <div className="divide-y divide-line">
            {promotions.map((promotion) => {
              const statusView = getPromotionStatusView(promotion.status);
              return (
                <div
                  key={promotion.promotionId}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-semibold text-ink">{promotion.name}</h3>
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusToneClass(statusView.tone)}`}>
                        {statusView.label}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-ink-muted">
                      {promotion.items.length} ürün
                      {" · "}
                      {formatDate(promotion.startsAtUtc)}
                      {" – "}
                      {formatDate(promotion.endsAtUtc)}
                    </p>

                    <div className="mt-4 flex flex-col gap-2">
                      {promotion.items.map((item) => (
                        <div
                          key={item.productId}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-mist px-3 py-2"
                        >
                          <span className="text-sm text-ink-soft">{item.productName}</span>

                          <div className="flex items-center gap-3 text-sm">
                            <span className="text-ink-faint line-through">
                              {item.originalPrice.toLocaleString("tr-TR")} ₺
                            </span>
                            <span className="font-semibold text-pine-700">
                              {item.discountedPrice.toLocaleString("tr-TR")} ₺
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {["draft", "scheduled", "paused"].includes(promotion.status.toLowerCase()) && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void handleEditPromotion(promotion.promotionId)}
                        disabled={actionLoading === promotion.promotionId}
                      >
                        Düzenle
                      </Button>
                    )}
                    {promotion.status.toLowerCase() === "active" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={actionLoading === promotion.promotionId}
                        onClick={() => void handlePromotionAction(promotion.promotionId, "pause")}
                      >
                        Duraklat
                      </Button>
                    )}
                    {promotion.status.toLowerCase() === "paused" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={actionLoading === promotion.promotionId}
                        onClick={() => void handlePromotionAction(promotion.promotionId, "activate")}
                      >
                        Aktifleştir
                      </Button>
                    )}
                    {["draft", "scheduled", "active", "paused"].includes(
                      promotion.status.toLowerCase()
                    ) && (
                      <Button
                        variant="danger-ghost"
                        size="sm"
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
                      >
                        İptal Et
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
