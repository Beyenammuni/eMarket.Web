import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Heart, LoaderCircle, Search, Store } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getProducts, type Product } from "../../api/products.api";
import { getActiveBusinesses, type Business } from "../../api/businesses.api";
import {
  addCustomerWishlistItem,
  getCustomerWishlist,
  removeCustomerWishlistItem,
} from "../../api/wishlist.api";

const currencyCodes = ["TRY", "USD", "EUR", "GBP", "SAR", "AED", "JOD", "EGP"];

function formatPrice(price: number, currency?: number | string) {
  const code =
    typeof currency === "number"
      ? currencyCodes[currency] ?? "TRY"
      : typeof currency === "string" && currencyCodes.includes(currency.toUpperCase())
        ? currency.toUpperCase()
        : "TRY";

  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(price);
}

export default function CustomerSearchPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const [input, setInput] = useState(query);
  const [products, setProducts] = useState<Product[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [savedProductIds, setSavedProductIds] = useState<string[]>([]);
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const pageSize = 24;

  const businessNames = useMemo(
    () => new Map(businesses.map((business) => [business.id, business.name])),
    [businesses]
  );

  useEffect(() => {
    setInput(query);
    setPage(1);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    getActiveBusinesses()
      .then((items) => {
        if (!cancelled) setBusinesses(items);
      })
      .catch((loadError) => console.error("Load marketplace stores error:", loadError));

    getCustomerWishlist()
      .then((items) => {
        if (!cancelled) setSavedProductIds(items.map((item) => item.productId));
      })
      .catch((loadError) => console.error("Load saved products error:", loadError));

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!query) {
      setProducts([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");

    const sortBy = sort === "price-low" || sort === "price-high"
      ? "price"
      : sort === "newest"
        ? "createdAt"
        : undefined;

    getProducts(
      undefined,
      page,
      pageSize,
      query,
      sortBy,
      sort === "price-high",
      true
    )
      .then((response) => {
        if (cancelled) return;
        setProducts(response.items);
        setTotalCount(response.totalCount);
      })
      .catch((loadError) => {
        if (cancelled) return;
        console.error("Search marketplace products error:", loadError);
        setProducts([]);
        setTotalCount(0);
        setError("Ürün araması sırasında bir hata oluştu. Lütfen tekrar deneyin.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query, page, sort]);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = input.trim();
    setPage(1);
    setSearchParams(value ? { q: value } : {});
  }

  async function toggleWishlist(productId: string) {
    setBusyProductId(productId);
    try {
      if (savedProductIds.includes(productId)) {
        await removeCustomerWishlistItem(productId);
        setSavedProductIds((current) => current.filter((id) => id !== productId));
      } else {
        await addCustomerWishlistItem(productId);
        setSavedProductIds((current) => current.includes(productId) ? current : [...current, productId]);
      }
    } catch (toggleError) {
      console.error("Toggle product wishlist error:", toggleError);
      setError("Favori listeniz güncellenemedi. Lütfen tekrar deneyin.");
    } finally {
      setBusyProductId(null);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="flex items-center gap-2 text-sm font-semibold text-[#176B4D]">
          <Search size={17} /> Tüm mağazalarda ara
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#24372D] sm:text-3xl">Ürün keşfet</h1>
        <p className="mt-2 text-sm text-gray-500">Pazora’daki aktif ürünleri farklı mağazalar arasında tek aramayla bulun.</p>
      </header>

      <form onSubmit={submitSearch} className="flex gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
        <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
          <Search className="shrink-0 text-gray-400" size={19} />
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ürün adı veya barkod/SKU ara..."
            className="h-11 w-full min-w-0 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
          />
        </div>
        <button type="submit" className="rounded-xl bg-[#176B4D] px-5 text-sm font-bold text-white hover:bg-[#12563D]">Ara</button>
      </form>

      {!query && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <Search className="mx-auto text-gray-300" size={34} />
          <h2 className="mt-4 text-lg font-bold text-gray-900">Ne arıyorsunuz?</h2>
          <p className="mt-2 text-sm text-gray-500">Aradığınız ürünü yazın; tüm aktif mağazaların ürünlerinde arayalım.</p>
        </div>
      )}

      {query && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h2 className="font-bold text-gray-900">“{query}” arama sonuçları</h2>
              <p className="mt-1 text-xs text-gray-500">{totalCount.toLocaleString("tr-TR")} ürün bulundu</p>
            </div>
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700">
              <option value="relevance">Önerilen sıralama</option>
              <option value="price-low">En düşük fiyat</option>
              <option value="price-high">En yüksek fiyat</option>
              <option value="newest">En yeni</option>
            </select>
          </div>

          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          {loading ? (
            <div className="flex min-h-60 items-center justify-center"><LoaderCircle size={28} className="animate-spin text-[#176B4D]" /></div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
              <Search className="mx-auto text-gray-300" size={32} />
              <h2 className="mt-4 font-bold text-gray-900">Sonuç bulunamadı</h2>
              <p className="mt-2 text-sm text-gray-500">Farklı bir ürün adı veya arama terimi deneyin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((product) => (
                <article key={product.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="relative aspect-square bg-[#F6F9F6] p-4">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} loading="lazy" className="h-full w-full object-contain" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-300"><Store size={34} /></div>
                    )}
                    <button
                      type="button"
                      onClick={() => void toggleWishlist(product.id)}
                      disabled={busyProductId === product.id}
                      aria-label={savedProductIds.includes(product.id) ? "Favorilerden çıkar" : "Favorilere ekle"}
                      aria-pressed={savedProductIds.includes(product.id)}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-gray-100 bg-white/95 text-[#176B4D] shadow-sm disabled:opacity-50"
                    >
                      <Heart size={17} fill={savedProductIds.includes(product.id) ? "currentColor" : "none"} />
                    </button>
                    {product.stockQuantity <= 0 && <span className="absolute bottom-3 left-3 rounded-full bg-gray-900 px-2.5 py-1 text-[10px] font-bold text-white">Tükendi</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-bold text-gray-900">{product.name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-8 text-xs text-gray-500">{product.description}</p>
                    <p className="mt-3 text-base font-extrabold text-[#176B4D]">{formatPrice(product.promotion?.discountedPrice ?? product.price, product.currency)}</p>
                    <p className="mt-2 truncate text-[11px] text-gray-400">{businessNames.get(product.businessId) ?? "Mağaza"}</p>
                    <button
                      type="button"
                      onClick={() => navigate(`/customer/businesses/${product.businessId}?productId=${product.id}`)}
                      className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#176B4D] px-3 py-2 text-xs font-bold text-white hover:bg-[#12563D]"
                    >
                      Mağazada görüntüle <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalCount > pageSize && (
            <div className="flex items-center justify-center gap-4 pt-2">
              <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1 || loading} className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 disabled:opacity-40">Önceki</button>
              <span className="text-sm text-gray-500">Sayfa {page} / {Math.ceil(totalCount / pageSize)}</span>
              <button type="button" onClick={() => setPage((value) => Math.min(Math.ceil(totalCount / pageSize), value + 1))} disabled={page >= Math.ceil(totalCount / pageSize) || loading} className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 disabled:opacity-40">Sonraki</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
