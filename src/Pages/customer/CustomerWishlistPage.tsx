import { useEffect, useState } from "react";
import { ArrowRight, Heart, LoaderCircle, ShoppingCart, Store, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getCustomerWishlist,
  removeCustomerWishlistItem,
  type CustomerWishlistItem,
} from "../../api/wishlist.api";
import { addToCart as addProductToCart } from "../../api/cart.api";
import { useCart } from "../../context/CartContext";

const currencyCodes = ["TRY", "USD", "EUR", "GBP", "SAR", "AED", "JOD", "EGP"];

function formatPrice(price: number, currency: string) {
  const code = currencyCodes.includes(currency.toUpperCase()) ? currency.toUpperCase() : "TRY";
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(price);
}

export default function CustomerWishlistPage() {
  const navigate = useNavigate();
  const { items: cartItems, addToCart } = useCart();
  const [products, setProducts] = useState<CustomerWishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionProductId, setActionProductId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function loadWishlist() {
    try {
      setError("");
      const result = await getCustomerWishlist();
      setProducts(result);
    } catch (loadError) {
      console.error("Load customer wishlist error:", loadError);
      setError("Favori listeniz yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadWishlist();
  }, []);

  async function handleRemove(productId: string) {
    setActionProductId(productId);
    setNotice("");
    try {
      await removeCustomerWishlistItem(productId);
      setProducts((current) => current.filter((item) => item.productId !== productId));
    } catch (removeError) {
      console.error("Remove wishlist item error:", removeError);
      setNotice("Ürün favorilerden kaldırılamadı.");
    } finally {
      setActionProductId(null);
    }
  }

  async function handleAddToCart(product: CustomerWishlistItem) {
    if (product.status !== "Active" || product.stockQuantity <= 0) return;

    const hasDifferentStore = cartItems.some((item) => item.businessId !== product.businessId);
    if (hasDifferentStore) {
      setNotice("Sepetinizde başka bir mağazadan ürün var. Önce mevcut sepetinizi tamamlayın veya temizleyin.");
      return;
    }

    setActionProductId(product.productId);
    setNotice("");
    try {
      await addProductToCart(product.productId, 1);
      addToCart({
        productId: product.productId,
        variantId: null,
        businessId: product.businessId,
        name: product.name,
        price: product.price,
        currency: product.currency,
        imageUrl: product.imageUrl,
        quantity: 1,
        stockQuantity: product.stockQuantity,
      });
      setNotice("Ürün sepetinize eklendi.");
    } catch (addError) {
      console.error("Add wishlist item to cart error:", addError);
      setNotice("Ürün sepete eklenemedi. Fiyat ve stok bilgileri değişmiş olabilir.");
    } finally {
      setActionProductId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <LoaderCircle className="animate-spin text-[#176B4D]" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#176B4D]">
            <Heart size={17} /> Favorilerim
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-[#24372D] sm:text-3xl">Kaydettiğim ürünler</h1>
          <p className="mt-2 text-sm text-gray-500">Farklı mağazalardan beğendiğiniz ürünler tek listede.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/customer/businesses")}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-[#176B4D] hover:text-[#176B4D]"
        >
          Mağazaları keşfet <ArrowRight size={16} />
        </button>
      </header>

      {notice && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>}

      {!error && products.length === 0 && (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <Heart className="mx-auto text-gray-300" size={38} />
          <h2 className="mt-4 text-lg font-bold text-gray-900">Henüz favori ürününüz yok</h2>
          <p className="mt-2 text-sm text-gray-500">Ürün kartlarındaki kalp simgesini kullanarak ürünleri burada saklayabilirsiniz.</p>
          <button type="button" onClick={() => navigate("/customer/businesses")} className="mt-5 rounded-xl bg-[#176B4D] px-5 py-3 text-sm font-bold text-white hover:bg-[#12563D]">Alışverişe başla</button>
        </div>
      )}

      {products.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => {
            const available = product.status === "Active" && product.stockQuantity > 0;
            const busy = actionProductId === product.productId;
            return (
              <article key={product.productId} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <button type="button" onClick={() => navigate(`/customer/businesses/${product.businessId}`)} className="relative aspect-square bg-[#F6F9F6] p-4 text-left">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} loading="lazy" className="h-full w-full object-contain" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-300"><ShoppingCart size={34} /></div>
                  )}
                  {!available && <span className="absolute left-3 top-3 rounded-full bg-gray-900 px-2.5 py-1 text-[10px] font-bold text-white">Stokta yok</span>}
                </button>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <h2 className="line-clamp-2 min-h-10 text-sm font-bold text-gray-900">{product.name}</h2>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-500">{product.description}</p>
                  <p className="mt-3 text-base font-extrabold text-[#176B4D]">{formatPrice(product.price, product.currency)}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-400"><Store size={12} /> <span className="truncate">{product.businessName}</span></p>
                  <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                    <button type="button" onClick={() => void handleAddToCart(product)} disabled={!available || busy} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-[#176B4D] px-2 text-xs font-bold text-white hover:bg-[#12563D] disabled:cursor-not-allowed disabled:bg-gray-300">
                      {busy ? <LoaderCircle size={14} className="animate-spin" /> : <ShoppingCart size={14} />} Sepete ekle
                    </button>
                    <button type="button" onClick={() => void handleRemove(product.productId)} disabled={busy} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-gray-200 px-2 text-xs font-semibold text-gray-600 hover:border-red-200 hover:text-red-600 disabled:opacity-50">
                      {busy ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />} Kaldır
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
