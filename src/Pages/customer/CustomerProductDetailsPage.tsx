import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Package, ShoppingCart, Store } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getPublicProduct, type ProductDetails } from "../../api/products.api";
import { addToCart as addProductToCart } from "../../api/cart.api";
import { useCart } from "../../context/CartContext";
import Button from "../../shared/ui/Button";
import { Banner, LoadingState } from "../../shared/ui/States";

function money(value: number) {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(value);
}

export default function CustomerProductDetailsPage() {
  const { productId, businessId } = useParams();
  const navigate = useNavigate();
  const { items, addToCart } = useCart();
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [variantId, setVariantId] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!productId) {
        setError("Ürün bağlantısı geçersiz.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const result = await getPublicProduct(productId);
        if (!cancelled) {
          setProduct(result);
          setActiveImageIndex(0);
          const firstAvailable = (result.variants ?? []).find(v => v.isActive && v.stockQuantity > 0);
          setVariantId(firstAvailable?.id ?? "");
        }
      } catch {
        if (!cancelled) setError("Ürün bilgileri yüklenemedi veya ürün artık satışta değil.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [productId]);

  const galleryImages = product?.images?.length
    ? [...product.images].sort((a, b) => a.displayOrder - b.displayOrder)
    : product?.imageUrl
      ? [{ id: "legacy-main-image", imageUrl: product.imageUrl, altText: product.name, displayOrder: 0, isPrimary: true }]
      : [];

  const activeVariants = useMemo(
    () => (product?.variants ?? []).filter(v => v.isActive),
    [product],
  );
  const selectedVariant = activeVariants.find(v => v.id === variantId) ?? null;
  const stock = selectedVariant ? selectedVariant.stockQuantity : product?.stockQuantity ?? 0;
  const basePrice = selectedVariant?.price ?? product?.price ?? 0;
  const promotion = selectedVariant?.promotion ?? product?.promotion ?? null;
  const price = promotion?.discountedPrice ?? basePrice;
  const selectedOptions = (product?.optionGroups ?? [])
    .flatMap(group => group.options.filter(option => selectedOptionIds.includes(option.id)).map(option => ({
      groupId: group.id,
      groupName: group.name,
      optionId: option.id,
      optionName: option.name,
      additionalPrice: option.additionalPrice,
    })));
  const optionsAdditionalPrice = selectedOptions.reduce((sum, option) => sum + option.additionalPrice, 0);
  const finalPrice = price + optionsAdditionalPrice;
  const optionGroupsValid = (product?.optionGroups ?? []).filter(group => group.isActive !== false).every(group => {
    const count = group.options.filter(option => option.isActive && selectedOptionIds.includes(option.id)).length;
    return count >= (group.isRequired ? Math.max(1, group.minSelections) : group.minSelections)
      && count <= group.maxSelections;
  });
  const hasOtherStoreItems = Boolean(product && items.some(item => item.businessId !== product.businessId));

  async function handleAdd() {
    if (!product || stock <= 0 || quantity < 1 || quantity > stock) return;
    if (hasOtherStoreItems) {
      setError("Sepetinizde başka bir mağazanın ürünü var. Önce sepetinizi tamamlayın veya temizleyin.");
      return;
    }
    setAdding(true);
    setError("");
    setAdded(false);
    try {
      if (!optionGroupsValid) {
        setError("Lütfen her ürün seçeneği grubu için gerekli seçimleri yapın.");
        setAdding(false);
        return;
      }
      await addProductToCart(product.id, quantity, selectedVariant?.id ?? null, selectedOptionIds);
      await addToCart({
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        businessId: product.businessId,
        name: selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name,
        price: finalPrice,
        imageUrl: product.imageUrl,
        selectedOptions,
        quantity,
        stockQuantity: stock,
      });
      setAdded(true);
    } catch {
      setError("Ürün sepete eklenemedi. Stok ve ürün durumunu kontrol edip tekrar deneyin.");
    } finally {
      setAdding(false);
    }
  }

  if (loading) return <LoadingState label="Ürün detayları yükleniyor..." />;
  if (!product) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 py-12">
        <Banner tone="danger">{error || "Ürün bulunamadı."}</Banner>
        <Button variant="secondary" onClick={() => navigate(-1)} icon={<ArrowLeft size={16} />}>Geri dön</Button>
      </div>
    );
  }

  const nutrition = product.nutrition;
  const nutritionRows = [
    ["Enerji", nutrition?.energyKcal, "kcal"],
    ["Protein", nutrition?.protein, "g"],
    ["Karbonhidrat", nutrition?.carbohydrates, "g"],
    ["Şeker", nutrition?.sugars, "g"],
    ["Yağ", nutrition?.fat, "g"],
    ["Doymuş yağ", nutrition?.saturatedFat, "g"],
    ["Lif", nutrition?.fiber, "g"],
    ["Tuz", nutrition?.salt, "g"],
  ].filter((row) => row[1] !== null && row[1] !== undefined);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 pb-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
        <Link to="/customer/businesses" className="hover:text-pine-700">Mağazalar</Link>
        <span>/</span>
        <Link to={`/customer/businesses/${businessId ?? product.businessId}`} className="hover:text-pine-700">Mağazaya dön</Link>
        <span>/</span>
        <span className="font-medium text-ink">{product.name}</span>
      </nav>

      {error && <Banner tone="danger">{error}</Banner>}
      {added && <Banner tone="ok"><span className="inline-flex items-center gap-2"><CheckCircle2 size={16}/> Ürün sepetinize eklendi.</span></Banner>}

      <section className="grid gap-8 rounded-2xl border border-line bg-paper p-4 shadow-soft sm:p-6 lg:grid-cols-2 lg:p-8">
        <div className="space-y-3">
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-xl bg-mist/60 p-6 sm:min-h-[480px]">
            {galleryImages.length > 0 ? (
              <img
                src={galleryImages[Math.min(activeImageIndex, galleryImages.length - 1)].imageUrl}
                alt={galleryImages[Math.min(activeImageIndex, galleryImages.length - 1)].altText || product.name}
                className="max-h-[460px] w-full object-contain"
              />
            ) : (
              <Package size={72} className="text-ink-faint" strokeWidth={1.2}/>
            )}
          </div>
          {galleryImages.length > 1 && (
            <div className="flex flex-wrap gap-2" aria-label="Ürün görselleri">
              {galleryImages.map((image, index) => (
                <button
                  key={image.id || image.imageUrl}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`Ürün görseli ${index + 1}`}
                  aria-pressed={activeImageIndex === index}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 bg-paper transition ${activeImageIndex === index ? "border-pine-600 ring-2 ring-pine-100" : "border-line hover:border-pine-300"}`}
                >
                  <img src={image.imageUrl} alt={image.altText || product.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className={stock > 0 ? "rounded-full bg-pine-50 px-3 py-1 text-xs font-semibold text-pine-700" : "rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"}>
              {stock > 0 ? "Stokta" : "Tükendi"}
            </span>
            {promotion && <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-sand-800">Kampanyalı ürün</span>}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink">{product.name}</h1>
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted">{product.description || "Bu ürün için açıklama eklenmemiş."}</p>

          <div className="mt-6 border-y border-line py-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-ink">{money(finalPrice)}</span>
              {promotion && <span className="text-base text-ink-faint line-through">{money(basePrice)}</span>}
            </div>
            {promotion?.promotionName && <p className="mt-1 text-xs font-medium text-pine-700">{promotion.promotionName}</p>}
          </div>

          {activeVariants.length > 0 && (
            <div className="mt-5">
              <label htmlFor="product-variant" className="mb-2 block text-sm font-semibold text-ink">Paket / varyant</label>
              <select id="product-variant" value={selectedVariant?.id ?? ""} onChange={e => {setVariantId(e.target.value);setQuantity(1);setAdded(false);}} className="h-12 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink focus:border-pine-500 focus:outline-none">
                {activeVariants.map(v => <option key={v.id} value={v.id} disabled={v.stockQuantity <= 0}>{v.name}{v.stockQuantity <= 0 ? " — Tükendi" : ` — ${money(v.price)}`}</option>)}
              </select>
            </div>
          )}

          {product.optionGroups?.some(group => group.isActive !== false && group.options.some(option => option.isActive)) && (
            <div className="mt-5 rounded-xl border border-line p-4">
              <h2 className="text-sm font-bold text-ink">Ürün seçenekleri</h2>
              <div className="mt-3 space-y-4">
                {product.optionGroups.filter(group => group.isActive !== false && group.options.some(option => option.isActive)).map(group => (
                  <div key={group.id}>
                    <h3 className="text-sm font-semibold text-ink">{group.name}{group.isRequired ? " · Zorunlu" : ""}</h3>
                    <p className="mt-1 text-xs text-ink-muted">En az {group.minSelections}, en fazla {group.maxSelections} seçim</p>
                    <div className="mt-2 space-y-2">
                      {group.options.filter(option => option.isActive).map(option => {
                        const checked = selectedOptionIds.includes(option.id);
                        const singleChoice = group.maxSelections === 1;
                        return (
                          <label key={option.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-line px-3 py-2 text-sm">
                            <span className="flex items-center gap-2">
                              <input
                                type={singleChoice ? "radio" : "checkbox"}
                                name={`option-group-${group.id}`}
                                checked={checked}
                                onChange={event => setSelectedOptionIds(current => {
                                  if (singleChoice) return event.target.checked ? [...current.filter(id => !group.options.some(item => item.id === id)), option.id] : current.filter(id => id !== option.id);
                                  if (event.target.checked && current.filter(id => group.options.some(item => item.id === id)).length >= group.maxSelections) return current;
                                  return event.target.checked ? [...current, option.id] : current.filter(id => id !== option.id);
                                })}
                                className="accent-green-700"
                              />
                              {option.name}
                            </span>
                            <span className="font-medium">{option.additionalPrice > 0 ? `+${money(option.additionalPrice)}` : "Dahil"}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex items-center gap-3">
            <label htmlFor="product-quantity" className="text-sm font-semibold text-ink">Adet</label>
            <div className="flex h-11 items-center overflow-hidden rounded-xl border border-line">
              <button type="button" aria-label="Adedi azalt" onClick={() => setQuantity(q => Math.max(1,q-1))} className="h-full w-11 text-lg hover:bg-mist">−</button>
              <input id="product-quantity" type="number" min={1} max={stock} value={quantity} onChange={e => setQuantity(Math.max(1,Math.min(stock,Number(e.target.value)||1)))} className="h-full w-14 border-x border-line text-center text-sm font-semibold outline-none"/>
              <button type="button" aria-label="Adedi artır" disabled={quantity >= stock} onClick={() => setQuantity(q => Math.min(stock,q+1))} className="h-full w-11 text-lg hover:bg-mist disabled:opacity-40">+</button>
            </div>
            <span className="text-xs text-ink-muted">{stock > 0 ? `${stock} adet mevcut` : "Stokta yok"}</span>
          </div>

          <Button block size="lg" className="mt-6" disabled={stock <= 0 || adding || quantity > stock} loading={adding} icon={<ShoppingCart size={17}/>} onClick={() => void handleAdd()}>
            Sepete ekle
          </Button>
          <Button block variant="secondary" className="mt-3" onClick={() => navigate(`/customer/businesses/${businessId ?? product.businessId}`)} icon={<Store size={16}/>}>Mağazaya dön</Button>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-mist/60 p-4 text-xs">
            <div><span className="block text-ink-faint">Ürün kodu</span><strong className="mt-1 block text-ink">{product.sku || "Belirtilmemiş"}</strong></div>
            <div><span className="block text-ink-faint">Ürün durumu</span><strong className="mt-1 block text-ink">{product.status}</strong></div>
          </div>
        </div>
      </section>



      {nutrition && (
        <section className="rounded-2xl border border-line bg-paper p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-ink">Besin değerleri</h2>
            <span className="rounded-full bg-mist px-3 py-1 text-xs text-ink-muted">{nutrition.isVerified ? "Doğrulanmış bilgi" : "Bilgi doğrulanmadı"} · {nutrition.measurementBasis}</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {nutritionRows.map(([label,value,unit]) => <div key={String(label)} className="rounded-xl bg-mist/60 p-3"><span className="text-xs text-ink-muted">{label}</span><strong className="mt-1 block text-lg text-ink">{Number(value).toLocaleString("tr-TR")} <small className="text-xs font-normal text-ink-muted">{unit}</small></strong></div>)}
          </div>
          {nutrition.ingredients && <p className="mt-4 text-sm leading-6 text-ink-soft"><strong>İçindekiler:</strong> {nutrition.ingredients}</p>}
          {nutrition.dataSource && <p className="mt-2 text-xs text-ink-faint">Kaynak: {nutrition.dataSource}</p>}
        </section>
      )}

      {product.allergens && product.allergens.length > 0 && (
        <section className="rounded-2xl border border-line bg-paper p-6">
          <h2 className="text-lg font-bold text-ink">Alerjen bilgileri</h2>
          <div className="mt-4 flex flex-wrap gap-2">{product.allergens.map((item,index) => <span key={`${item.allergen}-${index}`} className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-soft">{item.allergen}: {item.presence}</span>)}</div>
          <p className="mt-3 text-xs text-ink-faint">Alerjen bilgileri ürün kaydında sağlanan bilgilere dayanır.</p>
        </section>
      )}
    </main>
  );
}
