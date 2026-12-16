
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Minus,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { getMyBusinesses,  
  getSellerPlanFeatures,
  type SellerPlanFeatures,} from "../../api/businesses.api";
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
                {lowStockCount}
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
            Bu sayfada stokta olmayan
          </p>
          <p className="mt-1 text-2xl font-semibold text-red-600">
            {products.filter((product) => product.stockQuantity === 0).length}
          </p>
        </div>

        <div className="border border-gray-200 bg-white p-4">
          <p className="text-xs text-gray-500">
            Bu sayfada düşük stoklu
          </p>
          <p className="mt-1 text-2xl font-semibold text-amber-600">
            {lowStockCount}
          </p>
        </div>
      </div>
    </div>

    <p className="mt-3 text-xs text-gray-400">
      Sayılar yalnızca görüntülenen sayfadaki ürünleri kapsar.
    </p>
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
