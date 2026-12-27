import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  ChevronRight,
  CreditCard,
  Eye,
  MapPin,
  Plus,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import FloatingAiAssistant from "../../components/ai/FloatingAiAssistant";
import { getCart, addToCart as addProductToCart } from "../../api/cart.api";
import { getProducts, type Product, type ProductVariant } from "../../api/products.api";
import { getBusinessById } from "../../api/businesses.api";
import {
  createSubscription,
  type CreateSubscriptionRequest,
  type CreateSubscriptionResponse,
} from "../../api/subscriptions.api";
import {
  createUserAddress,
  getUserAddresses,
  type UserAddress,
} from "../../api/users.api";
import { useCart } from "../../context/CartContext";
import Button from "../../shared/ui/Button";
import Modal from "../../shared/ui/Modal";
import Badge from "../../shared/ui/Badge";
import { Input } from "../../shared/ui/Input";
import QuantityStepper from "../../shared/ui/QuantityStepper";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatMoney, discountPercent } from "../../shared/lib/format";
import { aiAssistantModeForBusinessType } from "../../shared/lib/business-types";

const DELIVERY_DAYS = [
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
];

interface SubscriptionAddressForm {
  addressTitle: string;
  fullName: string;
  phoneNumber: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode: string;
  neighborhood: string;
  street: string;
  buildingNumber: string;
  apartmentNumber: string;
}

const EMPTY_ADDRESS: SubscriptionAddressForm = {
  addressTitle: "",
  fullName: "",
  phoneNumber: "",
  addressLine: "",
  city: "",
  district: "",
  postalCode: "",
  neighborhood: "",
  street: "",
  buildingNumber: "",
  apartmentNumber: "",
};

