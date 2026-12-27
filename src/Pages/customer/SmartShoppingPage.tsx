import { useCallback, useEffect, useState } from "react";
import { Search, ShoppingBag, Sparkles, Store, Wallet } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Checkbox, Input, Select } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import QuantityStepper from "../../shared/ui/QuantityStepper";
import { formatMoney } from "../../shared/lib/format";
import { getProducts, type Product } from "../../api/products.api";
import FloatingAiAssistant from "../../components/ai/FloatingAiAssistant";
import { addToCart as addCartItemApi } from "../../api/cart.api";
import { useCart } from "../../context/CartContext";
import { createAdaptiveBasketPlans, type AdaptiveBasketPlan } from "../../api/adaptive-basket.api";
import { createPazoraDecisionPlan, getPazoraDecisionBranches, type PazoraDecisionBranch, type PazoraDecisionPlanResponse } from "../../api/pazora-decision.api";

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
  const [adaptivePlans, setAdaptivePlans] = useState<AdaptiveBasketPlan[]>([]);
  const [planning, setPlanning] = useState(false);
  const [planningError, setPlanningError] = useState("");
  const [addingPlan, setAddingPlan] = useState<string | null>(null);
  const [decisionBranches, setDecisionBranches] = useState<PazoraDecisionBranch[]>([]);
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>([]);
  const [decisionBranchesError, setDecisionBranchesError] = useState("");
  const [decisionPlan, setDecisionPlan] = useState<PazoraDecisionPlanResponse | null>(null);
  const [decisionPlanning, setDecisionPlanning] = useState(false);
  const [decisionError, setDecisionError] = useState("");
  const [minimumShelfLifeDays, setMinimumShelfLifeDays] = useState("1");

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
    getPazoraDecisionBranches()
      .then((items) => setDecisionBranches(items))
      .catch(() => setDecisionBranchesError("Mağaza şubeleri yüklenemedi."));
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


  const generateAdaptivePlans = async () => {
    if (parsedBudget === null || !validBudget) return;
    setPlanning(true);
    setPlanningError("");
    try {
      const result = await createAdaptiveBasketPlans({
        budget: parsedBudget,
        currency: "TRY",
        searchTerm: search.trim() || undefined,
        candidateLimit: 100,
      });
      setAdaptivePlans(result.plans);
    } catch {
      setPlanningError("Akıllı sepet planları oluşturulamadı. Lütfen API bağlantısını ve ürün kataloğunu kontrol edin.");
      setAdaptivePlans([]);
    } finally {
      setPlanning(false);
    }
  };

  const generateUnifiedDecisionPlan = async () => {
    if (parsedBudget === null || !validBudget) {
      setDecisionError("Önce geçerli bir TRY bütçesi girin.");
      return;
    }
    if (selectedBranchIds.length === 0) {
      setDecisionError("En az bir mağaza şubesi seçin.");
      return;
    }
    if (selectedProducts.length === 0) {
      setDecisionError("Önce ürünleri arayıp aile ihtiyacınız olan ürün ve adetleri seçin.");
      return;
    }
    const shelfLife = Number(minimumShelfLifeDays);
    if (!Number.isInteger(shelfLife) || shelfLife < 0 || shelfLife > 365) {
      setDecisionError("Minimum kalan raf ömrü 0–365 gün arasında tam sayı olmalıdır.");
      return;
    }

    setDecisionPlanning(true);
    setDecisionError("");
    setDecisionPlan(null);
    try {
      const result = await createPazoraDecisionPlan({
        branchIds: selectedBranchIds,
        plan: {
          budget: parsedBudget,
          currency: "TRY",
          planningDays: 7,
          minimumRemainingShelfLifeDays: shelfLife,
          needs: selectedProducts.map((product) => ({
            productId: product.id,
            requiredUnits: selectedQuantities[product.id] ?? 0,
            priority: 0,
          })),
          retailPlanningHorizonDays: 14,
          nearExpiryWindowDays: 7,
          preferLocalProducers: true,
        },
      });
      setDecisionPlan(result);
    } catch {
      setDecisionError("Üç kaynaklı karar planı oluşturulamadı. API bağlantısını ve seçilen şubeleri kontrol edin.");
    } finally {
      setDecisionPlanning(false);
    }
  };

  const addAdaptivePlanToCart = async (plan: AdaptiveBasketPlan) => {
    if (plan.items.length === 0) return;
    setAddingPlan(plan.strategy);
    setCartError("");
    setCartMessage("");
    try {
      for (const item of plan.items) {
        await addCartItemApi(item.productId, item.quantity);
        const product = products.find((x) => x.id === item.productId);
        addCartItemLocally({
          productId: item.productId,
          businessId: item.businessId,
          name: item.name,
          price: item.unitPrice,
          imageUrl: product?.imageUrl ?? null,
          quantity: item.quantity,
          stockQuantity: item.availableStock,
        });
      }
      setCartMessage("Akıllı sepet planı sepetinize eklendi.");
    } catch {
      setCartError("Planın tamamı eklenemedi. Sepetinizi kontrol edin; bazı ürünler eklenmiş olabilir.");
    } finally {
      setAddingPlan(null);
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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="rounded-[20px] border border-line bg-paper px-6 py-8 shadow-soft sm:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-pine-600">
          Pazora Smart Shopping
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
          İhtiyacına uygun ürünü akıllıca bul.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-muted">
          Gıda dışındaki ürünler dahil tüm mağazalarda ara; bütçene, stok durumuna ve fiyat
          sıralamasına göre seçenekleri daralt. Pazora AI ile doğal dilde de arama yapabilirsin.
        </p>
      </section>

      {/* --------------------------- Search panel --------------------------- */}
      <Card scale="panel" className="gap-0">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <form
            onSubmit={(event) => { event.preventDefault(); void loadProducts(); }}
            className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_190px_auto]"
          >
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Telefon, ayakkabı, sandalye, domates..."
              leadingIcon={<Search size={17} />}
              aria-label="Ürün ara"
            />
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              placeholder="Toplam bütçe (₺)"
              leadingIcon={<Wallet size={16} />}
              aria-label="Maksimum bütçe"
            />
            <Select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sıralama"
              options={[
                { value: "price", label: "Fiyata göre artan" },
                { value: "createdat", label: "En yeni" },
                { value: "stock", label: "Stok miktarı" },
              ]}
            />
            <Button type="submit" size="lg" disabled={loading || !validBudget} loading={loading}>
              Ürünleri bul
            </Button>
          </form>
          {!validBudget && (
            <p role="alert" className="text-xs font-medium text-danger">
              Bütçe sıfırdan büyük bir sayı olmalıdır.
            </p>
          )}
          {budget && validBudget && (
            <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-ink-muted">Sepet toplamı</p>
                <p className="mt-1 text-[17px] font-bold tracking-tight text-ink">
                  {formatMoney(plannedTotal)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-ink-muted">Kalan bütçe</p>
                <p className={`mt-1 text-[17px] font-bold tracking-tight ${
                  remainingBudget !== null && remainingBudget < 0 ? "text-danger" : "text-pine-700"
                }`}>
                  {remainingBudget === null ? "—" : formatMoney(remainingBudget)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-ink-muted">Seçilen miktar</p>
                <p className="mt-1 text-[17px] font-bold tracking-tight text-ink">
                  {selectedProducts.reduce((sum, product) => sum + (selectedQuantities[product.id] ?? 0), 0)} adet
                </p>
              </div>
            </div>
          )}
          {budget && validBudget && (
            <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-ink-muted">
                Bütçe, tüm ürün ve adetlerin toplamına uygulanır. Akıllı planlar aktif stoktaki
                TRY ürünlerini kullanır.
              </p>
              <Button
                type="button"
                onClick={() => void generateAdaptivePlans()}
                loading={planning}
                icon={<Sparkles size={15} />}
                className="shrink-0"
              >
                {planning ? "Planlar hazırlanıyor..." : "Pazora ile akıllı sepet oluştur"}
              </Button>
            </div>
          )}
          {planningError && <Banner tone="danger">{planningError}</Banner>}

          {/* ------------------- Unified Decision Engine ------------------- */}
          <div className="flex flex-col gap-4 border-t border-line pt-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-600">
                Pazora Unified Decision Engine
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-ink">
                Aile bütçesi + gerçek parti stoğu + yerel tedarik
              </h2>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                Bir veya daha fazla aktif mağaza şubesi seçin. Yukarıda ürün ve adetleri
                belirleyin; sistem doğrulanmış parti, satış geçmişi ve onaylı üretici
                tekliflerini birlikte değerlendirir.
              </p>
            </div>
            {decisionBranchesError && <Banner tone="danger">{decisionBranchesError}</Banner>}
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {decisionBranches.map((branch) => (
                <Checkbox
                  key={branch.branchId}
                  checked={selectedBranchIds.includes(branch.branchId)}
                  onChange={(event) => setSelectedBranchIds((current) =>
                    event.target.checked
                      ? [...current, branch.branchId]
                      : current.filter((id) => id !== branch.branchId))}
                  label={
                    <span className="min-w-0 text-left">
                      <span className="block text-[13px] font-semibold text-ink">
                        {branch.businessName}
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-muted">{branch.branchName}</span>
                      <span className="mt-0.5 block text-xs text-ink-faint">
                        {[branch.district, branch.city].filter(Boolean).join(", ")}
                      </span>
                    </span>
                  }
                />
              ))}
            </div>
            {decisionBranches.length === 0 && !decisionBranchesError && (
              <p className="text-xs text-ink-muted">Aktif şubeler yükleniyor...</p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Input
                type="number"
                min="0"
                max="365"
                step="1"
                value={minimumShelfLifeDays}
                onChange={(event) => setMinimumShelfLifeDays(event.target.value)}
                label="Minimum kalan raf ömrü (gün)"
                containerClassName="w-full sm:max-w-56"
              />
              <Button
                type="button"
                onClick={() => void generateUnifiedDecisionPlan()}
                disabled={decisionPlanning || decisionBranches.length === 0}
                loading={decisionPlanning}
                variant="sand"
              >
                {decisionPlanning ? "Üç kaynak analiz ediliyor..." : "Üç kaynakla karar planı oluştur"}
              </Button>
            </div>
            {decisionError && <Banner tone="danger">{decisionError}</Banner>}

            {decisionPlan && (
              <div className="flex flex-col gap-4 rounded-[16px] border border-pine-200 bg-paper p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-600">
                      Karar planı hazır
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">{decisionPlan.message}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-ink-muted">Önerilen aile sepeti</p>
                    <p className="text-2xl font-bold tracking-tight text-pine-700">
                      {formatMoney(decisionPlan.decision.householdBasketTotal)}
                    </p>
                    <p className="text-xs text-ink-muted">
                      Kalan: {formatMoney(decisionPlan.decision.remainingHouseholdBudget)}
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[12px] border border-line bg-mist p-3">
                    <p className="text-xs text-ink-muted">Partiden ayrılan ürün</p>
                    <p className="mt-1 text-[17px] font-bold text-ink">
                      {decisionPlan.decision.householdBasket.reduce((sum, item) => sum + item.quantity, 0)} adet
                    </p>
                  </div>
                  <div className="rounded-[12px] border border-line bg-mist p-3">
                    <p className="text-xs text-ink-muted">Yakın tarihli partiler</p>
                    <p className="mt-1 text-[17px] font-bold text-ink">
                      {decisionPlan.decision.nearExpiryReviews.length}
                    </p>
                  </div>
                  <div className="rounded-[12px] border border-line bg-mist p-3">
                    <p className="text-xs text-ink-muted">Talep serisi</p>
                    <p className="mt-1 text-[17px] font-bold text-ink">
                      {decisionPlan.decision.demandForecasts.length} ürün/şube
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 text-[15px] font-bold tracking-tight text-ink">
                    Aile sepeti — FEFO parti dağılımı
                  </h3>
                  {decisionPlan.decision.householdBasket.length === 0 ? (
                    <p className="text-sm text-ink-muted">
                      Raf ömrü ve depolama doğrulaması yapılmış uygun parti bulunamadı.
                    </p>
                  ) : (
                    <div className="divide-y divide-line overflow-hidden rounded-[12px] border border-line">
                      {decisionPlan.decision.householdBasket.map((item) => (
                        <div key={item.lotId} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                          <span className="text-ink-soft">
                            {products.find((product) => product.id === item.productId)?.name ?? item.productId} × {item.quantity}
                            <span className="ml-2 text-xs text-ink-faint">Parti {item.lotCode}</span>
                          </span>
                          <span className="font-semibold text-ink">{formatMoney(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="mb-2 text-[15px] font-bold tracking-tight text-ink">
                    Karşılanamayan aile ihtiyaçları
                  </h3>
                  <div className="flex flex-col gap-1">
                    {decisionPlan.decision.householdNeeds.filter((item) => item.unfulfilledUnits > 0).map((item) => (
                      <p key={item.productId} className="text-xs text-warn">
                        {products.find((product) => product.id === item.productId)?.name ?? item.productId}: {item.unfulfilledUnits} adet karşılanamadı.
                      </p>
                    ))}
                    {decisionPlan.decision.householdNeeds.every((item) => item.unfulfilledUnits === 0) && (
                      <p className="text-xs font-medium text-ok">Seçilen ihtiyaçların tamamı karşılandı.</p>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 text-[15px] font-bold tracking-tight text-ink">
                    Yakın tarihli stok partileri
                  </h3>
                  {decisionPlan.decision.nearExpiryReviews.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      İnceleme gerektiren yakın tarihli parti bulunamadı.
                    </p>
                  ) : decisionPlan.decision.nearExpiryReviews.map((lot) => (
                    <p key={lot.lotId} className="text-xs text-ink-soft">
                      {lot.lotCode} · {lot.availableUnits} adet · {lot.daysUntilExpiry} gün kaldı. {lot.action}
                    </p>
                  ))}
                </div>
                <div>
                  <h3 className="mb-2 text-[15px] font-bold tracking-tight text-ink">
                    Talep ve üretici tedarik önerileri
                  </h3>
                  {decisionPlan.decision.procurementNeeds.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      Yeterli satış geçmişi bulunmadığı için tedarik tahmini üretilmedi.
                    </p>
                  ) : decisionPlan.decision.procurementNeeds.map((need) => (
                    <div key={need.productId} className="border-t border-line py-2 text-xs text-ink-soft">
                      <p>
                        Ürün {need.productId}: tahmini talep {need.forecastDemandUnits} · önerilen
                        tedarik {need.suggestedProcurementUnits} · açık {need.uncoveredUnits}
                      </p>
                      {need.allocations.map((allocation, index) => (
                        <p key={index} className="mt-1 text-pine-700">
                          {allocation.quantity} adet · {allocation.isLocal ? "Yerel üretici" : "Tedarikçi"} · {allocation.leadTimeDays} gün teslimat
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
                {decisionPlan.decision.warnings.length > 0 && (
                  <Banner tone="warn">
                    <p className="font-bold">Veri ve güvenlik uyarıları</p>
                    {decisionPlan.decision.warnings.map((warning, index) => (
                      <p key={index} className="mt-1 text-xs leading-5">{warning}</p>
                    ))}
                  </Banner>
                )}
                <p className="border-t border-line pt-3 text-xs leading-5 text-ink-faint">
                  Bu çıktı bir planlama önerisidir; stok rezerve edilmedi ve sipariş oluşturulmadı.
                  Tahmin, son 7 takvim gününün ortalamasıdır; doğruluğu henüz ölçülmemiştir.
                </p>
              </div>
            )}
          </div>

          {cartError && <Banner tone="danger">{cartError}</Banner>}
          {cartMessage && <Banner tone="ok">{cartMessage}</Banner>}
        </div>
      </Card>

      {/* ------------------------- Adaptive plans ------------------------- */}
      {adaptivePlans.length > 0 && (
        <section className="flex flex-col gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-600">
              Pazora Adaptive Basket Intelligence
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-ink">
              Bütçene göre üç akıllı alışveriş planı
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Planlar mevcut katalog ve stok verileriyle hesaplanır; ödeme öncesinde fiyat ve stok
              yeniden doğrulanır.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {adaptivePlans.map((plan) => (
              <Card key={plan.strategy} className="gap-4 p-5">
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-ink">{plan.title}</h3>
                  <p className="mt-1 text-xs text-ink-muted">
                    {plan.distinctProducts} ürün · {plan.distinctBusinesses} mağaza · {plan.totalQuantity} adet
                  </p>
                </div>
                <div className="border-y border-line py-3">
                  <p className="text-2xl font-bold tracking-tight text-pine-700">
                    {formatMoney(plan.total)}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Kalan bütçe: {formatMoney(plan.remainingBudget)}
                  </p>
                </div>
                <ul className="flex flex-col gap-2">
                  {plan.items.map((item) => (
                    <li key={item.productId} className="flex justify-between gap-3 text-sm">
                      <span className="min-w-0 text-ink-soft">{item.name} × {item.quantity}</span>
                      <span className="shrink-0 font-semibold text-ink">{formatMoney(item.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs leading-5 text-ink-muted">{plan.explanations[0]}</p>
                <Button
                  type="button"
                  onClick={() => void addAdaptivePlanToCart(plan)}
                  disabled={!plan.items.length || addingPlan !== null}
                  loading={addingPlan === plan.strategy}
                  block
                >
                  {addingPlan === plan.strategy ? "Sepete ekleniyor..." : "Bu planı sepete ekle"}
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* --------------------------- Search results --------------------------- */}
      {error && <Banner tone="danger">{error}</Banner>}
      {loading && <LoadingState label="Pazora mağazalarındaki ürünler aranıyor..." />}
      {searched && !loading && !error && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-ink">Arama sonuçları</h2>
            <span className="text-xs font-medium text-ink-muted">{visibleProducts.length} ürün</span>
          </div>
          {visibleProducts.length === 0 ? (
            <Card>
              <EmptyState
                icon={<ShoppingBag size={22} aria-hidden="true" />}
                title="Bu ölçütlarla eşleşen ürün bulunamadı"
                description="Arama teriminizi değiştirerek ya da bütçeyi artırarak yeniden deneyin."
              />
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => (
                <Card key={product.id} className="overflow-hidden">
                  <div className="flex h-44 items-center justify-center bg-mist">
                    {product.imageUrl
                      ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain p-4" />
                      : <ShoppingBag size={34} className="text-ink-faint" aria-hidden="true" />}
                  </div>
                  <div className="flex flex-col gap-3 p-4">
                    <div>
                      <h3 className="font-semibold text-ink">{product.name}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-muted">
                        {product.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-lg font-bold text-pine-700">{formatPrice(product)}</span>
                      <span className={product.stockQuantity > 0 ? "text-xs font-medium text-ok" : "text-xs font-medium text-danger"}>
                        {product.stockQuantity > 0 ? `Stokta ${product.stockQuantity}` : "Stokta yok"}
                      </span>
                    </div>
                    {budget && validBudget && (
                      <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
                        <span className="text-xs font-medium text-ink-muted">Sepete dahil et</span>
                        <QuantityStepper
                          value={selectedQuantities[product.id] ?? 0}
                          min={0}
                          max={Math.min(
                            product.stockQuantity,
                            remainingBudget !== null
                              ? (selectedQuantities[product.id] ?? 0) + Math.max(0, Math.floor(remainingBudget / product.price))
                              : product.stockQuantity,
                          )}
                          onChange={(value) => setProductQuantity(product, value)}
                          size="sm"
                          ariaLabel={`${product.name} miktarı`}
                        />
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      icon={<Store size={15} />}
                      onClick={() => navigate(`/customer/businesses/${product.businessId}`)}
                    >
                      Mağazaya git
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ------------------------- Budget basket bar ------------------------- */}
      {budget && validBudget && selectedProducts.length > 0 && (
        <div className="flex flex-col gap-3 rounded-[16px] border border-pine-200 bg-pine-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Bütçene uygun alışveriş sepetin hazır</p>
            <p className="mt-1 text-xs text-ink-muted">
              {selectedProducts.length} farklı ürün · {formatMoney(plannedTotal)} / {parsedBudget !== null ? formatMoney(parsedBudget) : "—"}
            </p>
          </div>
          <Button
            type="button"
            onClick={() => void addBudgetBasketToCart()}
            disabled={addingToCart || plannedTotal > (parsedBudget ?? 0)}
            loading={addingToCart}
            className="shrink-0"
          >
            Seçilenleri sepete ekle
          </Button>
        </div>
      )}
      <FloatingAiAssistant mode="shopping" contextName="Tüm mağazalar" />
    </div>
  );
}
