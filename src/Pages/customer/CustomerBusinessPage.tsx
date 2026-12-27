import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Minus,
  Plus,
  ShoppingBag,
  Store,
  X,
  MapPin,
  ChevronRight,
  Check,
  CreditCard,
  AlertCircle,
  Eye,
  Heart
} from "lucide-react";
import FloatingAiAssistant from "../../components/ai/FloatingAiAssistant";
import { getCart, addToCart as addProductToCart } from "../../api/cart.api";
import {
  getProducts,
  getCustomerProductDetails,
  type Product,
  type ProductDetails,
} from "../../api/products.api";

import {
  getBusinessById,
} from "../../api/businesses.api";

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
import {
  getCustomerWishlist,
  addCustomerWishlistItem,
  removeCustomerWishlistItem,
} from "../../api/wishlist.api";

export default function CustomerBusinessPage() {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedProductId = searchParams.get("productId");
const { addToCart, totalItems, items, clearCart  } = useCart();
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [cartError, setCartError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [wishlistProductIds, setWishlistProductIds] = useState<string[]>([]);
  const [wishlistBusyProductId, setWishlistBusyProductId] = useState<string | null>(null);
  const [productSort, setProductSort] = useState("default");
  const [productPage, setProductPage] = useState(1);
  const [productTotalCount, setProductTotalCount] = useState(0);
  const productPageSize = 12;
const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState("");
  const [businessTypeName, setBusinessTypeName] = useState("");

  const [supportsSubscriptions, setSupportsSubscriptions] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [savedAddresses, setSavedAddresses] = useState<
    UserAddress[]
  >([]);
  const [addressesLoading, setAddressesLoading] =
    useState(false);

  // Subscription
  const [isSubscriptionOpen, setIsSubscriptionOpen] =
    useState(false);
    const aiAssistantMode =
  [
    "Grocery",
    "Supermarket",
    "Bakery",
    "Restaurant",
    "Butcher",
    "FishMarket",
    "FruitAndVegetable",
    "Cafe",
    "SweetsAndDesserts",
  ].includes(businessTypeName)
    ? "nutrition"
    : "shopping";
console.log("AI ASSISTANT MODE:", {
  businessTypeName,
  aiAssistantMode,
});
console.log("CURRENT BUSINESS TYPE:", businessTypeName);
  const [subscriptionStep, setSubscriptionStep] = useState<
    "products" | "address" | "payment"
  >("products");

  const [subscriptionSuccess, setSubscriptionSuccess] =
    useState<CreateSubscriptionResponse | null>(null);

  const [
    selectedSubscriptionProducts,
    setSelectedSubscriptionProducts,
  ] = useState<Record<string, number>>({});

  const [deliveryDay, setDeliveryDay] = useState(1);

  const [firstDeliveryDate, setFirstDeliveryDate] =
    useState("");

  const [subscriptionLoading, setSubscriptionLoading] =
    useState(false);

  const [showSubscriptionInfo, setShowSubscriptionInfo] =
    useState(false);
const [quickViewVariantId, setQuickViewVariantId] = useState("");
const [quickViewQuantity, setQuickViewQuantity] = useState(1);
const [selectedVariantIds, setSelectedVariantIds] = useState<
  Record<string, string>
>({});

  // Customer / address
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [street, setStreet] = useState("");
  const [buildingNumber, setBuildingNumber] =
    useState("");
  const [apartmentNumber, setApartmentNumber] =
    useState("");

  const [addressTitle, setAddressTitle] = useState("");
 const [selectedAddressId, setSelectedAddressId] =
  useState<string | null>(null);

const [latitude, setLatitude] = useState<number | null>(null);
const [longitude, setLongitude] = useState<number | null>(null);

const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
const [quickViewDetails, setQuickViewDetails] = useState<ProductDetails | null>(null);
const [quickViewDetailsLoading, setQuickViewDetailsLoading] = useState(false);

useEffect(() => {
  if (!quickViewProduct) {
    setQuickViewDetails(null);
    setQuickViewDetailsLoading(false);
    return;
  }

  let cancelled = false;
  setQuickViewDetails(null);
  setQuickViewDetailsLoading(true);

  getCustomerProductDetails(quickViewProduct.id)
    .then((details) => {
      if (!cancelled) setQuickViewDetails(details);
    })
    .catch((error) => {
      console.error("Load customer product details error:", error);
    })
    .finally(() => {
      if (!cancelled) setQuickViewDetailsLoading(false);
    });

  return () => {
    cancelled = true;
  };
}, [quickViewProduct?.id]);
useEffect(() => {
  if (savedAddresses.length === 0) return;

  const savedAddressId = localStorage.getItem(
    "pazora_selected_address_id"
  );

  const address =
    savedAddresses.find(
      (item) => item.id === savedAddressId
    ) ??
    savedAddresses.find((item) => item.isDefault) ??
    savedAddresses[0];

  if (!address) return;

  setSelectedAddressId(address.id);
  setAddressTitle(address.title);
  setFullName(address.fullName);
  setPhoneNumber(address.phoneNumber);
  setAddressLine(address.addressLine);
  setCity(address.city);
  setDistrict(address.district);
  setPostalCode(address.postalCode);
  setNeighborhood(address.neighborhood);
  setStreet(address.street);
  setBuildingNumber(address.buildingNumber);
  setApartmentNumber(address.apartmentNumber);
  setLatitude(address.latitude);
  setLongitude(address.longitude);
}, [savedAddresses]);

  const deliveryDays = [
    "Pazar",
    "Pazartesi",
    "Salı",
    "Çarşamba",
    "Perşembe",
    "Cuma",
    "Cumartesi",
  ];

  function formatPrice(price: number) {
    return price.toLocaleString("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function formatProductPrice(price: number, currency?: number | string) {
    const currencyCodes = ["TRY", "USD", "EUR", "GBP", "SAR", "AED", "JOD", "EGP"];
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

  function getSubscriptionQuantity(productId: string) {
    return selectedSubscriptionProducts[productId] ?? 0;
  }

  function updateSubscriptionProduct(
    product: Product,
    quantity: number
  ) {
    if (quantity <= 0) {
      setSelectedSubscriptionProducts((current) => {
        const next = { ...current };
        delete next[product.id];
        return next;
      });

      return;
    }

    const safeQuantity = Math.min(
      quantity,
      product.stockQuantity
    );

    setSelectedSubscriptionProducts((current) => ({
      ...current,
      [product.id]: safeQuantity,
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

  function selectSavedAddress(address: UserAddress) {
    setSelectedAddressId(address.id);

    setFullName(address.fullName ?? "");
    setPhoneNumber(address.phoneNumber ?? "");
    setAddressLine(address.addressLine ?? "");
    setCity(address.city ?? "");
    setDistrict(address.district ?? "");
    setPostalCode(address.postalCode ?? "");
    setNeighborhood(address.neighborhood ?? "");
    setStreet(address.street ?? "");
    setBuildingNumber(address.buildingNumber ?? "");
    setApartmentNumber(address.apartmentNumber ?? "");

    setLatitude(address.latitude ?? null);
    setLongitude(address.longitude ?? null);
  }

  function clearSelectedAddress() {
    setSelectedAddressId("");

    setFullName("");
    setPhoneNumber("");
    setAddressLine("");
    setCity("");
    setDistrict("");
    setPostalCode("");
    setNeighborhood("");
    setStreet("");
    setBuildingNumber("");
    setApartmentNumber("");

    setLatitude(null);
    setLongitude(null);
  }

 function validateAddress() {
  // Kayıtlı adres seçilmediyse ve yeni adres formu açık değilse
  if (!selectedAddressId && !showNewAddress) {
    alert("Lütfen bir teslimat adresi seçin.");
    return false;
  }

  // Yeni adres veya seçilen adres bilgilerini kontrol et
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
    const items = Object.entries(
      selectedSubscriptionProducts
    ).map(([productId, quantity]) => ({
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

    if (subscriptionStep === "products") {
      setSubscriptionStep("address");
      return;
    }

    if (subscriptionStep === "address") {
      if (!validateAddress()) {
        return;
      }

      await handleCreateSubscription();
    }
  }

  async function handleCreateSubscription() {
    if (!businessId) {
      alert("Mağaza bilgisi bulunamadı.");
      return;
    }

    const items = Object.entries(
      selectedSubscriptionProducts
    ).map(([productId, quantity]) => ({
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

    if (!validateAddress()) {
      return;
    }

    const request: CreateSubscriptionRequest = {
      businessId,
      deliveryDay,
      firstDeliveryDate,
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
      latitude,
      longitude,
      items,
    };

    try {
      setSubscriptionLoading(true);

      const response =
        await createSubscription(request);

      const addressAlreadySaved =
        savedAddresses.some(
          (address) =>
            address.fullName === fullName &&
            address.phoneNumber === phoneNumber &&
            address.addressLine === addressLine &&
            address.city === city &&
            address.district === district &&
            address.buildingNumber ===
              buildingNumber &&
            address.apartmentNumber ===
              apartmentNumber
        );

      if (!addressAlreadySaved) {
        try {
  const newAddress = {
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
    latitude,
    longitude,
    isDefault: savedAddresses.length === 0,
  };

  await createUserAddress(newAddress);

  setSavedAddresses((current) => [
    ...current,
    {
      ...newAddress,
      id: crypto.randomUUID(),
    },
  ]);
} catch (addressError) {
  console.error("Save address error:", addressError);
}
      }

      sessionStorage.setItem(
        "subscriptionId",
        response.id
      );

      setSubscriptionSuccess(response);
      setSubscriptionStep("payment");

      navigate("/subscription/checkout");
    } catch (error) {
      console.error(
        "Create subscription error:",
        error
      );

      alert(
        "Abonelik oluşturulurken bir hata oluştu."
      );
    } finally {
      setSubscriptionLoading(false);
    }
  }

  function handleBackStep() {
    if (subscriptionStep === "address") {
      setSubscriptionStep("products");
      return;
    }

    if (subscriptionStep === "payment") {
      setSubscriptionStep("address");
    }
  }

  useEffect(() => {
    let cancelled = false;
    getCustomerWishlist()
      .then((saved) => {
        if (!cancelled) setWishlistProductIds(saved.map((item) => item.productId));
      })
      .catch((error) => console.error("Load customer wishlist error:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  async function toggleWishlist(productId: string) {
    setWishlistBusyProductId(productId);
    try {
      if (wishlistProductIds.includes(productId)) {
        await removeCustomerWishlistItem(productId);
        setWishlistProductIds((current) => current.filter((id) => id !== productId));
      } else {
        await addCustomerWishlistItem(productId);
        setWishlistProductIds((current) => current.includes(productId) ? current : [...current, productId]);
      }
    } catch (error) {
      console.error("Update customer wishlist error:", error);
      setCartError("Favori listeniz güncellenemedi. Lütfen tekrar deneyin.");
    } finally {
      setWishlistBusyProductId(null);
    }
  }

  useEffect(() => {
    async function loadBusiness() {
      if (!businessId) return;

      try {
       const business = await getBusinessById(businessId);

console.log("BUSINESS API RESPONSE:", business);

setBusinessName(business.name);
setBusinessTypeName(business.typeName);
setSupportsSubscriptions(business.supportsSubscriptions);
      } catch (error) {
        console.error(
          "Load business error:",
          error
        );
      }
    }

    async function loadAddresses() {
      try {
        setAddressesLoading(true);

        const addresses =
          await getUserAddresses();

        setSavedAddresses(addresses);

        const defaultAddress =
          addresses.find(
            (address) => address.isDefault
          );

        if (defaultAddress) {
          selectSavedAddress(defaultAddress);
        }
      } catch (error) {
        console.error(
          "Load addresses error:",
          error
        );
      } finally {
        setAddressesLoading(false);
      }
    }

    loadBusiness();
    loadAddresses();
  }, [businessId]);

  useEffect(() => {
    if (!requestedProductId || loading || products.length === 0) return;

    const requestedProduct = products.find((product) => product.id === requestedProductId);
    if (!requestedProduct) return;

    setQuickViewProduct(requestedProduct);
    const activeVariants = (requestedProduct.variants ?? []).filter((variant) => variant.isActive);
    const firstAvailableVariant = activeVariants.find((variant) => variant.stockQuantity > 0);
    setQuickViewVariantId(firstAvailableVariant?.id ?? activeVariants[0]?.id ?? "");
    setQuickViewQuantity(1);

    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.delete("productId");
    setSearchParams(nextSearchParams, { replace: true });
  }, [requestedProductId, loading, products, searchParams, setSearchParams]);

  useEffect(() => {
    if (!businessId) return;

    let cancelled = false;
    setLoading(true);

    const sortBy =
      productSort === "name"
        ? "name"
        : productSort === "price-low" || productSort === "price-high"
          ? "price"
          : undefined;

    const sortDescending = productSort === "price-high";

    getProducts(
      businessId,
      productPage,
      productPageSize,
      productSearch,
      sortBy,
      sortDescending,
      true
    )
      .then((response) => {
        if (cancelled) return;
        setProducts(response.items);
        setProductTotalCount(response.totalCount);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Load products error:", error);
        setProducts([]);
        setProductTotalCount(0);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [businessId, productPage, productPageSize, productSearch, productSort]);


const filteredProducts = products
  .filter((product) => {
    const searchTerm = productSearch.trim().toLocaleLowerCase("tr");

    const matchesSearch =
      searchTerm === "" ||
      product.name.toLocaleLowerCase("tr").includes(searchTerm);

    const activeVariants = (product.variants ?? []).filter(
      (variant) => variant.isActive
    );

    const selectedVariantId = selectedVariantIds[product.id];

    const selectedVariant = activeVariants.find(
      (variant) => variant.id === selectedVariantId
    );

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
    const activeVariants = (product.variants ?? []).filter(
      (variant) => variant.isActive
    );

    const selectedVariant = activeVariants.find(
      (variant) =>
        variant.id === selectedVariantIds[product.id]
    ) ?? activeVariants[0];

    const price = selectedVariant?.price ?? product.price;

    const promotion = selectedVariant
      ? selectedVariant.promotion
      : product.promotion;

    return promotion?.discountedPrice ?? price;
  };

  const priceA = getEffectivePrice(a);
  const priceB = getEffectivePrice(b);

    switch (productSort) {
      case "price-low":
        return priceA - priceB;

      case "price-high":
        return priceB - priceA;

      case "name":
        return a.name.localeCompare(b.name, "tr");

      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="flex min-h-75 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-green-600" />

          <p className="mt-3 text-sm text-gray-500">
            Ürünler yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  const availableProducts = products.filter(
    (product) => product.stockQuantity > 0
  );

  const selectedSubscriptionCount =
    Object.values(
      selectedSubscriptionProducts
    ).reduce(
      (total, quantity) => total + quantity,
      0
    );

  const selectedSubscriptionTotal =
    Object.entries(
      selectedSubscriptionProducts
    ).reduce((total, [productId, quantity]) => {
      const product = products.find(
        (item) => item.id === productId
      );

      if (!product) return total;

      return (
        total +
        product.price * quantity
      );
    }, 0);

async function handleAddToCart(
  product: Product,
  variantId?: string | null,
  quantity: number = 1
) {
  try {
    const hasOtherBusiness = items.some(
      (item) => item.businessId !== product.businessId
    );

    setCartError("");

    if (hasOtherBusiness) {
      setCartError(
        "Sepetinizde başka bir mağazaya ait ürünler var. Farklı bir mağazadan ürün eklemek için önce sepetinizi temizleyin."
      );
      return false;
    }

    const selectedVariant = (product.variants ?? []).find(
      (variant) => variant.id === variantId && variant.isActive
    );

    const availableStock =
      selectedVariant?.stockQuantity ?? product.stockQuantity;

    if (quantity < 1 || quantity > availableStock) {
      setCartError("Seçilen miktar mevcut stok miktarını aşıyor.");
      return false;
    }

    await addProductToCart(product.id, quantity, selectedVariant?.id ?? null);

    const cart = await getCart();

    console.table(
      cart.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }))
    );

    addToCart({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      businessId: product.businessId,
      name: selectedVariant
        ? `${product.name} - ${selectedVariant.name}`
        : product.name,
      price: selectedVariant?.price ?? product.price,
      currency: product.currency ?? "TRY",
      imageUrl: product.imageUrl,
      quantity,
      stockQuantity: availableStock,
    });

    return true;
  } catch (error) {
    console.error("ADD TO CART ERROR:", error);
    setCartError("Ürün sepete eklenirken bir hata oluştu.");
    return false;
  }
}
const quickViewVariants = (quickViewDetails?.variants ?? quickViewProduct?.variants ?? []).filter(
  (variant) => variant.isActive
);

const quickViewSelectedVariant =
  quickViewVariants.find(
    (variant) => variant.id === quickViewVariantId
  ) ?? quickViewVariants[0];

const quickViewPrice = quickViewSelectedVariant
  ? quickViewSelectedVariant.price
  : quickViewProduct?.price ?? 0;

const quickViewPromotion = quickViewSelectedVariant
  ? quickViewSelectedVariant.promotion
  : quickViewProduct?.promotion;

const quickViewStock = quickViewSelectedVariant
  ? quickViewSelectedVariant.stockQuantity
  : quickViewProduct?.stockQuantity ?? 0;

const quickViewDisplayPrice =
  quickViewPromotion?.discountedPrice ?? quickViewPrice;

const quickViewIsOutOfStock = quickViewStock <= 0;
const quickViewHasUnsupportedOptions = (quickViewDetails?.optionGroups.length ?? 0) > 0;

  return (
  <div className="min-h-full bg-gray-50">
    <div className="space-y-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <button
          type="button"
          onClick={() => navigate("/customer/businesses")}
          className="transition cursor-pointer hover:text-green-600"
        >
          Mağazalar
        </button>

        <ChevronRight size={15} />

        <span className="font-medium text-gray-900">
          {businessName || "Mağaza"}
        </span>
      </div>

    {/* Cart Error Message */}
{cartError && (
  <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 shadow-sm">
    <AlertCircle
      size={20}
      className="mt-0.5 shrink-0 text-amber-600"
    />

    <div className="flex-1">
      <p className="font-semibold">Sepetinizde farklı bir mağaza var</p>
      <p className="mt-1 text-amber-700">{cartError}</p>
      <button
  type="button"
  onClick={async () => {
    try {
      await clearCart();
      setCartError("");
    } catch (error) {
      console.error("CLEAR CART ERROR:", error);
    }
  }}
  className="mt-3 inline-flex items-center rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
>
  Sepeti Temizle
</button>

    </div>

    <button
      type="button"
      onClick={() => setCartError("")}
      className="text-amber-600 transition hover:text-amber-900"
      aria-label="Mesajı kapat"
    >
      <X size={18} />
    </button>
  </div>
)}
    
{/* Store Intro */}
<section className="relative overflow-hidden border border-gray-100 bg-white px-6 py-7 shadow-sm sm:px-8 sm:py-9">
  {/* Decorative accents */}
  <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-green-50" />
  <div className="pointer-events-none absolute -right-4 bottom-0 h-32 w-32 rounded-full bg-orange-50/70 blur-2xl" />

  <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
    {/* Store information */}
    <div className="flex min-w-0 items-center gap-4">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-green-100 bg-green-50 text-green-700">
        <Store size={27} strokeWidth={1.6} />
      </div>

      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-green-700">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Aktif Mağaza
          </span>

          <span className="text-xs font-medium text-gray-400">
            {products.length} ürün
          </span>
        </div>

        <h1 className="truncate text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
          {businessName || "Mağaza"}
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
          İhtiyacınız olan ürünleri keşfedin, kolayca sepetinize ekleyin
          ve alışverişin keyfini çıkarın.
        </p>
      </div>
    </div>

    {/* Subscription action */}
    {supportsSubscriptions && (
      <button
        type="button"
        onClick={openSubscription}
        className="inline-flex shrink-0 items-center justify-center gap-2 border border-green-700 bg-green-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition duration-200 hover:border-green-800 hover:bg-green-800"
      >
        <Plus size={18} />
        Yeni Abonelik
      </button>
    )}
  </div>
</section>


     
{/* Product Toolbar */}
<section className="sticky top-18.25 z-30 border border-gray-200 bg-white px-4 py-4 shadow-sm sm:px-5">
  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
    <div>
      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
        <ShoppingBag size={15} />
        PAZORA
        <span className="text-gray-300">/</span>
        <span className="text-gray-500">Mağaza Ürünleri</span>
      </div>

      <h2 className="mt-2 text-xl font-bold tracking-tight text-gray-900">
        Ürünler
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Mağazadaki ürünleri keşfedin.
      </p>
    </div>

    <div className="flex w-full gap-3 lg:w-auto">
      <div className="relative min-w-0 flex-1 lg:w-96">
        <ShoppingBag
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={productSearch}
          onChange={(event) => {
            setProductSearch(event.target.value);
            setProductPage(1);
          }}
          placeholder="Mağazada ürün ara..."
          className="h-12 w-full border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/10"
        />
      </div>

      <button
        type="button"
        onClick={() => navigate("/customer/cart")}
        className="relative flex h-12 shrink-0 items-center gap-2 bg-[#176B4D] px-4 text-sm font-semibold text-white transition hover:bg-[#12563E]"
      >
        <ShoppingBag size={18} />
        <span className="hidden sm:inline">Sepetim</span>

        {totalItems > 0 && (
          <span className="flex min-w-5 items-center justify-center bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#176B4D]">
            {totalItems}
          </span>
        )}
      </button>
    </div>
  </div>
  {/* Sorting & Stock Filters */}
<div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
  <div className="flex items-center gap-2">
    <span className="text-xs font-semibold text-gray-500">
      Sırala:
    </span>

    <select
      value={productSort}
      onChange={(event) => {
        setProductSort(event.target.value);
        setProductPage(1);
      }}
      className="h-10 border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 outline-none focus:border-emerald-600"
    >
      <option value="default">Varsayılan</option>
      <option value="price-low">En Düşük Fiyat</option>
      <option value="price-high">En Yüksek Fiyat</option>
      <option value="name">Ürün Adı</option>
    </select>
  </div>

  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-gray-600">
    <input
      type="checkbox"
      checked={onlyAvailable}
      onChange={(event) => setOnlyAvailable(event.target.checked)}
      className="h-4 w-4 accent-[#176B4D]"
    />
    Sadece Stoktakiler
  </label>
</div>
</section>

{/* Results */}
<div className="flex items-end justify-between gap-4">
  <div>
    <h3 className="text-lg font-bold text-gray-900">
      {productSearch.trim() ? "Arama Sonuçları" : "Tüm Ürünler"}
    </h3>

    <p className="mt-1 text-sm text-gray-500">
      {productTotalCount.toLocaleString("tr-TR")} ürün bulundu
      {productTotalCount > 0 && (
        <span className="ml-2 text-gray-400">
          · Sayfa {productPage} / {Math.max(1, Math.ceil(productTotalCount / productPageSize))}
        </span>
      )}
    </p>
  </div>
</div>

{/* Pagination */}
{productTotalCount > productPageSize && (
  <nav aria-label="Ürün sayfaları" className="flex flex-wrap items-center justify-center gap-2">
    <button
      type="button"
      onClick={() => setProductPage((page) => Math.max(1, page - 1))}
      disabled={productPage === 1 || loading}
      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#176B4D] disabled:cursor-not-allowed disabled:opacity-40"
    >
      Önceki
    </button>
    <span className="px-3 text-sm text-gray-500">
      {((productPage - 1) * productPageSize + 1).toLocaleString("tr-TR")}–
      {Math.min(productPage * productPageSize, productTotalCount).toLocaleString("tr-TR")}
      {" / "}
      {productTotalCount.toLocaleString("tr-TR")}
    </span>
    <button
      type="button"
      onClick={() => setProductPage((page) => Math.min(Math.ceil(productTotalCount / productPageSize), page + 1))}
      disabled={productPage >= Math.ceil(productTotalCount / productPageSize) || loading}
      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#176B4D] disabled:cursor-not-allowed disabled:opacity-40"
    >
      Sonraki
    </button>
  </nav>
)}

{/* Products */}
{filteredProducts.length === 0 ? (
  <div className="border border-gray-200 bg-white px-6 py-16 text-center">
    <div className="mx-auto flex h-16 w-16 items-center justify-center bg-gray-50 text-gray-300">
      <ShoppingBag size={30} strokeWidth={1.5} />
    </div>

    <h3 className="mt-5 text-lg font-bold text-gray-900">
      {products.length === 0
        ? "Henüz ürün bulunmuyor"
        : "Ürün bulunamadı"}
    </h3>

    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
      {products.length === 0
        ? "Bu mağazada şu anda satışa sunulan ürün bulunmuyor."
        : "Farklı bir arama kelimesi deneyerek tekrar arayabilirsiniz."}
    </p>
  </div>
) : (
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5 2xl:grid-cols-5">
 
{filteredProducts.map((product) => {
  const activeVariants = (product.variants ?? []).filter(
    (variant) => variant.isActive
  );

  const selectedVariantId = selectedVariantIds[product.id];

  const selectedVariant =
    activeVariants.find(
      (variant) =>
        variant.id === selectedVariantId &&
        variant.stockQuantity > 0
    ) ??
    activeVariants.find(
      (variant) => variant.stockQuantity > 0
    ) ??
    activeVariants[0];

  const displayPrice = selectedVariant
    ? selectedVariant.price
    : product.price;

  const displayPromotion = selectedVariant
    ? selectedVariant.promotion
    : product.promotion;

  const isOutOfStock =
    activeVariants.length > 0
      ? !activeVariants.some(
          (variant) => variant.stockQuantity > 0
        )
      : product.stockQuantity <= 0;

  const discountPercentage =
    displayPromotion && displayPromotion.originalPrice > 0
      ? Math.round(
          ((displayPromotion.originalPrice -
            displayPromotion.discountedPrice) /
            displayPromotion.originalPrice) *
            100
        )
      : 0;

  const openQuickView = () => {
    setQuickViewProduct(product);
    setQuickViewDetails(null);

    const availableVariant = activeVariants.find(
      (variant) => variant.stockQuantity > 0
    );

    setQuickViewVariantId(
      availableVariant?.id ?? activeVariants[0]?.id ?? ""
    );

    setQuickViewQuantity(1);
  };

  return (
    <article
      key={product.id}
      className="group flex h-full min-w-0 flex-col overflow-hidden border border-[#E8EEE9] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#B9D7C2] hover:shadow-xl"
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-linear-to-b from-[#FAFCFA] to-[#F1F6F2]">

        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onClick={openQuickView}
            className={`h-full w-full cursor-pointer object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-105 ${
              isOutOfStock ? "opacity-50 grayscale" : ""
            }`}
          />
        ) : (
          <button
            type="button"
            onClick={openQuickView}
            className="flex h-full w-full items-center justify-center text-gray-300"
            aria-label={`Ürün detayları: ${product.name}`}
          >
            <ShoppingBag size={48} strokeWidth={1.2} />
          </button>
        )}

        {/* Stock Badge */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold shadow-sm ${
            isOutOfStock
              ? "bg-gray-900 text-white"
              : "border border-emerald-100 bg-white/95 text-emerald-700"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isOutOfStock ? "bg-gray-400" : "bg-emerald-500"
            }`}
          />
          {isOutOfStock ? "Tükendi" : "Stokta"}
        </span>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            void toggleWishlist(product.id);
          }}
          disabled={wishlistBusyProductId === product.id}
          aria-label={wishlistProductIds.includes(product.id) ? "Favorilerden çıkar" : "Favorilere ekle"}
          aria-pressed={wishlistProductIds.includes(product.id)}
          className="absolute right-3 top-12 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white/95 text-[#176B4D] shadow-md transition hover:bg-[#176B4D] hover:text-white disabled:opacity-50"
        >
          <Heart size={17} fill={wishlistProductIds.includes(product.id) ? "currentColor" : "none"} />
        </button>

        {/* Discount Badge */}
        {displayPromotion && discountPercentage > 0 && (
          <span className="absolute right-3 top-3 bg-orange-500 px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-white shadow-md">
            %{discountPercentage} İNDİRİM
          </span>
        )}

        {/* Quick View */}
        <button
          type="button"
          onClick={openQuickView}
          className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center border border-white/80 bg-white/95 text-[#176B4D] opacity-100 shadow-md transition-all duration-200 hover:bg-[#176B4D] hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
          aria-label="Hızlı ürün görüntüle"
          title="Hızlı Görüntüle"
        >
          <Eye size={17} />
        </button>
      </div>

      {/* Product Information */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">

        {/* Product Name */}
        <h3
          onClick={openQuickView}
          className="min-h-11 cursor-pointer text-sm font-bold leading-6 tracking-tight text-[#24372D] transition-colors duration-200 group-hover:text-[#176B4D]"
        >
          <span className="line-clamp-2">
            {product.name}
          </span>
        </h3>
{/* Product Description */}
<p className="mt-1 min-h-10 line-clamp-2 text-xs leading-5 text-gray-500">
  {product.description}
</p>
        {/* Variants */}
        <div className="mt-4 min-h-19">
          {activeVariants.length > 0 ? (
            <>
              <label
                htmlFor={`variant-${product.id}`}
                className="mb-2 block text-xs font-semibold text-[#52665A]"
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
                className="min-h-11 w-full cursor-pointer border border-[#E1EAE3] bg-[#FAFCFA] px-3 text-sm font-medium text-[#24372D] outline-none transition hover:border-emerald-300 focus:border-[#176B4D] focus:ring-2 focus:ring-emerald-100"
              >
                {activeVariants.map((variant) => (
                  <option
                    key={variant.id}
                    value={variant.id}
                    disabled={variant.stockQuantity <= 0}
                  >
                    {variant.name}
                    {variant.stockQuantity <= 0
                      ? " (Tükendi)"
                      : ""}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <div className="flex min-h-11 items-center text-xs text-gray-400">
              Standart Ürün
            </div>
          )}
        </div>

        {/* Price */}
        <div className="mt-3 min-h-25 border-t border-[#EEF2EF] pt-3">
          {displayPromotion ? (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-gray-400 line-through">
                  {formatProductPrice(displayPromotion.originalPrice, product.currency)}
                </span>

                <span className="bg-orange-50 px-2 py-0.5 text-[9px] font-bold text-orange-600">
                  İNDİRİM
                </span>
              </div>

              <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#176B4D]">
                {formatProductPrice(displayPromotion.discountedPrice, product.currency)}
              </p>

              <p className="mt-1 line-clamp-1 text-[10px] font-medium text-orange-600">
                {displayPromotion.promotionName}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-[10px] font-medium text-gray-400">
                Satış Fiyatı
              </p>

              <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#173C2B]">
                {formatProductPrice(displayPrice, product.currency)}
              </p>
            </div>
          )}
        </div>

        {/* Add to Cart */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() =>
              handleAddToCart(
                product,
                selectedVariant?.id ?? null
              )
            }
            className={`flex min-h-12 w-full items-center justify-center gap-2 px-4 text-sm font-bold transition-all duration-200 ${
              isOutOfStock
                ? "cursor-not-allowed bg-gray-100 text-gray-400"
                : "bg-[#176B4D] text-white shadow-sm hover:bg-[#12563E] hover:shadow-md active:scale-[0.98]"
            }`}
          >
            <ShoppingBag size={17} />
            {isOutOfStock ? "Stokta Yok" : "Sepete Ekle"}
          </button>
        </div>
      </div>
    </article>
  );
})}

  </div>
)}
</div>


      {/* Subscription Modal */}
      {isSubscriptionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600">
                  <Store size={19} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-base font-bold text-gray-900">
                    Yeni Abonelik
                  </h2>

                  <div className="mt-0.5 flex items-center gap-2">
                    <p className="truncate text-xs text-gray-500">
                      Düzenli teslimat planınızı oluşturun.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setShowSubscriptionInfo(
                          (current) => !current
                        )
                      }
                      className="hidden cursor-pointer shrink-0 text-xs font-medium text-green-600 hover:text-green-700 hover:underline sm:block"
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
                className="flex cursor-pointer h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            {/* Stepper */}
            <div className="shrink-0 border-b border-gray-100 bg-gray-50 px-4 py-3">
              <div className="mx-auto flex max-w-lg items-center justify-center">

                <div
                  className={`flex items-center gap-2 text-xs font-semibold ${
                    subscriptionStep === "products"
                      ? "text-green-600"
                      : "text-gray-400"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      subscriptionStep === "products"
                        ? "bg-green-600 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    1
                  </span>

                  <span className="hidden sm:inline">
                    Ürünler
                  </span>
                </div>

                <div className="mx-3 h-px flex-1 bg-gray-200 sm:mx-4" />

                <div
                  className={`flex items-center gap-2 text-xs font-semibold ${
                    subscriptionStep === "address"
                      ? "text-green-600"
                      : "text-gray-400"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      subscriptionStep === "address"
                        ? "bg-green-600 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    2
                  </span>

                  <span className="hidden sm:inline">
                    Teslimat
                  </span>
                </div>

                <div className="mx-3 h-px flex-1 bg-gray-200 sm:mx-4" />

                <div
                  className={`flex items-center gap-2 text-xs font-semibold ${
                    subscriptionStep === "payment"
                      ? "text-green-600"
                      : "text-gray-400"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      subscriptionStep === "payment"
                        ? "bg-green-600 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    3
                  </span>

                  <span className="hidden sm:inline">
                    Ödeme
                  </span>
                </div>
              </div>
            </div>

            {/* Info */}
            {showSubscriptionInfo && (
              <div className="mx-5 mt-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3 sm:mx-6">
                <p className="text-xs leading-5 text-green-800">
                  Aboneliğinizde seçtiğiniz ürünler
                  belirlediğiniz teslimat gününde
                  düzenli olarak hazırlanır. Ürün ve
                  teslimat bilgilerini kontrol ettikten
                  sonra güvenli ödeme sayfasına
                  geçersiniz.
                </p>
              </div>
            )}

            {/* Body */}
            <div className="min-h-0 overflow-y-auto px-5 py-5 sm:px-6">

              {/* PRODUCTS STEP */}
              {subscriptionStep === "products" && (
                <div className="space-y-5">

                  <div>
                    <h3 className="text-sm font-bold text-gray-900">
                      Ürünlerinizi seçin
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Her hafta teslim edilmesini istediğiniz
                      ürünleri ve miktarlarını belirleyin.
                    </p>
                  </div>

                  {availableProducts.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-10 text-center">
                      <ShoppingBag
                        size={28}
                        className="mx-auto text-gray-300"
                      />

                      <p className="mt-3 text-sm font-medium text-gray-700">
                        Abonelik için uygun ürün bulunmuyor.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {availableProducts.map(
                        (product) => {
                          const quantity =
                            getSubscriptionQuantity(
                              product.id
                            );

                          return (
                            <div
                              key={product.id}
                              className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                                quantity > 0
                                  ? "border-green-200 bg-green-50/50"
                                  : "border-gray-200 bg-white"
                              }`}
                            >
                              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                {product.imageUrl ? (
                                  <img
                                    src={
                                      product.imageUrl
                                    }
                                    alt={
                                      product.name
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center">
                                    <ShoppingBag
                                      size={20}
                                      className="text-gray-300"
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-gray-900">
                                  {product.name}
                                </p>

                                <p className="mt-0.5 text-xs text-gray-500">
                                  {formatPrice(
                                    product.price
                                  )}{" "}
                                  ₺
                                </p>

                                <p className="mt-0.5 text-[11px] text-gray-400">
                                  Stok:{" "}
                                  {
                                    product.stockQuantity
                                  }
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white p-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSubscriptionProduct(
                                      product,
                                      quantity - 1
                                    )
                                  }
                                  disabled={
                                    quantity <= 0
                                  }
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
                                >
                                  <Minus size={14} />
                                </button>

                                <span className="w-5 text-center text-sm font-semibold text-gray-900">
                                  {quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSubscriptionProduct(
                                      product,
                                      quantity + 1
                                    )
                                  }
                                  disabled={
                                    quantity >=
                                    product.stockQuantity
                                  }
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}

                  <div className="border-t border-gray-100 pt-5">
                    <div className="grid gap-4 sm:grid-cols-2">

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                          Teslimat günü
                        </label>

                        <select
                          value={deliveryDay}
                          onChange={(event) =>
                            setDeliveryDay(
                              Number(
                                event.target.value
                              )
                            )
                          }
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                        >
                          {deliveryDays.map(
                            (day, index) => (
                              <option
                                key={day}
                                value={index}
                              >
                                {day}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                          İlk teslimat tarihi
                        </label>

                        <input
                          type="date"
                          value={
                            firstDeliveryDate
                          }
                          onChange={(event) =>
                            setFirstDeliveryDate(
                              event.target.value
                            )
                          }
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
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
                    <h3 className="text-sm font-bold text-gray-900">
                      Teslimat adresi
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Aboneliğinizin teslim edileceği adresi
                      seçin.
                    </p>
                  </div>

                  {addressesLoading ? (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-8 text-center">
                      <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-green-600" />

                      <p className="mt-2 text-xs text-gray-500">
                        Adresler yükleniyor...
                      </p>
                    </div>
                  ) : savedAddresses.length > 0 ? (
                    <div className="space-y-2">
                      {savedAddresses.map(
                        (address) => {
                          const selected =
                            selectedAddressId ===
                            address.id;

                          return (
                            <button
                              key={address.id}
                              type="button"
                              onClick={() =>
                                selectSavedAddress(
                                  address
                                )
                              }
                              className={`w-full cursor-pointer rounded-xl border p-4 text-left transition ${
                                selected
                                  ? "border-green-500 bg-green-50"
                                  : "border-gray-200 bg-white hover:border-gray-300"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                    selected
                                      ? "bg-green-100 text-green-600"
                                      : "bg-gray-100 text-gray-500"
                                  }`}
                                >
                                  <MapPin
                                    size={17}
                                  />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-3">
                                    <p className="text-sm font-semibold text-gray-900">
                                      {address.title ||
                                        "Adres"}
                                    </p>

                                    {address.isDefault && (
                                      <span className="shrink-0 rounded-full bg-green-100 px-2 py-1 text-[10px] font-semibold text-green-700">
                                        Varsayılan
                                      </span>
                                    )}
                                  </div>

                                  <p className="mt-1 text-xs text-gray-500">
                                    {
                                      address.fullName
                                    }{" "}
                                    •{" "}
                                    {
                                      address.phoneNumber
                                    }
                                  </p>

                                  <p className="mt-1 text-xs leading-5 text-gray-500">
                                    {
                                      address.addressLine
                                    }
                                    ,{" "}
                                    {
                                      address.neighborhood
                                    }
                                    ,{" "}
                                    {address.street},{" "}
                                    {
                                      address.buildingNumber
                                    }
                                    /{" "}
                                    {
                                      address.apartmentNumber
                                    }
                                    ,{" "}
                                    {address.district},{" "}
                                    {address.city}
                                  </p>
                                </div>

                                {selected && (
                                  <Check
                                    size={18}
                                    className="shrink-0 text-green-600"
                                  />
                                )}
                              </div>
                            </button>
                          );
                        }
                      )}
                      
                       
                      <button
                        type="button"
                        onClick={
                          clearSelectedAddress
                        }
                        className="text-xs cursor-pointer font-medium text-green-600 hover:text-green-700 hover:underline"
                      >
                        Farklı bir adres kullan
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-5 py-8 text-center">
                      <MapPin
                        size={28}
                        className="mx-auto text-gray-300"
                      />

                      <p className="mt-3 text-sm font-semibold text-gray-800">
                        Kayıtlı adres bulunamadı
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Önce hesabınıza bir teslimat adresi
                        eklemeniz gerekiyor.
                      </p>
                    </div>
                  )}
                   <button
  type="button"
  onClick={() => {
    setSelectedAddressId(null);
    setShowNewAddress(true);
  }}
  className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-green-300 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100"
>
  <Plus size={18} />
  Yeni Adres Ekle
</button>
                  {showNewAddress && (
  <div className="mt-4 rounded-xl border border-gray-200 bg-white p-5">
    <div className="mb-5 flex items-center justify-between">
      <h3 className="text-sm font-semibold text-gray-900">
        Yeni Adres
      </h3>

      <button
        type="button"
        onClick={() => setShowNewAddress(false)}
        className="cursor-pointer text-xs font-medium text-gray-500 hover:text-gray-900"
      >
        Vazgeç
      </button>
    </div>

    <div className="grid gap-4 sm:grid-cols-2">

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Adres Başlığı
        </label>
        <input
          type="text"
          value={addressTitle}
          onChange={(e) => setAddressTitle(e.target.value)}
          placeholder="Ev"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Ad Soyad
        </label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Telefon
        </label>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="05XX XXX XX XX"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Şehir
        </label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="İstanbul"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          İlçe
        </label>
        <input
          type="text"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          placeholder="Kadıköy"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Posta Kodu
        </label>
        <input
          type="text"
          value={postalCode}
          onChange={(e) => setPostalCode(e.target.value)}
          placeholder="34000"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Mahalle
        </label>
        <input
          type="text"
          value={neighborhood}
          onChange={(e) => setNeighborhood(e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Sokak / Cadde
        </label>
        <input
          type="text"
          value={street}
          onChange={(e) => setStreet(e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Bina No
        </label>
        <input
          type="text"
          value={buildingNumber}
          onChange={(e) => setBuildingNumber(e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Daire No
        </label>
        <input
          type="text"
          value={apartmentNumber}
          onChange={(e) => setApartmentNumber(e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Açık Adres
        </label>

        <textarea
          value={addressLine}
          onChange={(e) => setAddressLine(e.target.value)}
          rows={3}
          placeholder="Cadde, bina ve diğer adres detayları..."
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />
      </div>

      
      {/* Harita buraya gelecek */}

    </div>

    <div className="mt-5 flex justify-end gap-3 border-t border-gray-100 pt-4">
      <button
        type="button"
        onClick={() => setShowNewAddress(false)}
        className="rounded-xl border cursor-pointer border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
      >
        Vazgeç
      </button>

      <button
        type="button"
        onClick={async () => {
          if (
            !addressTitle.trim() ||
            !fullName.trim() ||
            !phoneNumber.trim() ||
            !addressLine.trim() ||
            !city.trim() ||
            !district.trim()
          ) {
            alert("Lütfen zorunlu adres alanlarını doldurun.");
            return;
          }

          try {
            const newAddress = {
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
              latitude,
              longitude,
              isDefault: savedAddresses.length === 0,
            };

            await createUserAddress(newAddress);

            const addresses = await getUserAddresses();
            setSavedAddresses(addresses);

            const savedAddress =
              addresses.find(
                (address) =>
                  address.title === addressTitle &&
                  address.fullName === fullName &&
                  address.addressLine === addressLine
              ) ?? addresses[addresses.length - 1];

            if (savedAddress) {
              selectSavedAddress(savedAddress);
            }

            setShowNewAddress(false);
            alert("Adresiniz başarıyla kaydedildi.");
          } catch (error) {
            console.error("Save address error:", error);
            alert("Adres kaydedilemedi. Lütfen tekrar deneyin.");
          }
        }}
        className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
      >
        Adresi Kaydet
      </button>
    </div>
  </div>
)}

                  {/* Selected address summary */}
                  {selectedAddressId && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                      <div className="flex items-start gap-3">
                        <MapPin
                          size={18}
                          className="mt-0.5 shrink-0 text-green-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-green-800">
                            Teslimat adresiniz
                          </p>

                          <p className="mt-1 text-sm font-medium text-gray-900">
                            {fullName}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-gray-600">
                            {addressLine},{" "}
                            {neighborhood},{" "}
                            {street},{" "}
                            {buildingNumber}/
                            {apartmentNumber},{" "}
                            {district},{" "}
                            {city}{" "}
                            {postalCode}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Delivery summary */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-gray-200 bg-white p-4">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                        Teslimat günü
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {deliveryDays[
                          deliveryDay
                        ] ?? "Bilinmiyor"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                        İlk teslimat
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-900">
                        {firstDeliveryDate ||
                          "Seçilmedi"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* PAYMENT STEP */}
              {subscriptionStep === "payment" && (
                <div className="py-8 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
                    <CreditCard size={28} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-gray-900">
                    Aboneliğiniz hazır
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                    Aboneliğiniz oluşturuldu. Ödeme
                    işlemini tamamlamak için güvenli ödeme
                    sayfasına yönlendirileceksiniz.
                  </p>

                  {subscriptionSuccess && (
                    <div className="mx-auto mt-5 max-w-md rounded-xl border border-gray-200 bg-gray-50 p-4 text-left">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          Abonelik
                        </span>

                        <span className="text-xs font-semibold text-gray-900">
                          #{subscriptionSuccess.id.slice(
                            0,
                            8
                          )}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          Teslimat günü
                        </span>

                        <span className="text-xs font-semibold text-gray-900">
                          {
                            deliveryDays[
                              subscriptionSuccess
                                .deliveryDay
                            ]
                          }
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {subscriptionStep !== "payment" && (
              <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                  <div>
                    {selectedSubscriptionCount > 0 ? (
                      <>
                        <p className="text-xs text-gray-500">
                          {selectedSubscriptionCount} ürün
                        </p>

                        <p className="text-sm font-bold text-gray-900">
                          {formatPrice(
                            selectedSubscriptionTotal
                          )}{" "}
                          ₺
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-gray-400">
                        Henüz ürün seçilmedi
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {subscriptionStep ===
                      "address" && (
                      <button
                        type="button"
                        onClick={handleBackStep}
                        disabled={
                          subscriptionLoading
                        }
                        className="rounded-lg  border cursor-pointer border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40"
                      >
                        Geri
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={
                        handleSubscriptionContinue
                      }
                      disabled={
                        subscriptionLoading
                      }
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {subscriptionLoading ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          İşleniyor...
                        </>
                      ) : subscriptionStep ===
                        "products" ? (
                        <>
                          Teslimat bilgilerine geç
                          <ChevronRight
                            size={16}
                          />
                        </>
                      ) : (
                        <>
                          Aboneliği oluştur
                          <ChevronRight
                            size={16}
                          />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Footer */}
            {subscriptionStep === "payment" && (
              <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/subscription/checkout"
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                >
                  Ödeme sayfasına geç
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subscription Info Modal */}
      {showSubscriptionInfo && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() =>
            setShowSubscriptionInfo(false)
          }
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <span className="text-lg">
                    ↻
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Haftalık Abonelik
                  </h3>

                  <p className="mt-0.5 text-xs text-gray-500">
                    Abonelik sistemi nasıl çalışır?
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowSubscriptionInfo(false)
                }
                className="flex h-8 w-8 cursor-pointer shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={17} />
              </button>
            </div>

            <div className="px-5 py-5">
              <div className="rounded-xl bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-900">
                  Haftalık teslimat, aylık ödeme
                </p>

                <p className="mt-1 text-xs leading-5 text-green-800/80">
                  Seçtiğiniz ürünler, belirlediğiniz
                  teslimat gününde her hafta düzenli
                  olarak adresinize teslim edilir.
                  Abonelik ücretiniz ise aylık olarak
                  tahsil edilir.
                </p>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  "Ürünlerinizi seçin",
                  "Haftalık teslimat gününüzü belirleyin",
                  "Teslimat adresinizi seçin",
                  "Aylık ödemenizi tamamlayın",
                ].map((step, index) => (
                  <div
                    key={step}
                    className="flex items-center gap-3"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                      {index + 1}
                    </span>

                    <p className="text-sm text-gray-700">
                      {step}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-5 border-t border-gray-100 pt-4 text-xs leading-5 text-gray-500">
                Aboneliğiniz aktif olduktan sonra
                seçtiğiniz ürünler her hafta belirlediğiniz
                günde teslim edilir. Abonelik ödemeniz aylık
                olarak tahsil edilir.
              </p>

              <button
                type="button"
                onClick={() =>
                  setShowSubscriptionInfo(false)
                }
                className="mt-5 w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
 
{quickViewProduct && (
  <div
    className="fixed inset-0 z-100 flex items-center justify-center bg-[#14251B]/60 p-0 backdrop-blur-sm sm:p-5 lg:p-8"
    onClick={() => setQuickViewProduct(null)}
  >
    <div
      className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[70vh] sm:flex-row"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Close Button */}
      <button
        type="button"
        onClick={() => setQuickViewProduct(null)}
        aria-label="Pencereyi kapat"
        className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center border border-gray-200 bg-white text-xl text-gray-600 shadow-sm transition hover:border-[#176B4D] hover:bg-[#176B4D] hover:text-white"
      >
        ×
      </button>

      {/* Product Image */}
      <div className="relative flex min-h-70 items-center justify-center bg-[#F6F9F6] sm:min-h-130 sm:w-1/2 lg:w-[55%]">
        <div className="absolute left-5 top-5 z-10">
          {quickViewIsOutOfStock ? (
            <span className="bg-gray-900 px-4 py-2 text-xs font-bold text-white">
              TÜKENDİ
            </span>
          ) : (
            <span className="border border-emerald-100 bg-white px-4 py-2 text-xs font-bold text-emerald-700">
              STOKTA
            </span>
          )}
        </div>

        {quickViewPromotion && (
          <span className="absolute left-5 top-16 z-10 bg-orange-500 px-4 py-2 text-xs font-bold text-white">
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

        <div className="absolute bottom-5 left-5 text-[10px] font-semibold tracking-[0.2em] text-gray-400">
          PAZORA
        </div>
      </div>

      {/* Product Information */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {/* Header */}
        <div className="border-b border-gray-100 px-6 py-5 pr-16 sm:px-8">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#176B4D]">
            PAZORA PRODUCT DETAILS
          </p>

          <h2 className="mt-2 text-xl font-extrabold leading-8 text-[#24372D] sm:text-2xl">
            {quickViewProduct.name}
          </h2>
        </div>

        <div className="flex-1 px-6 py-6 sm:px-8">
          {/* Description */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Ürün Açıklaması
            </h3>

            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
              {quickViewProduct.description?.trim() ||
                "Bu ürün için henüz açıklama eklenmemiştir."}
            </p>
          </section>

          {quickViewDetailsLoading && (
            <p className="mt-4 text-xs font-medium text-gray-500">Ürün bilgileri yükleniyor...</p>
          )}

          {quickViewDetails && (
            <>
              {quickViewDetails.optionGroups.length > 0 && (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                  Bu ürün mağaza tarafından tanımlanmış ek seçenekler içeriyor. Bu seçenekler sepet API’sinde henüz desteklenmediği için şu anda siparişe eklenemiyor.
                </p>
              )}
              {quickViewDetails.optionGroups.length > 0 && (
                <section className="mt-7 border-t border-gray-100 pt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Ürün seçenekleri</h3>
                  <div className="mt-3 space-y-3">
                    {quickViewDetails.optionGroups
                      .slice()
                      .sort((a, b) => a.displayOrder - b.displayOrder)
                      .map((group) => (
                        <div key={group.id} className="rounded-xl border border-gray-100 p-3">
                          <p className="text-sm font-semibold text-gray-800">
                            {group.name}
                            {group.isRequired && <span className="ml-1 text-red-500">*</span>}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {group.minSelections > 0
                              ? `En az ${group.minSelections} seçim`
                              : "İsteğe bağlı"}
                            {group.maxSelections > 0 ? ` · En fazla ${group.maxSelections}` : ""}
                          </p>
                          <ul className="mt-2 space-y-1">
                            {group.options
                              .filter((option) => option.isActive)
                              .sort((a, b) => a.displayOrder - b.displayOrder)
                              .map((option) => (
                                <li key={option.id} className="flex justify-between gap-3 text-xs text-gray-600">
                                  <span>{option.name}</span>
                                  <span>{option.additionalPrice > 0 ? `+${formatProductPrice(option.additionalPrice, quickViewDetails.currency)}` : "Dahil"}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {quickViewDetails.nutrition && (
                <section className="mt-7 border-t border-gray-100 pt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Besin değerleri</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {quickViewDetails.nutrition.isVerified ? "Doğrulanmış ürün bilgisi" : "Ürün bilgi kaydı"}
                    {quickViewDetails.nutrition.measurementBasis === 0 ? " · 100 g / ml" : ""}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    {([
                      ["Enerji", quickViewDetails.nutrition.energyKcal, "kcal"],
                      ["Protein", quickViewDetails.nutrition.protein, "g"],
                      ["Karbonhidrat", quickViewDetails.nutrition.carbohydrates, "g"],
                      ["Şeker", quickViewDetails.nutrition.sugars, "g"],
                      ["Yağ", quickViewDetails.nutrition.fat, "g"],
                      ["Doymuş yağ", quickViewDetails.nutrition.saturatedFat, "g"],
                      ["Lif", quickViewDetails.nutrition.fiber, "g"],
                      ["Tuz", quickViewDetails.nutrition.salt, "g"],
                    ] as const).filter(([, value]) => value !== null).map(([label, value, unit]) => (
                      <div key={label} className="flex justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2">
                        <dt className="text-gray-500">{label}</dt>
                        <dd className="font-semibold text-gray-800">{value} {unit}</dd>
                      </div>
                    ))}
                  </dl>
                  {quickViewDetails.nutrition.ingredients && (
                    <p className="mt-3 text-xs leading-6 text-gray-600">
                      <strong>İçindekiler:</strong> {quickViewDetails.nutrition.ingredients}
                    </p>
                  )}
                </section>
              )}

              {quickViewDetails.allergens.length > 0 && (
                <section className="mt-7 border-t border-gray-100 pt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Alerjen bilgileri</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {quickViewDetails.allergens.map((allergen, index) => (
                      <span key={`${allergen.allergen}-${index}`} className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                        {String(allergen.allergen)} · {String(allergen.presence)}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* Variant Selection */}
          {quickViewVariants.length > 0 && (
            <section className="mt-7 border-t border-gray-100 pt-6">
              <label className="mb-3 block text-sm font-bold text-[#24372D]">
                Paket / Boyut Seçimi
              </label>

              <select
                value={quickViewSelectedVariant?.id ?? ""}
                onChange={(event) => {
                  setQuickViewVariantId(event.target.value);
                  setQuickViewQuantity(1);
                }}
                className="h-12 w-full border border-gray-200 bg-white px-4 text-sm font-medium text-gray-800 outline-none transition hover:border-gray-300 focus:border-[#176B4D] focus:ring-2 focus:ring-emerald-100"
              >
                {quickViewVariants.map((variant) => (
                  <option
                    key={variant.id}
                    value={variant.id}
                    disabled={variant.stockQuantity <= 0}
                  >
                    {variant.name} —{" "}
                    {formatProductPrice(variant.price, quickViewDetails?.currency ?? quickViewProduct.currency)}
                    {" | "}
                    {variant.stockQuantity > 0
                      ? `Stok: ${variant.stockQuantity}`
                      : "Tükendi"}
                  </option>
                ))}
              </select>
            </section>
          )}

          {/* Price */}
          <section className="mt-7 border-t border-gray-100 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Satış Fiyatı
            </p>

            {quickViewPromotion && (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-sm text-gray-400 line-through">
                  {formatProductPrice(quickViewPromotion.originalPrice, quickViewDetails?.currency ?? quickViewProduct.currency)}
                </span>

                <span className="bg-orange-50 px-2 py-1 text-[10px] font-bold text-orange-600">
                  İNDİRİMLİ FİYAT
                </span>
              </div>
            )}

            <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#176B4D]">
              {formatProductPrice(quickViewDisplayPrice, quickViewDetails?.currency ?? quickViewProduct.currency)}
            </p>

            {quickViewPromotion && (
              <p className="mt-2 text-xs font-semibold text-orange-600">
                {quickViewPromotion.promotionName}
              </p>
            )}
          </section>

          {/* Stock */}
          <section className="mt-7 border-t border-gray-100 pt-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-gray-700">
                Stok Durumu
              </span>

              <span
                className={`text-sm font-bold ${
                  quickViewStock > 0
                    ? "text-emerald-700"
                    : "text-red-600"
                }`}
              >
                {quickViewStock > 0
                  ? `${quickViewStock} adet stokta`
                  : "Stokta Yok"}
              </span>
            </div>

            {/* Quantity */}
            {quickViewStock > 0 && (
              <div className="mt-5">
                <label className="mb-3 block text-sm font-bold text-gray-700">
                  Adet
                </label>

                <div className="flex h-12 w-40 items-center border border-gray-200">
                  <button
                    type="button"
                    onClick={() =>
                      setQuickViewQuantity((quantity) =>
                        Math.max(1, quantity - 1)
                      )
                    }
                    disabled={quickViewQuantity <= 1}
                    className="h-full w-12 text-xl text-gray-600 transition hover:bg-gray-100 disabled:opacity-30"
                  >
                    −
                  </button>

                  <span className="flex-1 text-center text-sm font-bold text-gray-900">
                    {quickViewQuantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuickViewQuantity((quantity) =>
                        Math.min(quickViewStock, quantity + 1)
                      )
                    }
                    disabled={quickViewQuantity >= quickViewStock}
                    className="h-full w-12 text-xl text-gray-600 transition hover:bg-gray-100 disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Footer / Add to Cart */}
        <div className="sticky bottom-0 border-t border-gray-100 bg-white px-6 py-5 sm:px-8">
          <button
            type="button"
            onClick={async () => {
              const success = await handleAddToCart(
                quickViewProduct,
                quickViewSelectedVariant?.id ?? null,
                quickViewQuantity
              );

              if (success) {
                setQuickViewProduct(null);
                setQuickViewQuantity(1);
              }
            }}
            disabled={
              quickViewIsOutOfStock ||
              quickViewHasUnsupportedOptions ||
              quickViewDetailsLoading ||
              quickViewQuantity < 1 ||
              quickViewQuantity > quickViewStock
            }
            className="flex min-h-14 w-full items-center justify-center gap-3 bg-[#176B4D] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#12563D] hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {quickViewHasUnsupportedOptions ? "Seçenekli sipariş kullanılamıyor" : "Sepete Ekle"}
          </button>

          <button
            type="button"
            onClick={() => {
              const productId = quickViewProduct.id;
              setQuickViewProduct(null);
              navigate(`/customer/products/${productId}`);
            }}
            className="mt-3 w-full rounded-xl border border-[#176B4D] px-4 py-3 text-sm font-semibold text-[#176B4D] transition hover:bg-emerald-50"
          >
            Tüm ürün detaylarını görüntüle
          </button>
          <p className="mt-3 text-center text-[10px] font-medium tracking-wide text-gray-400">
            PAZORA — GÜNLÜK İHTİYAÇLARINIZ TEK YERDE
          </p>
       
        </div>
         
      </div>
    </div>
  </div>
)}
  <FloatingAiAssistant
  mode={aiAssistantMode}
  contextName={businessName}
/>
    </div>
  );
}
