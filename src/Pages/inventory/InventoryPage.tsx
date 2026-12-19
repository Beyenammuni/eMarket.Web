
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Minus,
  Plus,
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
} from "../../api/pazora-decision.api";
import { getAdvancedInventory, type AdvancedInventoryResponse } from "../../api/advanced-inventory.api";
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
  const [lotError, setLotError] = useState("");
  const [lotCode, setLotCode] = useState("");
  const [lotProductId, setLotProductId] = useState("");
  const [lotQuantity, setLotQuantity] = useState("1");
  const [lotExpiryDate, setLotExpiryDate] = useState("");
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

  async function handleReceiveLot() {
    const amount = Number(lotQuantity);
    if (!businessId || !selectedBranchId || !lotProductId ||
      !lotCode.trim() || !Number.isInteger(amount) || amount <= 0) {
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
      });
      setLotCode("");
      setLotQuantity("1");
      setLotExpiryDate("");
      setStorageCondition("");
      setNotice("Parti kaydedildi ve şube stok toplamına eklendi. Depolama doğrulanana kadar önerilere dahil edilmeyecek.");
      await Promise.all([loadLots(), loadInventory()]);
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
      await loadLots();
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
      await loadLots();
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

  const lowStockCount = products.filter(
    (product) => product.stockQuantity <= 5
  ).length;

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
    <div className="min-h-full space-y-6 bg-gray-50/50 p-4 sm:p-6 lg:p-8">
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
          className="inline-flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-green-700 hover:text-green-700 disabled:opacity-50"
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
          className="w-full max-w-md border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-700"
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
            <div className="flex h-11 w-11 items-center justify-center bg-green-50 text-green-700">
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
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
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
        <div className="border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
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
              className="w-full border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-700"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-175 text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Ürün</th>
                <th className="px-5 py-3 font-medium">SKU / Ürün ID</th>
                <th className="px-5 py-3 font-medium">Mevcut stok</th>
                <th className="px-5 py-3 font-medium">Durum</th>
                <th className="px-5 py-3 text-right font-medium">İşlemler</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-gray-500">
                    Stok bilgileri yükleniyor...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <Boxes size={30} className="mx-auto mb-3 text-gray-300" />
                    <p className="font-medium text-gray-700">
                      {search ? "Ürün bulunamadı" : "Henüz ürün yok"}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {search
                        ? "Farklı bir ürün adı deneyin."
                        : "Ürün eklediğinizde stoklarınız burada görünecek."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-11 w-11 border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center bg-gray-100 text-gray-400">
                            <Boxes size={19} />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {product.id.slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {product.id.slice(0, 8)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-semibold text-gray-900">
                        {product.stockQuantity}
                      </span>
                      <span className="ml-1 text-xs text-gray-500">adet</span>
                    </td>

                    <td className="px-5 py-4">
                      {product.stockQuantity === 0 ? (
                        <span className="border border-red-200 bg-red-50 px-2.5 py-1 text-xs text-red-700">
                          Tükendi
                        </span>
                      ) : product.stockQuantity <= 5 ? (
                        <span className="border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs text-amber-700">
                          Düşük stok
                        </span>
                      ) : (
                        <span className="border border-green-200 bg-green-50 px-2.5 py-1 text-xs text-green-700">
                          Stokta
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProduct(product);
                            setOperation("add");
                            setQuantity("1");
                            setError("");
                            setNotice("");
                          }}
                          className="inline-flex items-center gap-1.5 border border-green-200 px-3 py-2 text-xs font-medium text-green-700 transition hover:bg-green-50"
                        >
                          <Plus size={14} />
                          Stok ekle
                        </button>

                        <button
                          type="button"
                          disabled={product.stockQuantity <= 0}
                          onClick={() => {
                            setSelectedProduct(product);
                            setOperation("remove");
                            setQuantity("1");
                            setError("");
                            setNotice("");
                          }}
                          className="inline-flex items-center gap-1.5 border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus size={14} />
                          Azalt
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => !saving && setSelectedProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="stock-dialog-title"
            className="w-full max-w-md border border-gray-200 bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="stock-dialog-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  {operation === "add" ? "Stok ekle" : "Stok azalt"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedProduct.name}
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setSelectedProduct(null)}
                className="text-gray-400 hover:text-gray-700 disabled:opacity-50"
                aria-label="Kapat"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 border border-gray-100 bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Mevcut stok</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {selectedProduct.stockQuantity} adet
              </p>
            </div>

            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void handleStockUpdate();
              }}
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  {operation === "add" ? "Eklenecek miktar" : "Çıkarılacak miktar"}
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
                />
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="text-sm text-gray-500">Yeni stok</span>
                <span className="text-lg font-semibold text-gray-900">
                  {Math.max(
                    0,
                    selectedProduct.stockQuantity +
                      (operation === "add" ? 1 : -1) * (Number(quantity) || 0)
                  )}{" "}
                  adet
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-green-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-green-800 disabled:opacity-50"
                >
                  {saving
                    ? "Kaydediliyor..."
                    : operation === "add"
                      ? "Stoku artır"
                      : "Stoku azalt"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setSelectedProduct(null)}
                  className="border border-gray-200 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  İptal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
