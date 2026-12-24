
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  RefreshCw,
  Search,
  X,
  CalendarClock,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { getMyBusinesses,  
  getSellerPlanFeatures,
  type SellerPlanFeatures,} from "../../api/businesses.api";
import {
  getPazoraSellerBranches,
  getPazoraInventoryLots,
  receivePazoraInventoryLot,
  verifyPazoraInventoryLotStorage,
  blockPazoraInventoryLot,
  getPazoraProducerOffers,
  createPazoraProducerOffer,
  type PazoraSellerBranch,
  type PazoraInventoryLot,
  type PazoraProducerOffer,
  getPazoraExpiryWasteOpportunities,
  type PazoraExpiryWasteOpportunity,
} from "../../api/pazora-decision.api";
import { getAdvancedInventory, type AdvancedInventoryResponse } from "../../api/advanced-inventory.api";
import InventoryProductsList from "../../components/inventory/InventoryProductsList";
import StockAdjustmentDialog from "../../components/inventory/StockAdjustmentDialog";
import {
  addProductStock,
  getProducts,
  removeProductStock,
  type Product,
} from "../../api/products.api";

const PAGE_SIZE = 10;

export default function InventoryPage() {
  const [businessId, setBusinessId] = useState("");
  const [businesses, setBusinesses] = useState<
    Awaited<ReturnType<typeof getMyBusinesses>>
  >([]);
  const [features, setFeatures] =
  useState<SellerPlanFeatures | null>(null);

const [featuresLoading, setFeaturesLoading] = useState(false);
  const [advancedInventory, setAdvancedInventory] = useState<AdvancedInventoryResponse | null>(null);
  const [advancedInventoryLoading, setAdvancedInventoryLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(
    null
  );
  const [operation, setOperation] = useState<"add" | "remove">("add");
  const [quantity, setQuantity] = useState("1");
  const [saving, setSaving] = useState(false);
  const [branches, setBranches] = useState<PazoraSellerBranch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [lots, setLots] = useState<PazoraInventoryLot[]>([]);
  const [lotsLoading, setLotsLoading] = useState(false);
  const [expiryOpportunities, setExpiryOpportunities] = useState<PazoraExpiryWasteOpportunity[]>([]);
  const [variantLotsExcluded, setVariantLotsExcluded] = useState(0);
  const [expiryLoading, setExpiryLoading] = useState(false);
  const [expiryError, setExpiryError] = useState("");
  const [minimumMarginPercent, setMinimumMarginPercent] = useState("10");
  const [lotError, setLotError] = useState("");
  const [lotCode, setLotCode] = useState("");
  const [lotProductId, setLotProductId] = useState("");
  const [lotQuantity, setLotQuantity] = useState("1");
  const [lotExpiryDate, setLotExpiryDate] = useState("");
  const [lotUnitCost, setLotUnitCost] = useState("");
  const [lotCostCurrency, setLotCostCurrency] = useState("TRY");
  const [storageCondition, setStorageCondition] = useState("");
  const [storageVerificationNote, setStorageVerificationNote] = useState("");
  const [lotBlockReason, setLotBlockReason] = useState("");
  const [lotSaving, setLotSaving] = useState(false);
  const [producerOffers, setProducerOffers] = useState<PazoraProducerOffer[]>([]);
  const [producerCapacity, setProducerCapacity] = useState("1");
  const [producerLeadTime, setProducerLeadTime] = useState("1");
  const [producerProductId, setProducerProductId] = useState("");
  const [producerSaving, setProducerSaving] = useState(false);
  const [producerError, setProducerError] = useState("");

  const loadInventory = useCallback(async () => {
    if (!businessId) {
      setProducts([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await getProducts(businessId, page, PAGE_SIZE);
      setProducts(result.items);
      setTotalCount(result.totalCount);
    } catch {
      setError("Stok bilgileri yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }, [businessId, page]);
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
    if (!businessId || !features?.inventory.advancedManagement) {
      setAdvancedInventory(null);
      return;
    }

    let cancelled = false;
    setAdvancedInventoryLoading(true);

    getAdvancedInventory(businessId, page, PAGE_SIZE)
      .then(result => {
        if (!cancelled) setAdvancedInventory(result);
      })
      .catch(() => {
        if (!cancelled) setAdvancedInventory(null);
      })
      .finally(() => {
        if (!cancelled) setAdvancedInventoryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [businessId, page, features?.inventory.advancedManagement]);

  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      setLoading(true);

      try {
        const result = await getMyBusinesses();

        if (cancelled) return;

        setBusinesses(result);

        if (result.length > 0) {
          setBusinessId((current) => current || result[0].id);
        } else {
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Mağazalarınız yüklenemedi.");
          setLoading(false);
        }
      }
    }

    void loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const loadLots = useCallback(async () => {
    if (!businessId || !selectedBranchId) {
      setLots([]);
      return;
    }
    setLotsLoading(true);
    setLotError("");
    try {
      const result = await getPazoraInventoryLots(businessId, selectedBranchId);
      setLots(result);
    } catch {
      setLotError("Parti stokları yüklenemedi.");
    } finally {
      setLotsLoading(false);
    }
  }, [businessId, selectedBranchId]);

  useEffect(() => {
    if (!businessId) {
      setBranches([]);
      setLots([]);
      setProducerOffers([]);
      setSelectedBranchId("");
      return;
    }
    let cancelled = false;
    Promise.all([
      getPazoraSellerBranches(businessId),
      getPazoraProducerOffers(businessId),
    ]).then(([branchResult, offerResult]) => {
      if (cancelled) return;
      const active = branchResult.filter((item) => item.isActive);
      setBranches(active);
      setSelectedBranchId((current) =>
        active.some((item) => item.id === current) ? current : active[0]?.id ?? "");
      setProducerOffers(offerResult);
    }).catch(() => {
      if (!cancelled) setLotError("Şube veya üretici teklifleri yüklenemedi.");
    });
    return () => { cancelled = true; };
  }, [businessId]);

  useEffect(() => {
    void loadLots();
  }, [loadLots]);

  const loadExpiryOpportunities = useCallback(async () => {
    if (!businessId || !selectedBranchId) {
      setExpiryOpportunities([]);
      setVariantLotsExcluded(0);
      return;
    }
    const margin = Number(minimumMarginPercent);
    if (!Number.isFinite(margin) || margin < 0 || margin >= 100) {
      setExpiryError("Minimum brüt kâr marjı 0 ile 100'den küçük olmalıdır.");
      return;
    }
    setExpiryLoading(true);
    setExpiryError("");
    try {
      const result = await getPazoraExpiryWasteOpportunities(businessId, selectedBranchId, margin, 30);
      setExpiryOpportunities(result.opportunities);
      setVariantLotsExcluded(result.variantLotsExcluded);
    } catch {
      setExpiryError("Son kullanma tarihi riskleri yüklenemedi.");
      setExpiryOpportunities([]);
      setVariantLotsExcluded(0);
    } finally {
      setExpiryLoading(false);
    }
  }, [businessId, selectedBranchId, minimumMarginPercent]);

  useEffect(() => {
    void loadExpiryOpportunities();
  }, [loadExpiryOpportunities]);

  async function handleReceiveLot() {
    const amount = Number(lotQuantity);
    const unitCost = lotUnitCost.trim() === "" ? null : Number(lotUnitCost);
    if (!businessId || !selectedBranchId || !lotProductId ||
      !lotCode.trim() || !Number.isInteger(amount) || amount <= 0 ||
      (unitCost !== null && (!Number.isFinite(unitCost) || unitCost < 0 || lotCostCurrency.trim().length !== 3))) {
      setLotError("Şube, ürün, parti kodu ve pozitif tam sayı miktar girin.");
      return;
    }
    setLotSaving(true);
    setLotError("");
    try {
      await receivePazoraInventoryLot({
        businessId,
        branchId: selectedBranchId,
        productId: lotProductId,
        lotCode: lotCode.trim(),
        quantity: amount,
        expiryDate: lotExpiryDate || null,
        storageCondition: storageCondition.trim() || null,
        variantId: null,
        unitCost,
        costCurrency: unitCost === null ? null : lotCostCurrency.trim().toUpperCase(),
      });
      setLotCode("");
      setLotQuantity("1");
      setLotExpiryDate("");
      setLotUnitCost("");
      setLotCostCurrency("TRY");
      setStorageCondition("");
      setNotice("Parti kaydedildi ve şube stok toplamına eklendi. Depolama doğrulanana kadar önerilere dahil edilmeyecek.");
      await Promise.all([loadLots(), loadInventory(), loadExpiryOpportunities()]);
    } catch {
      setLotError("Parti kaydedilemedi. Parti kodunun şubede benzersiz olduğunu ve ürünün mağazanıza ait olduğunu kontrol edin.");
    } finally {
      setLotSaving(false);
    }
  }

  async function handleVerifyLot(lotId: string) {
    if (!businessId || !storageVerificationNote.trim()) {
      setLotError("Önce depolama kontrol notunu girin.");
      return;
    }
    setLotSaving(true);
    setLotError("");
    try {
      await verifyPazoraInventoryLotStorage(lotId, businessId, storageVerificationNote.trim());
      setStorageVerificationNote("");
      await Promise.all([loadLots(), loadExpiryOpportunities()]);
    } catch {
      setLotError("Parti depolama doğrulaması kaydedilemedi.");
    } finally {
      setLotSaving(false);
    }
  }

  async function handleBlockLot(lotId: string) {
    if (!businessId || !lotBlockReason.trim()) {
      setLotError("Partiyi bloke etmek için gerekçe girin.");
      return;
    }
    setLotSaving(true);
    setLotError("");
    try {
      await blockPazoraInventoryLot(lotId, businessId, lotBlockReason.trim());
      setLotBlockReason("");
      await Promise.all([loadLots(), loadExpiryOpportunities()]);
    } catch {
      setLotError("Parti bloke edilemedi.");
    } finally {
      setLotSaving(false);
    }
  }

  async function handleCreateProducerOffer() {
    const capacity = Number(producerCapacity);
    const leadTime = Number(producerLeadTime);
    if (!businessId || !producerProductId || !Number.isInteger(capacity) ||
      capacity <= 0 || !Number.isInteger(leadTime) || leadTime < 0) {
      setProducerError("Ürün, pozitif kapasite ve sıfır veya daha büyük teslimat süresi girin.");
      return;
    }
    setProducerSaving(true);
    setProducerError("");
    try {
      await createPazoraProducerOffer({
        businessId,
        productId: producerProductId,
        availableUnits: capacity,
        leadTimeDays: leadTime,
      });
      setProducerCapacity("1");
      setProducerLeadTime("1");
      const updated = await getPazoraProducerOffers(businessId);
      setProducerOffers(updated);
      setNotice("Üretici teklifi kaydedildi. Kullanılmadan önce yönetici doğrulaması gerekir.");
    } catch {
      setProducerError("Teklif kaydedilemedi. Bu ürün için aynı mağazadan daha önce teklif oluşturulmuş olabilir.");
    } finally {
      setProducerSaving(false);
    }
  }

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("tr-TR");

    if (!term) return products;

    return products.filter((product) =>
      product.name.toLocaleLowerCase("tr-TR").includes(term)
    );
  }, [products, search]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  async function handleStockUpdate() {
    if (!businessId || !selectedProduct) return;

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setError("Lütfen 1 veya daha büyük tam sayı girin.");
      return;
    }

    if (
      operation === "remove" &&
      amount > selectedProduct.stockQuantity
    ) {
      setError("Stok miktarından daha fazla ürün çıkaramazsınız.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (operation === "add") {
        await addProductStock(businessId, selectedProduct.id, amount);
      } else {
        await removeProductStock(businessId, selectedProduct.id, amount);
      }

      setNotice(
        operation === "add"
          ? "Stok başarıyla artırıldı."
          : "Stok başarıyla azaltıldı."
      );

      setSelectedProduct(null);
      setQuantity("1");
      await loadInventory();
    } catch {
      setError("Stok güncellenemedi. Lütfen tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pazora-workspace min-h-full space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Mağaza yönetimi / Stok</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900">
            Stok Yönetimi
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Ürün miktarlarını takip edin ve stok hareketlerini yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadInventory()}
          disabled={loading || !businessId}
          className="inline-flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-[#115E59] hover:text-[#115E59] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Yenile
        </button>
      </div>

      <div className="border border-gray-200 bg-white p-4 sm:p-5">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Mağaza
        </label>
        <select
          value={businessId}
          onChange={(event) => {
            setBusinessId(event.target.value);
            setPage(1);
            setNotice("");
            setError("");
          }}
          className="w-full max-w-md border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#115E59]"
        >
          {businesses.length === 0 && (
            <option value="">Mağaza bulunamadı</option>
          )}
          {businesses.map((business) => (
            <option key={business.id} value={business.id}>
              {business.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Toplam ürün</p>
              <p className="mt-2 text-3xl font-semibold text-gray-900">
                {totalCount}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center bg-[#E6F4F1] text-[#115E59]">
              <Boxes size={22} />
            </div>
          </div>
        </div>

        <div className="border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Düşük stok (5 veya altı)
              </p>
              <p className="mt-2 text-3xl font-semibold text-amber-600">
                {advancedInventoryLoading ? "…" : advancedInventory?.lowStockCount ?? 0}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center bg-amber-50 text-amber-600">
              <AlertTriangle size={22} />
            </div>
          </div>
        </div>
      </div>
{featuresLoading ? (
  <div className="rounded-xl border border-gray-200 bg-white p-6">
    <div className="h-5 w-48 animate-pulse rounded bg-gray-100" />
    <div className="mt-3 h-4 w-72 animate-pulse rounded bg-gray-100" />
  </div>
) : features?.inventory.advancedManagement ? (
  <div className="border border-emerald-200 bg-linear-to-br from-white to-emerald-50/70 p-6 shadow-sm">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Boxes className="h-5 w-5 text-emerald-700" />
          <h3 className="font-semibold text-gray-900">
            Gelişmiş Stok Yönetimi
          </h3>
          <span className="bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
            PRO
          </span>
        </div>
        <p className="text-sm text-gray-600">
          Stok seviyelerinizi daha ayrıntılı takip edin ve kritik ürünleri kolayca belirleyin.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:min-w-70">
        <div className="border border-gray-200 bg-white p-4">
          <p className="text-xs text-gray-500">
            Stokta olmayan · tüm mağaza
          </p>
          <p className="mt-1 text-2xl font-semibold text-red-600">
            {advancedInventoryLoading ? "…" : advancedInventory?.outOfStockCount ?? "—"}
          </p>
        </div>

        <div className="border border-gray-200 bg-white p-4">
          <p className="text-xs text-gray-500">
            Düşük stoklu · tüm mağaza
          </p>
          <p className="mt-1 text-2xl font-semibold text-amber-600">
            {advancedInventoryLoading ? "…" : advancedInventory?.lowStockCount ?? "—"}
          </p>
        </div>
      </div>
    </div>

    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-4 text-xs text-gray-500">
      <span>Toplam ürün: <strong className="text-gray-800">{advancedInventoryLoading ? "…" : advancedInventory?.totalProducts ?? "—"}</strong></span>
      <span>Toplam stok değeri: <strong className="text-gray-800">{advancedInventoryLoading ? "…" : new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(advancedInventory?.totalInventoryValue ?? 0)}</strong></span>
    </div>
  </div>
) : (
  <div className="flex flex-col gap-4 border border-emerald-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
    <div>
      <div className="flex items-center gap-2">
        <Boxes className="h-5 w-5 text-emerald-700" />
        <h3 className="font-semibold text-gray-900">
          Gelişmiş Stok Yönetimi
        </h3>
        <span className="bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
          PRO
        </span>
      </div>
      <p className="mt-1 text-sm text-gray-500">
        Gelişmiş stok takibi ve yönetim özelliklerinin kilidini açın.
      </p>
    </div>

    <button
      type="button"
      onClick={() => window.location.href = "/seller-plans"}
      className="shrink-0 bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
    >
      PRO'yu Keşfet
    </button>
  </div>
)}
      <section className="space-y-5 border border-emerald-100 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <CalendarClock className="text-emerald-700" size={22} />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Parti ve son kullanma tarihi yönetimi</h2>
            <p className="mt-1 text-xs text-gray-500">Gerçek teslim alınan partileri kaydedin. Yeni partiler depolama doğrulaması yapılana kadar akıllı aile sepetine dahil edilmez.</p>
          </div>
        </div>
        <label className="block max-w-md">
          <span className="mb-1 block text-xs font-medium text-gray-600">Şube</span>
          <select value={selectedBranchId} onChange={(event) => setSelectedBranchId(event.target.value)}
            className="h-11 w-full border border-gray-200 bg-white px-3 text-sm">
            {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}{branch.isMain ? " (Ana şube)" : ""} — {branch.city}</option>)}
          </select>
        </label>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
          <label className="xl:col-span-1">
            <span className="mb-1 block text-xs font-medium text-gray-600">Ürün</span>
            <select value={lotProductId} onChange={(event) => setLotProductId(event.target.value)}
              className="h-11 w-full border border-gray-200 bg-white px-3 text-sm">
              <option value="">Ürün seçin</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Parti kodu</span>
            <input value={lotCode} onChange={(event) => setLotCode(event.target.value)} maxLength={100}
              className="h-11 w-full border border-gray-200 px-3 text-sm" placeholder="LOT-2026-001" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Miktar</span>
            <input type="number" min="1" step="1" value={lotQuantity} onChange={(event) => setLotQuantity(event.target.value)}
              className="h-11 w-full border border-gray-200 px-3 text-sm" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Son kullanma tarihi</span>
            <input type="date" value={lotExpiryDate} onChange={(event) => setLotExpiryDate(event.target.value)}
              className="h-11 w-full border border-gray-200 px-3 text-sm" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Birim alış maliyeti (isteğe bağlı)</span>
            <input type="number" min="0" step="0.01" value={lotUnitCost} onChange={(event) => setLotUnitCost(event.target.value)}
              className="h-11 w-full border border-gray-200 px-3 text-sm" placeholder="25.00" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Maliyet para birimi</span>
            <input value={lotCostCurrency} onChange={(event) => setLotCostCurrency(event.target.value.toUpperCase())} maxLength={3}
              className="h-11 w-full border border-gray-200 px-3 text-sm" placeholder="TRY" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Depolama koşulu</span>
            <input value={storageCondition} onChange={(event) => setStorageCondition(event.target.value)} maxLength={500}
              className="h-11 w-full border border-gray-200 px-3 text-sm" placeholder="Soğuk zincir..." />
          </label>
        </div>
        <button type="button" onClick={() => void handleReceiveLot()} disabled={lotSaving || !selectedBranchId || products.length === 0}
          className="h-10 bg-[#176B4D] px-5 text-sm font-bold text-white disabled:opacity-50">
          {lotSaving ? "Kaydediliyor..." : "Teslim alınan partiyi kaydet"}
        </button>
        {lotError && <p role="alert" className="text-sm text-red-700">{lotError}</p>}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-gray-900">Şube parti listesi</h3>
            <button type="button" onClick={() => void loadLots()} disabled={lotsLoading || !selectedBranchId}
              className="text-xs font-semibold text-emerald-700 disabled:opacity-50">{lotsLoading ? "Yükleniyor..." : "Partileri yenile"}</button>
          </div>
          {lotsLoading ? <p className="text-sm text-gray-500">Partiler yükleniyor...</p> :
            lots.length === 0 ? <p className="border border-gray-100 bg-gray-50 p-4 text-sm text-gray-500">Bu şubede kaydedilmiş parti bulunmuyor.</p> :
            <div className="divide-y divide-gray-100 border border-gray-100">
              {lots.map((lot) => (
                <div key={lot.id} className="grid gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{products.find((product) => product.id === lot.productId)?.name ?? lot.productId} · {lot.lotCode}</p>
                    <p className="mt-1 text-xs text-gray-500">Kalan {lot.quantityRemaining} · Rezerve {lot.reservedQuantity} · Kullanılabilir {lot.availableQuantity} · SKT {lot.expiryDate ?? "Belirtilmemiş"}</p>
                    <p className="mt-1 text-xs text-gray-500">{lot.storageCondition || "Depolama notu yok"} · {lot.isBlocked ? "Bloke" : lot.storageVerifiedAtUtc ? "Depolama doğrulandı" : "Doğrulama bekliyor"}</p>
                    <p className="mt-1 text-xs text-gray-500">Alış maliyeti: {lot.unitCost == null ? "Kayıtlı değil" : `${lot.unitCost.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ${lot.costCurrency ?? ""}`}</p>
                    {lot.blockReason && <p className="mt-1 text-xs text-red-700">Gerekçe: {lot.blockReason}</p>}
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row lg:items-center">
                    {!lot.storageVerifiedAtUtc && !lot.isBlocked && (
                      <button type="button" disabled={lotSaving || !storageVerificationNote.trim()}
                        onClick={() => void handleVerifyLot(lot.id)}
                        className="inline-flex h-9 items-center justify-center gap-1 border border-emerald-200 px-3 text-xs font-semibold text-emerald-700 disabled:opacity-40">
                        <ShieldCheck size={14} /> Depolamayı doğrula
                      </button>
                    )}
                    {!lot.isBlocked && (
                      <button type="button" disabled={lotSaving || !lotBlockReason.trim()}
                        onClick={() => void handleBlockLot(lot.id)}
                        className="h-9 border border-red-200 px-3 text-xs font-semibold text-red-700 disabled:opacity-40">
                        Partiyi bloke et
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>}
          {lots.some((lot) => !lot.isBlocked) && (
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <label>
                <span className="mb-1 block text-xs font-medium text-gray-600">Depolama doğrulama notu</span>
                <input value={storageVerificationNote} onChange={(event) => setStorageVerificationNote(event.target.value)}
                  className="h-10 w-full border border-gray-200 px-3 text-sm" placeholder="Kontrol edilen koşulları yazın" />
              </label>
              <label>
                <span className="mb-1 block text-xs font-medium text-gray-600">Bloke etme gerekçesi</span>
                <input value={lotBlockReason} onChange={(event) => setLotBlockReason(event.target.value)}
                  className="h-10 w-full border border-gray-200 px-3 text-sm" placeholder="Örn. sıcaklık sapması" />
              </label>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4 border border-amber-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-800"><AlertTriangle size={19}/><h2 className="text-lg font-bold text-gray-900">Parti bazında son kullanma riski</h2></div>
            <p className="mt-1 max-w-3xl text-xs leading-5 text-gray-500">Son 30 günlük gözlenen satış hızını FEFO sırasıyla kullanır. Maliyet kaydı olan partiler için yalnızca belirlenen brüt kâr tabanını koruyan azami indirim sınırını hesaplar.</p>
          </div>
          <button type="button" onClick={() => void loadExpiryOpportunities()} disabled={expiryLoading || !selectedBranchId}
            className="inline-flex h-9 items-center justify-center gap-2 border border-amber-200 px-3 text-xs font-semibold text-amber-900 disabled:opacity-50">
            <RefreshCw size={14} className={expiryLoading ? "animate-spin" : ""}/> Yenile
          </button>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="w-44">
            <span className="mb-1 block text-xs font-medium text-gray-600">Minimum brüt kâr marjı (%)</span>
            <input type="number" min="0" max="100" step="0.5" value={minimumMarginPercent}
              onChange={(event) => setMinimumMarginPercent(event.target.value)} className="h-10 w-full border border-gray-200 px-3 text-sm"/>
          </label>
          <p className="max-w-xl text-xs leading-5 text-gray-500">Varsayılan %10 mağaza politikası varsayımıdır; mağazanızın gerçek marj politikasına göre değiştirin. Sistem fiyatı otomatik değiştirmez.</p>
        </div>
        {expiryError && <p role="alert" className="text-sm text-red-700">{expiryError}</p>}
        {variantLotsExcluded > 0 && <p className="border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{variantLotsExcluded} parti analiz dışında bırakıldı. Bunlar, varyantlı ürünlerin ana veya varyant partileridir; satış ve fiyat verileri varyant seviyesinde ayrıştırılmadığı için ürün düzeyindeki satış hızı bu partilere uygulanmadı.</p>}
        {expiryLoading ? <p className="text-sm text-gray-500">Parti riskleri hesaplanıyor...</p> :
          expiryOpportunities.length === 0 ? <p className="border border-gray-100 bg-gray-50 p-4 text-sm text-gray-500">Bu şubede seçilen 30 günlük ufuk içinde riskli parti bulunamadı.</p> :
          <div className="divide-y divide-gray-100 border border-gray-100">
            {expiryOpportunities.map((item) => (
              <article key={item.lotId} className="grid gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">{item.productName} · {item.lotCode}</p>
                    <span className={item.status === "Expired" ? "border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-800" : item.status === "StorageReviewRequired" ? "border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800" : "border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-800"}>
                      {item.status === "Expired" ? "Süresi geçmiş" : item.status === "StorageReviewRequired" ? "Depolama kontrolü gerekli" : "Satış riski"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">SKT: {item.expiryDate} · {item.daysUntilExpiry < 0 ? Math.abs(item.daysUntilExpiry) + " gün geçmiş" : item.daysUntilExpiry + " gün kaldı"} · Kullanılabilir: {item.availableUnits} adet · Riskli tahmin: {item.atRiskUnits} adet</p>
                  <p className="mt-1 text-xs text-gray-500">30 günlük satış hızı: {item.dailySalesRate.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} adet/gün · SKT'ye kadar beklenen talep: {item.expectedDemandBeforeExpiry == null ? "Hesaplanamadı" : item.expectedDemandBeforeExpiry.toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " adet"}</p>
                  <p className="mt-2 text-xs leading-5 text-gray-600">{item.markdownReason}</p>
                </div>
                <div className="min-w-0 border border-gray-100 bg-gray-50 p-3 lg:w-64">
                  <p className="text-xs text-gray-500">Parti maliyet riski</p>
                  <p className="mt-1 text-lg font-semibold text-gray-900">{item.atRiskCostExposure == null ? "Maliyet bilinmiyor" : item.atRiskCostExposure.toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " " + item.costCurrency}</p>
                  <p className="mt-2 text-xs text-gray-500">Asgari satış fiyatı: {item.minimumSellingPrice == null ? "Hesaplanamadı" : item.minimumSellingPrice.toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " " + item.currentCurrency}</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-800">Azami güvenli indirim: {item.markdownEligible ? "%" + item.maximumSafeDiscountPercent?.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) : "Önerilemiyor"}</p>
                </div>
              </article>
            ))}
          </div>}
        <p className="text-xs leading-5 text-amber-800">Satış hızı gerçekleşen satışlardan hesaplanır; geçmiş stok tükenmeleri talebi olduğundan düşük gösterebilir. Bu tahmin fiyat esnekliğini veya indirim sonrası satış artışını modellemez. Maliyet yoksa indirim sınırı üretilmez. Süresi geçmiş ürünler için indirim önerilmez. Otomatik fiyat veya stok değişikliği yapılmaz; gıda güvenliği ve mağaza onayı gereklidir.</p>
      </section>
      <section className="space-y-4 border border-sky-100 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <Truck className="text-sky-700" size={22} />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Üretici ve yerel tedarik kapasitesi</h2>
            <p className="mt-1 text-xs text-gray-500">Kendi ürününüz için kapasite ve teslimat süresi teklifi girin. Yönetici doğrulayana kadar karar motoru bu teklifi kullanmaz.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Ürün</span>
            <select value={producerProductId} onChange={(event) => setProducerProductId(event.target.value)}
              className="h-11 w-full border border-gray-200 bg-white px-3 text-sm">
              <option value="">Ürün seçin</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Sunulabilir kapasite</span>
            <input type="number" min="1" step="1" value={producerCapacity} onChange={(event) => setProducerCapacity(event.target.value)}
              className="h-11 w-full border border-gray-200 px-3 text-sm" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-medium text-gray-600">Teslimat süresi (gün)</span>
            <input type="number" min="0" max="365" step="1" value={producerLeadTime} onChange={(event) => setProducerLeadTime(event.target.value)}
              className="h-11 w-full border border-gray-200 px-3 text-sm" />
          </label>
        </div>
        <button type="button" onClick={() => void handleCreateProducerOffer()} disabled={producerSaving || !producerProductId}
          className="h-10 bg-sky-800 px-5 text-sm font-bold text-white disabled:opacity-50">
          {producerSaving ? "Teklif kaydediliyor..." : "Üretici kapasite teklifi gönder"}
        </button>
        {producerError && <p role="alert" className="text-sm text-red-700">{producerError}</p>}
        <div className="divide-y divide-gray-100 border border-gray-100">
          {producerOffers.length === 0 ? <p className="p-3 text-sm text-gray-500">Henüz tedarik teklifi yok.</p> :
            producerOffers.map((offer) => (
              <div key={offer.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{products.find((product) => product.id === offer.productId)?.name ?? offer.productId}</p>
                  <p className="mt-1 text-xs text-gray-500">{offer.availableUnits} birim · {offer.unitPrice} {offer.currency} · {offer.leadTimeDays} gün</p>
                </div>
                <span className={offer.isVerified ? "border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-800" : "border border-amber-200 bg-amber-50 px-2 py-1 text-xs text-amber-800"}>
                  {offer.isVerified ? (offer.isLocal ? "Doğrulanmış yerel üretici" : "Doğrulanmış tedarikçi") : "Yönetici doğrulaması bekliyor"}
                </span>
              </div>
            ))}
        </div>
      </section>

      {notice && (
        <div className="border border-[#B9DCD5] bg-[#E6F4F1] px-4 py-3 text-sm text-[#134E4A]">
          {notice}
        </div>
      )}

      {error && (
        <div className="flex items-start justify-between gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Mesajı kapat"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h2 className="font-semibold text-gray-900">Ürün stokları</h2>
            <p className="mt-1 text-sm text-gray-500">
              Güncel ürün miktarlarını görüntüleyin.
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

        <InventoryProductsList
          products={filteredProducts}
          loading={loading}
          search={search}
          onAddStock={(product) => {
            setSelectedProduct(product);
            setOperation("add");
            setQuantity("1");
            setError("");
            setNotice("");
          }}
          onRemoveStock={(product) => {
            setSelectedProduct(product);
            setOperation("remove");
            setQuantity("1");
            setError("");
            setNotice("");
          }}
        />

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            {totalCount === 0
              ? "Gösterilecek ürün yok"
              : `${(page - 1) * PAGE_SIZE + 1}–${Math.min(
                  page * PAGE_SIZE,
                  totalCount
                )} / ${totalCount} ürün`}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              Önceki
            </button>
            <span className="px-2 text-sm text-gray-600">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              Sonraki
            </button>
          </div>
        </div>
      </div>

      <StockAdjustmentDialog
        product={selectedProduct}
        operation={operation}
        quantity={quantity}
        saving={saving}
        error={error}
        onQuantityChange={setQuantity}
        onClose={() => setSelectedProduct(null)}
        onSubmit={() => void handleStockUpdate()}
      />
    </div>
  );
}
