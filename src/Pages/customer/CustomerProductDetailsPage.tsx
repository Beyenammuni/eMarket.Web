import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Heart, LoaderCircle, Minus, Plus, ShoppingCart, Store } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getCustomerProductDetails, type ProductDetails } from "../../api/products.api";
import { getBusinessById } from "../../api/businesses.api";
import { addToCart as addProductToCart } from "../../api/cart.api";
import { getCustomerWishlist, addCustomerWishlistItem, removeCustomerWishlistItem } from "../../api/wishlist.api";
import { useCart } from "../../context/CartContext";

const currencyCodes = ["TRY", "USD", "EUR", "GBP", "SAR", "AED", "JOD", "EGP"];

function formatPrice(price: number, currency?: number | string) {
  const code =
    typeof currency === "number"
      ? currencyCodes[currency] ?? "TRY"
      : typeof currency === "string" && currencyCodes.includes(currency.toUpperCase())
        ? currency.toUpperCase()
        : "TRY";
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: code, maximumFractionDigits: 2 }).format(price);
}

export default function CustomerProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { items: cartItems, addToCart } = useCart();
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [storeName, setStoreName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const variants = useMemo(
    () => (product?.variants ?? []).filter((variant) => variant.isActive),
    [product]
  );
  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId) ?? null;
  const currentStock = variants.length > 0
    ? selectedVariant?.stockQuantity ?? 0
    : product?.stockQuantity ?? 0;
  const currentPrice = variants.length > 0
    ? selectedVariant?.price ?? 0
    : product?.price ?? 0;
  const currentPromotion = selectedVariant?.promotion ?? product?.promotion ?? null;
  const displayPrice = currentPromotion?.discountedPrice ?? currentPrice;
  const hasUnsupportedOptions = (product?.optionGroups.length ?? 0) > 0;

  useEffect(() => {
    if (!productId) {
      setError("Ürün bulunamadı.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");

    Promise.all([
      getCustomerProductDetails(productId),
      getCustomerWishlist().catch(() => []),
    ])
      .then(async ([details, wishlist]) => {
        if (cancelled) return;
        if (details.status !== "Active") {
          setError("Bu ürün şu anda satışta değil.");
          return;
        }
        setProduct(details);
        setSaved(wishlist.some((item) => item.productId === details.id));
        const availableVariant = (details.variants ?? []).find((variant) => variant.isActive && variant.stockQuantity > 0);
        setSelectedVariantId(availableVariant?.id ?? "");
        try {
          const business = await getBusinessById(details.businessId);
          if (!cancelled) setStoreName(business.name);
        } catch (storeError) {
          console.error("Load product store error:", storeError);
        }
      })
      .catch((loadError) => {
        if (cancelled) return;
        console.error("Load customer product details error:", loadError);
        setError("Ürün bilgileri yüklenemedi veya ürün artık mevcut değil.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function toggleWishlist() {
    if (!product) return;
    setBusy(true);
    setNotice("");
    try {
      if (saved) {
        await removeCustomerWishlistItem(product.id);
        setSaved(false);
      } else {
        await addCustomerWishlistItem(product.id);
        setSaved(true);
      }
    } catch (toggleError) {
      console.error("Toggle product wishlist error:", toggleError);
      setNotice("Favori listeniz güncellenemedi.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddToCart() {
    if (!product || currentStock <= 0 || hasUnsupportedOptions) return;
    if (cartItems.some((item) => item.businessId !== product.businessId)) {
      setNotice("Sepetinizde başka bir mağazanın ürünü bulunuyor. Önce mevcut sepetinizi tamamlayın veya temizleyin.");
      return;
    }

    setBusy(true);
    setNotice("");
    try {
      await addProductToCart(product.id, quantity, selectedVariant?.id ?? null);
      addToCart({
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        businessId: product.businessId,
        name: selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name,
        price: displayPrice,
        currency: product.currency ?? "TRY",
        imageUrl: product.imageUrl,
        quantity,
        stockQuantity: currentStock,
      });
      setNotice("Ürün sepetinize eklendi.");
    } catch (addError) {
      console.error("Add product to cart error:", addError);
      setNotice("Ürün sepete eklenemedi. Stok veya fiyat bilgisi değişmiş olabilir.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="flex min-h-80 items-center justify-center"><LoaderCircle className="animate-spin text-[#176B4D]" size={30} /></div>;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-gray-900">Ürün bulunamadı</h1>
        <p className="mt-2 text-sm text-gray-500">{error || "Bu ürün artık görüntülenemiyor."}</p>
        <button type="button" onClick={() => navigate("/customer/search")} className="mt-5 rounded-xl bg-[#176B4D] px-5 py-3 text-sm font-bold text-white">Ürün aramaya dön</button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <button type="button" onClick={() => navigate("/customer")} className="hover:text-[#176B4D]">Ana Sayfa</button>
        <span>/</span>
        <button type="button" onClick={() => navigate("/customer/search")} className="hover:text-[#176B4D]">Ürünler</button>
        <span>/</span>
        <span className="font-semibold text-gray-800">{product.name}</span>
      </nav>

      {notice && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <section className="relative flex min-h-80 items-center justify-center rounded-3xl bg-[#F6F9F6] p-6 sm:min-h-[520px]">
          {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="max-h-[480px] w-full object-contain" /> : <Store size={60} className="text-gray-300" />}
          <button type="button" onClick={() => void toggleWishlist()} disabled={busy} aria-label={saved ? "Favorilerden çıkar" : "Favorilere ekle"} className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full border border-gray-100 bg-white text-[#176B4D] shadow-sm disabled:opacity-50">
            <Heart size={22} fill={saved ? "currentColor" : "none"} />
          </button>
        </section>

        <section className="flex flex-col rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#176B4D]">PAZORA PRODUCT</p>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight text-[#24372D] sm:text-3xl">{product.name}</h1>
          <button type="button" onClick={() => navigate(`/customer/businesses/${product.businessId}`)} className="mt-3 inline-flex items-center gap-2 self-start text-sm font-medium text-gray-500 hover:text-[#176B4D]">
            <Store size={15} /> {storeName || "Mağazayı görüntüle"}
          </button>
          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-gray-600">{product.description || "Bu ürün için açıklama eklenmemiştir."}</p>

          <div className="mt-7 border-t border-gray-100 pt-6">
            {currentPromotion && <p className="text-sm text-gray-400 line-through">{formatPrice(currentPromotion.originalPrice, product.currency)}</p>}
            <p className="mt-1 text-3xl font-extrabold text-[#176B4D]">{formatPrice(displayPrice, product.currency)}</p>
            {currentPromotion && <p className="mt-2 inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">{currentPromotion.promotionName}</p>}
          </div>

          {variants.length > 0 && (
            <div className="mt-6 border-t border-gray-100 pt-6">
              <label htmlFor="product-variant" className="mb-2 block text-sm font-bold text-gray-800">Paket / Boyut</label>
              <select id="product-variant" value={selectedVariantId} onChange={(event) => { setSelectedVariantId(event.target.value); setQuantity(1); }} className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none focus:border-[#176B4D]">
                {variants.map((variant) => <option key={variant.id} value={variant.id} disabled={variant.stockQuantity <= 0}>{variant.name} — {formatPrice(variant.price, product.currency)} · {variant.stockQuantity > 0 ? `${variant.stockQuantity} stok` : "Tükendi"}</option>)}
              </select>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-6">
            <div>
              <p className="text-xs text-gray-400">Stok durumu</p>
              <p className={`mt-1 text-sm font-bold ${currentStock > 0 ? "text-emerald-700" : "text-red-600"}`}>{currentStock > 0 ? `${currentStock} adet stokta` : "Stokta yok"}</p>
            </div>
            {currentStock > 0 && (
              <div className="flex h-11 items-center rounded-xl border border-gray-200">
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} className="flex h-full w-10 items-center justify-center text-gray-600 disabled:opacity-30"><Minus size={15} /></button>
                <span className="min-w-8 text-center text-sm font-bold">{quantity}</span>
                <button type="button" onClick={() => setQuantity((value) => Math.min(currentStock, value + 1))} disabled={quantity >= currentStock} className="flex h-full w-10 items-center justify-center text-gray-600 disabled:opacity-30"><Plus size={15} /></button>
              </div>
            )}
          </div>

          {hasUnsupportedOptions && <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">Bu ürün ek seçenekler içeriyor. Sepet API’si bu seçenekleri henüz desteklemediğinden siparişe ekleme geçici olarak kapalıdır.</p>}
          <button type="button" onClick={() => void handleAddToCart()} disabled={busy || currentStock <= 0 || hasUnsupportedOptions} className="mt-6 inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#176B4D] px-6 text-sm font-bold text-white transition hover:bg-[#12563D] disabled:cursor-not-allowed disabled:bg-gray-300">
            {busy ? <LoaderCircle className="animate-spin" size={17} /> : <ShoppingCart size={18} />} Sepete ekle
          </button>
        </section>
      </div>

      <section className="grid gap-5 lg:grid-cols-2">
        {product.nutrition && (
          <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-7">
            <h2 className="text-lg font-bold text-gray-900">Besin değerleri</h2>
            <p className="mt-1 text-xs text-gray-500">{product.nutrition.isVerified ? "Doğrulanmış bilgi" : "Ürün bilgi kaydı"}</p>
            <dl className="mt-5 grid grid-cols-2 gap-2 text-sm">
              {([
                ["Enerji", product.nutrition.energyKcal, "kcal"],
                ["Protein", product.nutrition.protein, "g"],
                ["Karbonhidrat", product.nutrition.carbohydrates, "g"],
                ["Şeker", product.nutrition.sugars, "g"],
                ["Yağ", product.nutrition.fat, "g"],
                ["Doymuş yağ", product.nutrition.saturatedFat, "g"],
                ["Lif", product.nutrition.fiber, "g"],
                ["Tuz", product.nutrition.salt, "g"],
              ] as const).filter(([, value]) => value !== null).map(([label, value, unit]) => (
                <div key={label} className="flex justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2"><dt className="text-gray-500">{label}</dt><dd className="font-semibold text-gray-800">{value} {unit}</dd></div>
              ))}
            </dl>
            {product.nutrition.ingredients && <p className="mt-5 text-sm leading-6 text-gray-600"><strong>İçindekiler:</strong> {product.nutrition.ingredients}</p>}
          </div>
        )}

        <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold text-gray-900">Alerjen bilgileri</h2>
          {product.allergens.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">{product.allergens.map((item, index) => <span key={`${item.allergen}-${index}`} className="rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">{String(item.allergen)} · {String(item.presence)}</span>)}</div>
          ) : (
            <p className="mt-3 text-sm text-gray-500">Bu ürün için alerjen bilgisi kaydedilmemiş.</p>
          )}
        </div>
      </section>

      {product.optionGroups.length > 0 && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold text-gray-900">Ürün seçenekleri</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {product.optionGroups.map((group) => (
              <div key={group.id} className="rounded-xl border border-gray-100 p-4">
                <h3 className="font-semibold text-gray-800">{group.name}{group.isRequired ? " *" : ""}</h3>
                <ul className="mt-3 space-y-2 text-sm text-gray-600">{group.options.filter((option) => option.isActive).map((option) => <li key={option.id} className="flex justify-between gap-3"><span>{option.name}</span><span>{option.additionalPrice > 0 ? `+${formatPrice(option.additionalPrice, product.currency)}` : "Dahil"}</span></li>)}</ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
