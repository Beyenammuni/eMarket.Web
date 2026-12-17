import { useCallback, useEffect, useState } from "react";
import { Search, SlidersHorizontal, ShoppingBag, Store, Wallet } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getProducts, type Product } from "../../api/products.api";
import FloatingAiAssistant from "../../components/ai/FloatingAiAssistant";
import { addToCart as addCartItemApi } from "../../api/cart.api";
import { useCart } from "../../context/CartContext";

export default function SmartShoppingPage() {
  const navigate = useNavigate();
  const { addToCart: addCartItemLocally } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [budget, setBudget] = useState("");
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");
  const [sortBy, setSortBy] = useState("price");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const result = await getProducts(
        undefined,
        1,
        100,
        search,
        sortBy,
        false,
      );
      setProducts(result.items);
      const next = new URLSearchParams(searchParams);
      if (search.trim()) next.set("search", search.trim());
      else next.delete("search");
      setSearchParams(next, { replace: true });
    } catch {
      setError("Ürünler şu anda aranamadı. Lütfen tekrar deneyin.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, searchParams, setSearchParams]);

  useEffect(() => {
    const initialSearch = searchParams.get("search");
    if (initialSearch) void loadProducts();
  }, []);

  const parsedBudget = budget.trim() ? Number(budget) : null;
  const validBudget = parsedBudget === null ||
    (Number.isFinite(parsedBudget) && parsedBudget > 0);

  const visibleProducts = products.filter((product) => {
    if (parsedBudget === null || !validBudget) return true;
    // The budget control is explicitly denominated in TRY. Exclude products
    // whose catalog currency is not TRY instead of comparing unlike currencies.
    return (product.currency === 0 || product.currency === "TRY") &&
      product.price <= parsedBudget;
  });

  const selectedProducts = visibleProducts.filter((product) => (selectedQuantities[product.id] ?? 0) > 0);
  const plannedTotal = selectedProducts.reduce((sum, product) => sum + product.price * (selectedQuantities[product.id] ?? 0), 0);
  const remainingBudget = parsedBudget === null ? null : parsedBudget - plannedTotal;

  const setProductQuantity = (product: Product, quantity: number) => {
    setCartMessage("");
    setCartError("");
    setSelectedQuantities((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[product.id];
      else next[product.id] = Math.min(quantity, product.stockQuantity);
      return next;
    });
  };

  const addBudgetBasketToCart = async () => {
    if (selectedProducts.length === 0 || parsedBudget === null || !validBudget) return;
    if (plannedTotal > parsedBudget) {
      setCartError("Seçilen ürünlerin toplamı bütçeyi aşıyor.");
      return;
    }
    setAddingToCart(true);
    setCartError("");
    setCartMessage("");
    try {
      for (const product of selectedProducts) {
        const quantity = selectedQuantities[product.id] ?? 0;
        await addCartItemApi(product.id, quantity);
        addCartItemLocally({
          productId: product.id,
          businessId: product.businessId,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          quantity,
          stockQuantity: product.stockQuantity,
        });
      }
      setCartMessage("Seçtiğiniz ürünler sepetinize eklendi.");
      setSelectedQuantities({});
    } catch {
      setCartError("Sepete ekleme sırasında hata oluştu. Sepetinizi kontrol edip tekrar deneyin.");
    } finally {
      setAddingToCart(false);
    }
  };

  const formatPrice = (product: Product) => {
    const currencyCode = typeof product.currency === "string"
      ? product.currency
      : product.currency === 1 ? "USD"
      : product.currency === 2 ? "EUR"
      : product.currency === 3 ? "GBP"
      : product.currency === 4 ? "SAR"
      : product.currency === 5 ? "AED"
      : product.currency === 6 ? "JOD"
      : product.currency === 7 ? "EGP"
      : "TRY";
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 2,
    }).format(product.price);
  };

  return (
    <div className="space-y-7">
      <section className="border border-emerald-100 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold tracking-[0.18em] text-emerald-700">PAZORA SMART SHOPPING</p>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-950 sm:text-3xl">
          İhtiyacına uygun ürünü akıllıca bul.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
          Gıda dışındaki ürünler dahil tüm mağazalarda ara; bütçene, stok durumuna ve fiyat sıralamasına göre seçenekleri daralt. Pazora AI ile doğal dilde de arama yapabilirsin.
        </p>
      </section>

      <section className="space-y-4 border border-gray-200 bg-white p-5 sm:p-6">
        <form
          onSubmit={(event) => { event.preventDefault(); void loadProducts(); }}
          className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_190px_auto]"
        >
          <label className="relative">
            <span className="sr-only">Ürün ara</span>
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Telefon, ayakkabı, sandalye, domates..."
              className="h-12 w-full border border-gray-200 bg-gray-50 pl-10 pr-3 text-sm outline-none focus:border-emerald-600"
            />
          </label>
          <label>
            <span className="sr-only">Maksimum bütçe</span>
            <span className="relative block">
              <Wallet size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                placeholder="Toplam bütçe (₺)"
                className="h-12 w-full border border-gray-200 pl-9 pr-3 text-sm outline-none focus:border-emerald-600"
              />
            </span>
          </label>
          <label>
            <span className="sr-only">Sıralama</span>
            <span className="relative block">
              <SlidersHorizontal size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="h-12 w-full appearance-none border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-emerald-600"
              >
                <option value="price">Fiyata göre artan</option>
                <option value="createdat">En yeni</option>
                <option value="stock">Stok miktarı</option>
              </select>
            </span>
          </label>
          <button
            type="submit"
            disabled={loading || !validBudget}
            className="h-12 bg-[#176B4D] px-6 text-sm font-bold text-white hover:bg-[#12563E] disabled:opacity-50"
          >
            {loading ? "Aranıyor..." : "Ürünleri bul"}
          </button>
        </form>
        {!validBudget && <p role="alert" className="text-xs text-red-600">Bütçe sıfırdan büyük bir sayı olmalıdır.</p>}
        {budget && validBudget && (
          <div className="grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">
            <div><p className="text-xs text-gray-500">Sepet toplamı</p><p className="mt-1 text-lg font-bold text-gray-900">{plannedTotal.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</p></div>
            <div><p className="text-xs text-gray-500">Kalan bütçe</p><p className={remainingBudget !== null && remainingBudget < 0 ? "mt-1 text-lg font-bold text-red-700" : "mt-1 text-lg font-bold text-emerald-700"}>{remainingBudget?.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</p></div>
            <div><p className="text-xs text-gray-500">Seçilen miktar</p><p className="mt-1 text-lg font-bold text-gray-900">{selectedProducts.reduce((sum, product) => sum + (selectedQuantities[product.id] ?? 0), 0)} adet</p></div>
          </div>
        )}
        {budget && validBudget && <p className="text-xs text-gray-500">Bütçe, seçtiğiniz tüm ürün ve adetlerin toplamına uygulanır. Karşılaştırma yalnızca TRY para birimindeki ürünlerde yapılır.</p>}
        {cartError && <p role="alert" className="text-sm text-red-700">{cartError}</p>}
        {cartMessage && <p role="status" className="text-sm text-emerald-700">{cartMessage}</p>}
      </section>

      {error && <p role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-sm text-gray-500">Pazora mağazalarındaki ürünler aranıyor...</p>}
      {searched && !loading && !error && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Arama sonuçları</h2>
            <span className="text-xs text-gray-500">{visibleProducts.length} ürün</span>
          </div>
          {visibleProducts.length === 0 ? (
            <div className="border border-gray-200 bg-white p-8 text-center">
              <ShoppingBag className="mx-auto text-gray-300" size={30} />
              <p className="mt-3 text-sm text-gray-600">Bu ölçütlerle eşleşen ürün bulunamadı.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => (
                <article key={product.id} className="overflow-hidden border border-gray-200 bg-white">
                  <div className="flex h-44 items-center justify-center bg-gray-50">
                    {product.imageUrl
                      ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain p-4" />
                      : <ShoppingBag size={34} className="text-gray-300" />}
                  </div>
                  <div className="space-y-3 p-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{product.name}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">{product.description}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-lg font-extrabold text-emerald-800">{formatPrice(product)}</span>
                      <span className={product.stockQuantity > 0 ? "text-xs text-emerald-700" : "text-xs text-red-600"}>
                        {product.stockQuantity > 0 ? `Stokta ${product.stockQuantity}` : "Stokta yok"}
                      </span>
                    </div>
                    {budget && validBudget && (
                      <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                        <span className="text-xs font-medium text-gray-600">Sepete dahil et</span>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setProductQuantity(product, (selectedQuantities[product.id] ?? 0) - 1)} disabled={!selectedQuantities[product.id]} className="h-8 w-8 border border-gray-200 disabled:opacity-40">−</button>
                          <span className="min-w-6 text-center text-sm font-semibold">{selectedQuantities[product.id] ?? 0}</span>
                          <button type="button" onClick={() => setProductQuantity(product, (selectedQuantities[product.id] ?? 0) + 1)} disabled={product.stockQuantity <= (selectedQuantities[product.id] ?? 0) || (remainingBudget !== null && product.price > remainingBudget)} className="h-8 w-8 border border-gray-200 disabled:opacity-40">+</button>
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate(`/customer/businesses/${product.businessId}`)}
                      className="flex h-10 w-full items-center justify-center gap-2 border border-gray-200 text-sm font-semibold text-gray-700 hover:border-emerald-600 hover:text-emerald-700"
                    >
                      <Store size={15} /> Mağazaya git
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
      {budget && validBudget && selectedProducts.length > 0 && (
        <div className="flex flex-col gap-3 border border-emerald-100 bg-emerald-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-semibold text-gray-900">Bütçene uygun alışveriş sepetin hazır</p><p className="mt-1 text-xs text-gray-600">{selectedProducts.length} farklı ürün · {plannedTotal.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺ / {parsedBudget?.toLocaleString("tr-TR")} ₺</p></div>
          <button type="button" onClick={() => void addBudgetBasketToCart()} disabled={addingToCart || plannedTotal > (parsedBudget ?? 0)} className="h-11 bg-[#176B4D] px-5 text-sm font-bold text-white disabled:opacity-50">{addingToCart ? "Sepete ekleniyor..." : "Seçilenleri sepete ekle"}</button>
        </div>
      )}
      <FloatingAiAssistant mode="shopping" contextName="Tüm mağazalar" />
    </div>
  );
}