export default function CustomerBusinessPage() {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const { addToCart, totalItems, items, clearCart } = useCart();

  const [cartError, setCartError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [productSort, setProductSort] = useState("default");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState("");
  const [businessTypeName, setBusinessTypeName] = useState("");
  const [supportsSubscriptions, setSupportsSubscriptions] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogTotalCount, setCatalogTotalCount] = useState(0);
  const [catalogError, setCatalogError] = useState("");
  const catalogPageSize = 24;

  // Subscription flow
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [subscriptionStep, setSubscriptionStep] = useState<"products" | "address" | "payment">("products");
  const [subscriptionSuccess, setSubscriptionSuccess] = useState<CreateSubscriptionResponse | null>(null);
  const [selectedSubscriptionProducts, setSelectedSubscriptionProducts] = useState<Record<string, number>>({});
  const [deliveryDay, setDeliveryDay] = useState(1);
  const [firstDeliveryDate, setFirstDeliveryDate] = useState("");
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [showSubscriptionInfo, setShowSubscriptionInfo] = useState(false);

  // Quick view
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewVariantId, setQuickViewVariantId] = useState("");
  const [quickViewQuantity, setQuickViewQuantity] = useState(1);
  const [selectedVariantIds, setSelectedVariantIds] = useState<Record<string, string>>({});

  // Addresses
  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<SubscriptionAddressForm>(EMPTY_ADDRESS);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const aiAssistantMode = aiAssistantModeForBusinessType(businessTypeName);

  // Pre-fill from the selected saved address
  useEffect(() => {
    if (savedAddresses.length === 0) return;

    const savedAddressId = localStorage.getItem("pazora_selected_address_id");
    const address =
      savedAddresses.find((item) => item.id === savedAddressId) ??
      savedAddresses.find((item) => item.isDefault) ??
      savedAddresses[0];

    if (!address) return;
    selectSavedAddress(address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedAddresses]);

  useEffect(() => {
    async function loadBusiness() {
      if (!businessId) return;
      try {
        const business = await getBusinessById(businessId);
        setBusinessName(business.name);
        setBusinessTypeName(business.typeName);
        setSupportsSubscriptions(business.supportsSubscriptions);
      } catch (error) {
        console.error("Load business error:", error);
      }
    }

    async function loadAddresses() {
      try {
        setAddressesLoading(true);
        const addresses = await getUserAddresses();
        setSavedAddresses(addresses);
        const defaultAddress = addresses.find((address) => address.isDefault);
        if (defaultAddress) selectSavedAddress(defaultAddress);
      } catch (error) {
        console.error("Load addresses error:", error);
      } finally {
        setAddressesLoading(false);
      }
    }

    loadBusiness();
    loadAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId]);

  useEffect(() => {
    let cancelled = false;

    async function loadCatalogPage() {
      if (!businessId) {
        setProducts([]);
        setCatalogTotalCount(0);
        setLoading(false);
        return;
      }

      setLoading(true);
      setCatalogError("");
      const sortBy = productSort.startsWith("price-")
        ? "price"
        : productSort === "name"
          ? "name"
          : undefined;
      const sortDescending = productSort === "price-high";

      try {
        const response = await getProducts(
          businessId,
          catalogPage,
          catalogPageSize,
          productSearch,
          sortBy,
          sortDescending,
          true,
          onlyAvailable,
        );

        if (cancelled) return;
        setProducts(response.items);
        setCatalogTotalCount(response.totalCount);
      } catch (error) {
        if (!cancelled) {
          console.error("Load customer catalog page error:", error);
          setCatalogError("Ürünler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.");
          setProducts([]);
          setCatalogTotalCount(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCatalogPage();
    return () => { cancelled = true; };
  }, [businessId, catalogPage, productSearch, productSort, onlyAvailable]);

  function selectSavedAddress(address: UserAddress) {
    setSelectedAddressId(address.id);
    setAddressForm({
      addressTitle: address.title ?? "",
      fullName: address.fullName ?? "",
      phoneNumber: address.phoneNumber ?? "",
      addressLine: address.addressLine ?? "",
      city: address.city ?? "",
      district: address.district ?? "",
      postalCode: address.postalCode ?? "",
      neighborhood: address.neighborhood ?? "",
      street: address.street ?? "",
      buildingNumber: address.buildingNumber ?? "",
      apartmentNumber: address.apartmentNumber ?? "",
    });
  }

  function setFormField(key: keyof SubscriptionAddressForm, value: string) {
    setAddressForm((current) => ({ ...current, [key]: value }));
  }

  const filteredProducts = products
    .filter((product) => {
      const searchTerm = productSearch.trim().toLocaleLowerCase("tr");
      const matchesSearch =
        searchTerm === "" || product.name.toLocaleLowerCase("tr").includes(searchTerm);

      const activeVariants = (product.variants ?? []).filter((variant) => variant.isActive);
      const selectedVariantId = selectedVariantIds[product.id];
      const selectedVariant = activeVariants.find((variant) => variant.id === selectedVariantId);

      const hasStock =
        activeVariants.length > 0
          ? selectedVariant
            ? selectedVariant.stockQuantity > 0
            : activeVariants.some((variant) => variant.stockQuantity > 0)
          : product.stockQuantity > 0;

      return matchesSearch && (!onlyAvailable || hasStock);
    })
    .sort((a, b) => {
      const getEffectivePrice = (product: Product) => {
        const activeVariants = (product.variants ?? []).filter((variant) => variant.isActive);
        const selectedVariant =
          activeVariants.find((variant) => variant.id === selectedVariantIds[product.id]) ??
          activeVariants[0];
        const price = selectedVariant?.price ?? product.price;
        const promotion = selectedVariant ? selectedVariant.promotion : product.promotion;
        return promotion?.discountedPrice ?? price;
      };

      switch (productSort) {
        case "price-low":
          return getEffectivePrice(a) - getEffectivePrice(b);
        case "price-high":
          return getEffectivePrice(b) - getEffectivePrice(a);
        case "name":
          return a.name.localeCompare(b.name, "tr");
        default:
          return 0;
      }
    });

  if (loading) {
    return <LoadingState label="Ürünler yükleniyor..." />;
  }

  const availableProducts = products.filter((product) => product.stockQuantity > 0);

  const selectedSubscriptionCount = Object.values(selectedSubscriptionProducts).reduce(
    (total, quantity) => total + quantity,
    0,
  );

  const selectedSubscriptionTotal = Object.entries(selectedSubscriptionProducts).reduce(
    (total, [productId, quantity]) => {
      const product = products.find((item) => item.id === productId);
      return product ? total + product.price * quantity : total;
    },
    0,
  );

  async function handleAddToCart(
    product: Product,
    variantId?: string | null,
    quantity: number = 1,
  ) {
    try {
      const hasOtherBusiness = items.some((item) => item.businessId !== product.businessId);
      setCartError("");

      if (hasOtherBusiness) {
        setCartError(
          "Sepetinizde başka bir mağazaya ait ürünler var. Farklı bir mağazadan ürün eklemek için önce sepetinizi temizleyin.",
        );
        return false;
      }

      const selectedVariant = (product.variants ?? []).find(
        (variant) => variant.id === variantId && variant.isActive,
      );
      const availableStock = selectedVariant?.stockQuantity ?? product.stockQuantity;

      if (quantity < 1 || quantity > availableStock) {
        setCartError("Seçilen miktar mevcut stok miktarını aşıyor.");
        return false;
      }

      await addProductToCart(product.id, quantity, selectedVariant?.id ?? null);
      const cart = await getCart();

      console.debug(
        "Cart synced:",
        cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      );

      addToCart({
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        businessId: product.businessId,
        name: selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name,
        price: selectedVariant?.price ?? product.price,
        imageUrl: product.imageUrl,
        quantity,
        stockQuantity: availableStock,
      });

      return true;
    } catch (error) {
      console.error("Add to cart error:", error);
      setCartError("Ürün sepete eklenirken bir hata oluştu.");
      return false;
    }
  }

  // Subscription handlers
  function getSubscriptionQuantity(productId: string) {
    return selectedSubscriptionProducts[productId] ?? 0;
  }

  function updateSubscriptionProduct(product: Product, quantity: number) {
    if (quantity <= 0) {
      setSelectedSubscriptionProducts((current) => {
        const next = { ...current };
        delete next[product.id];
        return next;
      });
      return;
    }

    setSelectedSubscriptionProducts((current) => ({
      ...current,
      [product.id]: Math.min(quantity, product.stockQuantity),
    }));
  }

  function openSubscription() {
    setSubscriptionSuccess(null);
    setSubscriptionStep("products");
    setShowSubscriptionInfo(false);
    setIsSubscriptionOpen(true);
  }

  function closeSubscription() {
    if (subscriptionLoading) return;
    setIsSubscriptionOpen(false);
    setShowSubscriptionInfo(false);
    setSubscriptionSuccess(null);
    setSubscriptionStep("products");
  }

  function validateAddress(): boolean {
    if (!selectedAddressId && !showNewAddress) {
      alert("Lütfen bir teslimat adresi seçin.");
      return false;
    }

    const { fullName, phoneNumber, addressLine, city, district, postalCode, neighborhood, street, buildingNumber, apartmentNumber } = addressForm;
    if (
      !fullName.trim() ||
      !phoneNumber.trim() ||
      !addressLine.trim() ||
      !city.trim() ||
      !district.trim() ||
      !postalCode.trim() ||
      !neighborhood.trim() ||
      !street.trim() ||
      !buildingNumber.trim() ||
      !apartmentNumber.trim()
    ) {
      alert("Lütfen teslimat bilgilerini kontrol edin.");
      return false;
    }

    return true;
  }

  async function handleSubscriptionContinue() {
    const entries = Object.entries(selectedSubscriptionProducts);

    if (entries.length === 0) {
      alert("Lütfen en az bir ürün seçin.");
      return;
    }

    if (!firstDeliveryDate) {
      alert("Lütfen ilk teslimat tarihini seçin.");
      return;
    }

    if (subscriptionStep === "products") {
      setSubscriptionStep("address");
      return;
    }

    if (subscriptionStep === "address") {
      if (!validateAddress()) return;
      await handleCreateSubscription();
    }
  }

  async function handleCreateSubscription() {
    if (!businessId) {
      alert("Mağaza bilgisi bulunamadı.");
      return;
    }

    const items = Object.entries(selectedSubscriptionProducts).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));

    if (items.length === 0) {
      alert("Lütfen en az bir ürün seçin.");
      return;
    }

    if (!firstDeliveryDate) {
      alert("Lütfen ilk teslimat tarihini seçin.");
      return;
    }

    if (!validateAddress()) return;

    const request: CreateSubscriptionRequest = {
      businessId,
      deliveryDay,
      firstDeliveryDate,
      fullName: addressForm.fullName,
      phoneNumber: addressForm.phoneNumber,
      addressLine: addressForm.addressLine,
      city: addressForm.city,
      district: addressForm.district,
      postalCode: addressForm.postalCode,
      neighborhood: addressForm.neighborhood,
      street: addressForm.street,
      buildingNumber: addressForm.buildingNumber,
      apartmentNumber: addressForm.apartmentNumber,
      latitude: null,
      longitude: null,
      items,
    };

    try {
      setSubscriptionLoading(true);
      const response = await createSubscription(request);

      const addressAlreadySaved = savedAddresses.some(
        (address) =>
          address.fullName === addressForm.fullName &&
          address.phoneNumber === addressForm.phoneNumber &&
          address.addressLine === addressForm.addressLine,
      );

      if (!addressAlreadySaved) {
        try {
          await createUserAddress({
            title: addressForm.addressTitle || "Ev",
            fullName: addressForm.fullName,
            phoneNumber: addressForm.phoneNumber,
            addressLine: addressForm.addressLine,
            city: addressForm.city,
            district: addressForm.district,
            postalCode: addressForm.postalCode,
            neighborhood: addressForm.neighborhood,
            street: addressForm.street,
            buildingNumber: addressForm.buildingNumber,
            apartmentNumber: addressForm.apartmentNumber,
            latitude: null,
            longitude: null,
            isDefault: savedAddresses.length === 0,
          });
        } catch (addressError) {
          console.error("Save address error:", addressError);
        }
      }

      sessionStorage.setItem("subscriptionId", response.id);
      setSubscriptionSuccess(response);
      setSubscriptionStep("payment");
      navigate("/subscription/checkout");
    } catch (error) {
      console.error("Create subscription error:", error);
      alert("Abonelik oluşturulurken bir hata oluştu.");
    } finally {
      setSubscriptionLoading(false);
    }
  }

  async function handleSaveSubscriptionAddress() {
    const { addressTitle, fullName, phoneNumber, addressLine, city, district, postalCode, neighborhood, street, buildingNumber, apartmentNumber } = addressForm;

    if (!addressTitle.trim() || !fullName.trim() || !phoneNumber.trim() || !addressLine.trim() || !city.trim() || !district.trim()) {
      alert("Lütfen zorunlu adres alanlarını doldurun.");
      return;
    }

    try {
      await createUserAddress({
        title: addressTitle,
        fullName,
        phoneNumber,
        addressLine,
        city,
        district,
        postalCode,
        neighborhood,
        street,
        buildingNumber,
        apartmentNumber,
        latitude: null,
        longitude: null,
        isDefault: savedAddresses.length === 0,
      });

      const addresses = await getUserAddresses();
      setSavedAddresses(addresses);

      const savedAddress =
        addresses.find(
          (address) =>
            address.title === addressTitle &&
            address.fullName === fullName &&
            address.addressLine === addressLine,
        ) ?? addresses[addresses.length - 1];

      if (savedAddress) selectSavedAddress(savedAddress);
      setShowNewAddress(false);
    } catch (error) {
      console.error("Save address error:", error);
      alert("Adres kaydedilemedi. Lütfen tekrar deneyin.");
    }
  }

  // Quick view derived values
  const quickViewVariants = (quickViewProduct?.variants ?? []).filter(
    (variant: ProductVariant) => variant.isActive,
  );
  const quickViewSelectedVariant =
    quickViewVariants.find((variant) => variant.id === quickViewVariantId) ?? quickViewVariants[0];
  const quickViewPrice = quickViewSelectedVariant ? quickViewSelectedVariant.price : quickViewProduct?.price ?? 0;
  const quickViewPromotion = quickViewSelectedVariant
    ? quickViewSelectedVariant.promotion
    : quickViewProduct?.promotion;
  const quickViewStock = quickViewSelectedVariant
    ? quickViewSelectedVariant.stockQuantity
    : quickViewProduct?.stockQuantity ?? 0;
  const quickViewDisplayPrice = quickViewPromotion?.discountedPrice ?? quickViewPrice;
  const quickViewIsOutOfStock = quickViewStock <= 0;

  const subscriptionSteps = [
    { key: "products" as const, label: "Ürünler" },
    { key: "address" as const, label: "Teslimat" },
    { key: "payment" as const, label: "Ödeme" },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-ink-muted">
        <button
          type="button"
          onClick={() => navigate("/customer/businesses")}
          className="transition-colors hover:text-pine-700"
        >
          Mağazalar
        </button>
        <ChevronRight size={14} />
        <span className="font-medium text-ink">{businessName || "Mağaza"}</span>
      </nav>

      {/* Cart error */}
      {cartError && (
        <div className="flex items-start gap-3 rounded-[14px] border border-warn/25 bg-warn-soft px-4 py-3.5 text-sm shadow-soft">
          <AlertCircle size={19} className="mt-0.5 shrink-0 text-warn" />
          <div className="flex-1">
            <p className="font-semibold text-ink">Sepetinizde farklı bir mağaza var</p>
            <p className="mt-1 text-warn">{cartError}</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={async () => {
                try {
                  await clearCart();
                  setCartError("");
                } catch (error) {
                  console.error("Clear cart error:", error);
                }
              }}
            >
              Sepeti Temizle
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setCartError("")}
            aria-label="Mesajı kapat"
            className="text-warn transition-colors hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Store intro */}
      <section className="relative overflow-hidden rounded-[20px] border border-line bg-paper px-6 py-7 shadow-soft sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-pine-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-4 -right-4 h-32 w-32 rounded-full bg-sand-50 blur-2xl"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] border border-pine-100 bg-pine-50 text-pine-700">
              <Store size={26} strokeWidth={1.6} />
            </span>

            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-pine-700">
                  <span className="h-2 w-2 rounded-full bg-pine-500" />
                  Aktif Mağaza
                </span>
                <span className="text-xs font-medium text-ink-faint tabular-nums">
                  {products.length} ürün
                </span>
              </div>

              <h1 className="truncate text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {businessName || "Mağaza"}
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-muted">
                İhtiyacınız olan ürünleri keşfedin, kolayca sepetinize ekleyin ve alışverişin
                keyfini çıkarın.
              </p>
            </div>
          </div>

          {supportsSubscriptions && (
            <Button icon={<Plus size={16} />} onClick={openSubscription} className="shrink-0">
              Yeni Abonelik
            </Button>
          )}
        </div>
      </section>

      {/* Product toolbar */}
      <section className="sticky top-18.5 z-30 rounded-[16px] border border-line bg-paper/95 px-4 py-4 shadow-soft backdrop-blur-xl sm:px-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-pine-700">
              <ShoppingBag size={14} />
              PAZORA
              <span className="text-line-strong">/</span>
              <span className="font-medium text-ink-muted">Mağaza Ürünleri</span>
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-ink">Ürünler</h2>
            <p className="mt-1 text-[13px] text-ink-muted">Mağazadaki ürünleri keşfedin.</p>
          </div>

          <div className="flex w-full gap-3 lg:w-auto">
            <div className="relative min-w-0 flex-1 lg:w-96">
              <ShoppingBag
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                type="search"
                value={productSearch}
                onChange={(event) => { setProductSearch(event.target.value); setCatalogPage(1); }}
                placeholder="Mağazada ürün ara..."
                aria-label="Ürün ara"
                className="h-11 w-full rounded-[12px] border border-line bg-mist/70 pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:bg-paper focus:ring-4 focus:ring-pine-500/10"
              />
            </div>

            <Button
              className="h-11 shrink-0"
              icon={<ShoppingBag size={16} />}
              onClick={() => navigate("/customer/cart")}
            >
              <span className="hidden sm:inline">Sepetim</span>
              {totalItems > 0 && (
                <span className="flex min-w-5 items-center justify-center rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-pine-800 tabular-nums">
                  {totalItems}
                </span>
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-ink-muted">Sırala:</span>
            <select
              value={productSort}
              onChange={(event) => { setProductSort(event.target.value); setCatalogPage(1); }}
              aria-label="Sıralama"
              className="h-9.5 rounded-[10px] border border-line bg-paper px-3 text-xs font-medium text-ink-soft outline-none transition-colors focus:border-pine-500"
            >
              <option value="default">Varsayılan</option>
              <option value="price-low">En Düşük Fiyat</option>
              <option value="price-high">En Yüksek Fiyat</option>
              <option value="name">Ürün Adı</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-muted">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(event) => { setOnlyAvailable(event.target.checked); setCatalogPage(1); }}
              className="h-4 w-4 accent-pine-700"
            />
            Sadece Stoktakiler
          </label>
        </div>
      </section>

      {/* Results */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-ink">
            {productSearch.trim() ? "Arama Sonuçları" : "Tüm Ürünler"}
          </h3>
          <p className="mt-1 text-[13px] text-ink-muted tabular-nums">
            {catalogTotalCount.toLocaleString("tr-TR")} ürün bulundu · {filteredProducts.length} ürün bu sayfada
          </p>
        </div>
      </div>

      {catalogError && <Banner tone="danger">{catalogError}</Banner>}

      {/* Products */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={26} strokeWidth={1.5} />}
          title={products.length === 0 ? "Henüz ürün bulunmuyor" : "Ürün bulunamadı"}
          description={
            products.length === 0
              ? "Bu mağazada şu anda satışa sunulan ürün bulunmuyor."
              : "Farklı bir arama kelimesi deneyerek tekrar arayabilirsiniz."
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 2xl:grid-cols-5">
          {filteredProducts.map((product) => {
            const activeVariants = (product.variants ?? []).filter((variant) => variant.isActive);
            const selectedVariantId = selectedVariantIds[product.id];
            const selectedVariant =
              activeVariants.find(
                (variant) => variant.id === selectedVariantId && variant.stockQuantity > 0,
              ) ??
              activeVariants.find((variant) => variant.stockQuantity > 0) ??
              activeVariants[0];

            const displayPrice = selectedVariant ? selectedVariant.price : product.price;
            const displayPromotion = selectedVariant ? selectedVariant.promotion : product.promotion;
            const isOutOfStock =
              activeVariants.length > 0
                ? !activeVariants.some((variant) => variant.stockQuantity > 0)
                : product.stockQuantity <= 0;
            const percent = displayPromotion
              ? discountPercent(displayPromotion.originalPrice, displayPromotion.discountedPrice)
              : 0;

            const openQuickView = () => {
              setQuickViewProduct(product);
              const availableVariant = activeVariants.find((variant) => variant.stockQuantity > 0);
              setQuickViewVariantId(availableVariant?.id ?? activeVariants[0]?.id ?? "");
              setQuickViewQuantity(1);
            };

            return (
              <article
                key={product.id}
                className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[16px] border border-line bg-paper shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-pine-200 hover:shadow-raised"
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-mist/60">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      onClick={() => navigate(`/customer/businesses/${businessId}/products/${product.id}`)}
                      className={`h-full w-full cursor-pointer object-contain p-5 transition-transform duration-500 group-hover:scale-105 ${
                        isOutOfStock ? "opacity-50 grayscale" : ""
                      }`}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate(`/customer/businesses/${businessId}/products/${product.id}`)}
                      className="flex h-full w-full items-center justify-center text-ink-faint"
                      aria-label={`Ürün detayları: ${product.name}`}
                    >
                      <ShoppingBag size={44} strokeWidth={1.2} />
                    </button>
                  )}

                  <span
                    className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-soft ${
                      isOutOfStock
                        ? "bg-ink text-white"
                        : "border border-pine-100 bg-paper/95 text-pine-700"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isOutOfStock ? "bg-white/50" : "bg-pine-500"
                      }`}
                    />
                    {isOutOfStock ? "Tükendi" : "Stokta"}
                  </span>

                  {displayPromotion && percent > 0 && (
                    <span className="absolute right-3 top-3 rounded-full bg-sand-500 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white">
                      %{percent} İNDİRİM
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={openQuickView}
                    className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-[10px] border border-paper/80 bg-paper/95 text-pine-700 shadow-soft transition-all duration-200 hover:bg-pine-700 hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Hızlı ürün görüntüle"
                    title="Hızlı Görüntüle"
                  >
                    <Eye size={16} />
                  </button>
                </div>

                {/* Info */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3
                    onClick={() => navigate(`/customer/businesses/${businessId}/products/${product.id}`)}
                    className="min-h-11 cursor-pointer text-sm font-bold leading-6 tracking-tight text-ink transition-colors group-hover:text-pine-700"
                  >
                    <span className="line-clamp-2">{product.name}</span>
                  </h3>
                  <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-ink-muted">
                    {product.description}
                  </p>

                  {/* Variants */}
                  <div className="mt-4 min-h-19">
                    {activeVariants.length > 0 ? (
                      <>
                        <label
                          htmlFor={`variant-${product.id}`}
                          className="mb-2 block text-xs font-semibold text-ink-soft"
                        >
                          Paket / Boyut
                        </label>
                        <select
                          id={`variant-${product.id}`}
                          value={selectedVariant?.id ?? ""}
                          onChange={(event) =>
                            setSelectedVariantIds((prev) => ({
                              ...prev,
                              [product.id]: event.target.value,
                            }))
                          }
                          className="h-10.5 w-full cursor-pointer rounded-[10px] border border-line bg-mist/60 px-3 text-sm font-medium text-ink outline-none transition-colors hover:border-pine-300 focus:border-pine-500"
                        >
                          {activeVariants.map((variant) => (
                            <option
                              key={variant.id}
                              value={variant.id}
                              disabled={variant.stockQuantity <= 0}
                            >
                              {variant.name}
                              {variant.stockQuantity <= 0 ? " (Tükendi)" : ""}
                            </option>
                          ))}
                        </select>
                      </>
                    ) : (
                      <div className="flex h-10.5 items-center text-xs text-ink-faint">
                        Standart Ürün
                      </div>
                    )}
                  </div>

                  {/* Price */}
                  <div className="mt-3 min-h-25 border-t border-line pt-3">
                    {displayPromotion ? (
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-ink-faint line-through tabular-nums">
                            {formatMoney(displayPromotion.originalPrice)}
                          </span>
                          <Badge tone="warn">İNDİRİM</Badge>
                        </div>
                        <p className="mt-1 text-2xl font-extrabold tracking-tight text-pine-700 tabular-nums">
                          {formatMoney(displayPromotion.discountedPrice)}
                        </p>
                        <p className="mt-1 line-clamp-1 text-[10px] font-medium text-warn">
                          {displayPromotion.promotionName}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-[10px] font-medium text-ink-faint">Satış Fiyatı</p>
                        <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink tabular-nums">
                          {formatMoney(displayPrice)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Add to cart */}
                  <div className="mt-auto pt-4">
                    <Button
                      block
                      disabled={isOutOfStock}
                      icon={<ShoppingBag size={16} />}
                      onClick={() => void handleAddToCart(product, selectedVariant?.id ?? null)}
                    >
                      {isOutOfStock ? "Stokta Yok" : "Sepete Ekle"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {catalogTotalCount > catalogPageSize && (
        <nav aria-label="Ürün sayfaları" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper px-4 py-3">
          <p className="text-xs text-ink-muted">
            {((catalogPage - 1) * catalogPageSize + 1).toLocaleString("tr-TR")}–
            {Math.min(catalogPage * catalogPageSize, catalogTotalCount).toLocaleString("tr-TR")}
            {" "} / {catalogTotalCount.toLocaleString("tr-TR")} ürün
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={catalogPage <= 1 || loading}
              onClick={() => { setCatalogPage(page => Math.max(1, page - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            >
              Önceki
            </Button>
            <span className="min-w-20 text-center text-xs font-semibold tabular-nums text-ink">
              {catalogPage} / {Math.ceil(catalogTotalCount / catalogPageSize)}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={catalogPage >= Math.ceil(catalogTotalCount / catalogPageSize) || loading}
              onClick={() => { setCatalogPage(page => page + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            >
              Sonraki
            </Button>
          </div>
        </nav>
      )}

      {/* Subscription modal */}
      {isSubscriptionOpen && (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]">
          <div className="flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-[20px] bg-paper shadow-pop">
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-pine-600">
                  <Store size={18} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-bold tracking-tight text-ink">Yeni Abonelik</h2>
                  <div className="mt-0.5 flex items-center gap-2">
                    <p className="truncate text-xs text-ink-muted">
                      Düzenli teslimat planınızı oluşturun.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowSubscriptionInfo((current) => !current)}
                      className="hidden shrink-0 text-xs font-medium text-pine-700 hover:underline sm:block"
                    >
                      Nasıl çalışır?
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={closeSubscription}
                disabled={subscriptionLoading}
                aria-label="Kapat"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-mist hover:text-ink disabled:opacity-40"
              >
                <X size={18} />
              </button>
            </div>

            {/* Stepper */}
            <div className="shrink-0 border-b border-line bg-mist/60 px-4 py-3">
              <div className="mx-auto flex max-w-lg items-center justify-center">
                {subscriptionSteps.map((step, index) => (
                  <div key={step.key} className="flex items-center">
                    {index > 0 && <div className="mx-3 h-px w-8 bg-line-strong sm:mx-4" />}
                    <div
                      className={`flex items-center gap-2 text-xs font-semibold ${
                        subscriptionStep === step.key ? "text-pine-700" : "text-ink-faint"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full ${
                          subscriptionStep === step.key
                            ? "bg-pine-700 text-white"
                            : "bg-mist-deep text-ink-muted"
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="hidden sm:inline">{step.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Info banner */}
            {showSubscriptionInfo && (
              <Banner tone="pine" className="m-5 mb-0 sm:mx-6 sm:mt-4">
                Aboneliğinizde seçtiğiniz ürünler belirlediğiniz teslimat gününde düzenli olarak
                hazırlanır. Ürün ve teslimat bilgilerini kontrol ettikten sonra güvenli ödeme
                sayfasına geçersiniz.
              </Banner>
            )}

            {/* Body */}
            <div className="scroll-slim min-h-0 overflow-y-auto px-5 py-5 sm:px-6">
              {/* PRODUCTS STEP */}
              {subscriptionStep === "products" && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-sm font-bold text-ink">Ürünlerinizi seçin</h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      Her hafta teslim edilmesini istediğiniz ürünleri ve miktarlarını belirleyin.
                    </p>
                  </div>

                  {availableProducts.length === 0 ? (
                    <div className="rounded-[14px] border border-line bg-mist/60 px-5 py-10 text-center">
                      <ShoppingBag size={26} className="mx-auto text-ink-faint" />
                      <p className="mt-3 text-sm font-medium text-ink-soft">
                        Abonelik için uygun ürün bulunmuyor.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {availableProducts.map((product) => {
                        const quantity = getSubscriptionQuantity(product.id);
                        return (
                          <div
                            key={product.id}
                            className={`flex items-center gap-3 rounded-[12px] border p-3 transition-colors ${
                              quantity > 0
                                ? "border-pine-200 bg-pine-50/50"
                                : "border-line bg-paper"
                            }`}
                          >
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[10px] bg-mist-deep">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="flex h-full items-center justify-center">
                                  <ShoppingBag size={18} className="text-ink-faint" />
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
                              <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                                {formatMoney(product.price)}
                              </p>
                              <p className="mt-0.5 text-[11px] text-ink-faint tabular-nums">
                                Stok: {product.stockQuantity}
                              </p>
                            </div>

                            <QuantityStepper
                              size="sm"
                              value={quantity}
                              min={0}
                              max={product.stockQuantity}
                              onChange={(next) => updateSubscriptionProduct(product, next)}
                              ariaLabel={`${product.name} abonelik adedi`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="border-t border-line pt-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="sub-delivery-day" className="mb-1.5 block text-xs font-semibold text-ink-soft">
                          Teslimat günü
                        </label>
                        <select
                          id="sub-delivery-day"
                          value={deliveryDay}
                          onChange={(event) => setDeliveryDay(Number(event.target.value))}
                          className="h-10.5 w-full rounded-[10px] border border-line bg-paper px-3 text-sm text-ink outline-none transition-colors focus:border-pine-500"
                        >
                          {DELIVERY_DAYS.map((day, index) => (
                            <option key={day} value={index}>
                              {day}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="sub-first-delivery" className="mb-1.5 block text-xs font-semibold text-ink-soft">
                          İlk teslimat tarihi
                        </label>
                        <input
                          id="sub-first-delivery"
                          type="date"
                          value={firstDeliveryDate}
                          onChange={(event) => setFirstDeliveryDate(event.target.value)}
                          className="h-10.5 w-full rounded-[10px] border border-line bg-paper px-3 text-sm text-ink outline-none transition-colors focus:border-pine-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ADDRESS STEP */}
              {subscriptionStep === "address" && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-sm font-bold text-ink">Teslimat adresi</h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      Aboneliğinizin teslim edileceği adresi seçin.
                    </p>
                  </div>

                  {addressesLoading ? (
                    <LoadingState label="Adresler yükleniyor..." />
                  ) : savedAddresses.length > 0 ? (
                    <div className="space-y-2">
                      {savedAddresses.map((address) => {
                        const selected = selectedAddressId === address.id;
                        return (
                          <button
                            key={address.id}
                            type="button"
                            onClick={() => selectSavedAddress(address)}
                            aria-pressed={selected}
                            className={`w-full rounded-[14px] border p-4 text-left transition-colors ${
                              selected
                                ? "border-pine-500 bg-pine-50"
                                : "border-line bg-paper hover:border-line-strong"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                                  selected ? "bg-pine-100 text-pine-600" : "bg-mist text-ink-muted"
                                }`}
                              >
                                <MapPin size={16} />
                              </span>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-3">
                                  <p className="text-sm font-semibold text-ink">
                                    {address.title || "Adres"}
                                  </p>
                                  {address.isDefault && <Badge tone="pine">Varsayılan</Badge>}
                                </div>
                                <p className="mt-1 text-xs text-ink-muted">
                                  {address.fullName} • {address.phoneNumber}
                                </p>
                                <p className="mt-1 text-xs leading-5 text-ink-muted">
                                  {address.addressLine}, {address.neighborhood}, {address.street},{" "}
                                  {address.buildingNumber}/{address.apartmentNumber},{" "}
                                  {address.district}, {address.city}
                                </p>
                              </div>

                              {selected && <Check size={17} className="shrink-0 text-pine-600" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-[14px] border border-line bg-mist/60 px-5 py-8 text-center">
                      <MapPin size={26} className="mx-auto text-ink-faint" />
                      <p className="mt-3 text-sm font-semibold text-ink">Kayıtlı adres bulunamadı</p>
                      <p className="mt-1 text-xs text-ink-muted">
                        Önce hesabınıza bir teslimat adresi eklemeniz gerekiyor.
                      </p>
                    </div>
                  )}

                  {!showNewAddress && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAddressId(null);
                        setShowNewAddress(true);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-dashed border-pine-300 bg-pine-50 px-4 py-3 text-sm font-semibold text-pine-700 transition-colors hover:bg-pine-100"
                    >
                      <Plus size={16} />
                      Yeni Adres Ekle
                    </button>
                  )}

                  {showNewAddress && (
                    <div className="rounded-[14px] border border-line bg-paper p-5">
                      <div className="mb-5 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-ink">Yeni Adres</h3>
                        <button
                          type="button"
                          onClick={() => setShowNewAddress(false)}
                          className="text-xs font-medium text-ink-muted hover:text-ink"
                        >
                          Vazgeç
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {(
                          [
                            ["addressTitle", "Adres Başlığı", "Ev"],
                            ["fullName", "Ad Soyad", ""],
                            ["phoneNumber", "Telefon", "05XX XXX XX XX"],
                            ["city", "Şehir", "İstanbul"],
                            ["district", "İlçe", "Kadıköy"],
                            ["postalCode", "Posta Kodu", "34000"],
                            ["neighborhood", "Mahalle", ""],
                            ["street", "Sokak / Cadde", ""],
                            ["buildingNumber", "Bina No", ""],
                            ["apartmentNumber", "Daire No", ""],
                          ] as Array<[keyof SubscriptionAddressForm, string, string]>
                        ).map(([key, label, placeholder]) => (
                          <Input
                            key={key}
                            label={label}
                            value={addressForm[key]}
                            onChange={(event) => setFormField(key, event.target.value)}
                            placeholder={placeholder}
                          />
                        ))}

                        <div className="sm:col-span-2">
                          <label htmlFor="sub-address-line" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
                            Açık Adres
                          </label>
                          <textarea
                            id="sub-address-line"
                            value={addressForm.addressLine}
                            onChange={(event) => setFormField("addressLine", event.target.value)}
                            rows={3}
                            placeholder="Cadde, bina ve diğer adres detayları..."
                            className="min-h-24 w-full rounded-[10px] border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
                          />
                        </div>
                      </div>

                      <div className="mt-5 flex justify-end gap-3 border-t border-line pt-4">
                        <Button variant="secondary" onClick={() => setShowNewAddress(false)}>
                          Vazgeç
                        </Button>
                        <Button onClick={() => void handleSaveSubscriptionAddress()}>
                          Adresi Kaydet
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Selected address summary */}
                  {selectedAddressId && !showNewAddress && (
                    <div className="rounded-[14px] border border-pine-200 bg-pine-50 p-4">
                      <div className="flex items-start gap-3">
                        <MapPin size={17} className="mt-0.5 shrink-0 text-pine-600" />
                        <div>
                          <p className="text-xs font-semibold text-pine-800">Teslimat adresiniz</p>
                          <p className="mt-1 text-sm font-medium text-ink">
                            {addressForm.fullName}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-ink-soft">
                            {addressForm.addressLine}, {addressForm.neighborhood},{" "}
                            {addressForm.street}, {addressForm.buildingNumber}/
                            {addressForm.apartmentNumber}, {addressForm.district},{" "}
                            {addressForm.city} {addressForm.postalCode}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Delivery summary */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[12px] border border-line bg-paper p-4">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">
                        Teslimat günü
                      </p>
                      <p className="mt-1 text-sm font-semibold text-ink">
                        {DELIVERY_DAYS[deliveryDay] ?? "Bilinmiyor"}
                      </p>
                    </div>
                    <div className="rounded-[12px] border border-line bg-paper p-4">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">
                        İlk teslimat
                      </p>
                      <p className="mt-1 text-sm font-semibold text-ink">
                        {firstDeliveryDate || "Seçilmedi"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* PAYMENT STEP */}
              {subscriptionStep === "payment" && (
                <div className="py-8 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pine-50 text-pine-600">
                    <CreditCard size={26} />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-ink">Aboneliğiniz hazır</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-muted">
                    Aboneliğiniz oluşturuldu. Ödeme işlemini tamamlamak için güvenli ödeme sayfasına
                    yönlendirileceksiniz.
                  </p>

                  {subscriptionSuccess && (
                    <div className="mx-auto mt-5 max-w-md rounded-[12px] border border-line bg-mist/60 p-4 text-left">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-ink-muted">Abonelik</span>
                        <span className="text-xs font-semibold text-ink tabular-nums">
                          #{subscriptionSuccess.id.slice(0, 8)}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-ink-muted">Teslimat günü</span>
                        <span className="text-xs font-semibold text-ink">
                          {DELIVERY_DAYS[subscriptionSuccess.deliveryDay]}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {subscriptionStep !== "payment" ? (
              <div className="shrink-0 border-t border-line bg-paper px-5 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {selectedSubscriptionCount > 0 ? (
                      <>
                        <p className="text-xs text-ink-muted tabular-nums">
                          {selectedSubscriptionCount} ürün
                        </p>
                        <p className="text-sm font-bold text-ink tabular-nums">
                          {formatMoney(selectedSubscriptionTotal)}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-ink-faint">Henüz ürün seçilmedi</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {subscriptionStep === "address" && (
                      <Button
                        variant="secondary"
                        disabled={subscriptionLoading}
                        onClick={() => setSubscriptionStep("products")}
                      >
                        Geri
                      </Button>
                    )}

                    <Button
                      iconRight={<ChevronRight size={15} />}
                      loading={subscriptionLoading}
                      onClick={() => void handleSubscriptionContinue()}
                    >
                      {subscriptionStep === "products"
                        ? "Teslimat bilgilerine geç"
                        : "Aboneliği oluştur"}
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="shrink-0 border-t border-line bg-paper px-5 py-4 sm:px-6">
                <Button
                  block
                  size="lg"
                  iconRight={<ChevronRight size={16} />}
                  onClick={() => navigate("/subscription/checkout")}
                >
                  Ödeme sayfasına geç
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* How subscriptions work */}
      {showSubscriptionInfo && !isSubscriptionOpen && (
        <Modal
          open={showSubscriptionInfo}
          onClose={() => setShowSubscriptionInfo(false)}
          title="Haftalık Abonelik"
          description="Abonelik sistemi nasıl çalışır?"
          footer={
            <Button block onClick={() => setShowSubscriptionInfo(false)}>
              Anladım
            </Button>
          }
        >
          <div className="rounded-[12px] bg-pine-50 p-4">
            <p className="text-sm font-semibold text-pine-900">Haftalık teslimat, aylık ödeme</p>
            <p className="mt-1 text-xs leading-5 text-pine-800/80">
              Seçtiğiniz ürünler, belirlediğiniz teslimat gününde her hafta düzenli olarak
              adresinize teslim edilir. Abonelik ücretiniz ise aylık olarak tahsil edilir.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {[
              "Ürünlerinizi seçin",
              "Haftalık teslimat gününüzü belirleyin",
              "Teslimat adresinizi seçin",
              "Aylık ödemenizi tamamlayın",
            ].map((step, index) => (
              <div key={step} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mist text-xs font-bold text-ink-muted">
                  {index + 1}
                </span>
                <p className="text-sm text-ink-soft">{step}</p>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* Quick view modal */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-90 flex items-center justify-center bg-ink/55 p-0 backdrop-blur-[2px] sm:p-5 lg:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setQuickViewProduct(null);
          }}
        >
          <div className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden bg-paper shadow-pop sm:h-auto sm:max-h-[75svh] sm:flex-row">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Pencereyi kapat"
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-[10px] border border-line bg-paper text-lg text-ink-muted shadow-soft transition-colors hover:border-pine-600 hover:bg-pine-700 hover:text-white"
            >
              ×
            </button>

            {/* Image */}
            <div className="relative flex min-h-64 items-center justify-center bg-mist/60 sm:min-h-130 sm:w-1/2 lg:w-[55%]">
              <div className="absolute left-5 top-5 z-10">
                {quickViewIsOutOfStock ? (
                  <span className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white">
                    TÜKENDİ
                  </span>
                ) : (
                  <span className="rounded-full border border-pine-100 bg-paper px-4 py-2 text-xs font-bold text-pine-700">
                    STOKTA
                  </span>
                )}
              </div>

              {quickViewPromotion && (
                <span className="absolute left-5 top-16 z-10 rounded-full bg-sand-500 px-4 py-2 text-xs font-bold text-white">
                  İNDİRİM
                </span>
              )}

              <img
                src={quickViewProduct.imageUrl || "/placeholder.png"}
                alt={quickViewProduct.name}
                className={`h-full max-h-100 w-full object-contain p-8 sm:p-12 ${
                  quickViewIsOutOfStock ? "opacity-50 grayscale" : ""
                }`}
              />

              <div className="absolute bottom-5 left-5 text-[10px] font-semibold tracking-[0.2em] text-ink-faint">
                PAZORA
              </div>
            </div>

            {/* Info */}
            <div className="scroll-slim flex min-h-0 flex-1 flex-col overflow-y-auto">
              <div className="border-b border-line px-6 py-5 pr-16 sm:px-8">
                <p className="text-[10px] font-bold tracking-[0.2em] text-pine-600">
                  PAZORA PRODUCT DETAILS
                </p>
                <h2 className="mt-2 text-xl font-extrabold leading-8 tracking-tight text-ink sm:text-2xl">
                  {quickViewProduct.name}
                </h2>
              </div>

              <div className="flex-1 px-6 py-6 sm:px-8">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-faint">
                    Ürün Açıklaması
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-soft">
                    {quickViewProduct.description?.trim() ||
                      "Bu ürün için henüz açıklama eklenmemiştir."}
                  </p>
                </section>

                {quickViewVariants.length > 0 && (
                  <section className="mt-7 border-t border-line pt-6">
                    <label
                      htmlFor="quick-view-variant"
                      className="mb-3 block text-sm font-bold text-ink"
                    >
                      Paket / Boyut Seçimi
                    </label>
                    <select
                      id="quick-view-variant"
                      value={quickViewSelectedVariant?.id ?? ""}
                      onChange={(event) => {
                        setQuickViewVariantId(event.target.value);
                        setQuickViewQuantity(1);
                      }}
                      className="h-11 w-full rounded-[10px] border border-line bg-paper px-4 text-sm font-medium text-ink outline-none transition-colors focus:border-pine-500"
                    >
                      {quickViewVariants.map((variant) => (
                        <option
                          key={variant.id}
                          value={variant.id}
                          disabled={variant.stockQuantity <= 0}
                        >
                          {variant.name} — {variant.price.toLocaleString("tr-TR")} ₺
                          {" | "}
                          {variant.stockQuantity > 0
                            ? `Stok: ${variant.stockQuantity}`
                            : "Tükendi"}
                        </option>
                      ))}
                    </select>
                  </section>
                )}

                <section className="mt-7 border-t border-line pt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
                    Satış Fiyatı
                  </p>

                  {quickViewPromotion && (
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <span className="text-sm text-ink-faint line-through tabular-nums">
                        {quickViewPromotion.originalPrice.toLocaleString("tr-TR")} ₺
                      </span>
                      <Badge tone="warn">İNDİRİMLİ FİYAT</Badge>
                    </div>
                  )}

                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-pine-700 tabular-nums">
                    {quickViewDisplayPrice.toLocaleString("tr-TR")} ₺
                  </p>

                  {quickViewPromotion && (
                    <p className="mt-2 text-xs font-semibold text-warn">
                      {quickViewPromotion.promotionName}
                    </p>
                  )}
                </section>

                <section className="mt-7 border-t border-line pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-ink-soft">Stok Durumu</span>
                    <span
                      className={`text-sm font-bold ${
                        quickViewStock > 0 ? "text-ok" : "text-danger"
                      }`}
                    >
                      {quickViewStock > 0 ? `${quickViewStock} adet stokta` : "Stokta Yok"}
                    </span>
                  </div>

                  {quickViewStock > 0 && (
                    <div className="mt-5">
                      <p className="mb-3 text-sm font-bold text-ink-soft">Adet</p>
                      <QuantityStepper
                        value={quickViewQuantity}
                        max={quickViewStock}
                        onChange={setQuickViewQuantity}
                      />
                    </div>
                  )}
                </section>
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 border-t border-line bg-paper px-6 py-5 sm:px-8">
                <Button
                  block
                  size="lg"
                  disabled={
                    quickViewIsOutOfStock ||
                    quickViewQuantity < 1 ||
                    quickViewQuantity > quickViewStock
                  }
                  onClick={async () => {
                    const success = await handleAddToCart(
                      quickViewProduct,
                      quickViewSelectedVariant?.id ?? null,
                      quickViewQuantity,
                    );
                    if (success) {
                      setQuickViewProduct(null);
                      setQuickViewQuantity(1);
                    }
                  }}
                >
                  Sepete Ekle
                </Button>
                <p className="mt-3 text-center text-[10px] font-medium tracking-wide text-ink-faint">
                  PAZORA — GÜNLÜK İHTİYAÇLARINIZ TEK YERDE
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <FloatingAiAssistant mode={aiAssistantMode} contextName={businessName} />
    </div>
  );
}
