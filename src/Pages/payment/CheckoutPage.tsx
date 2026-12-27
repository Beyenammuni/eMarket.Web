import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CreditCard,
  MapPin,
  Plus,
  ShoppingBag,
} from "lucide-react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";
import { useCart } from "../../context/CartContext";
import {
  createOrder,
  createOrderPayment,
  type CreateOrderRequest,
} from "../../api/orders.api";
import {
  createUserAddress,
  getUserAddresses,
  type UserAddress,
} from "../../api/users.api";
import { setCustomerIdentityNumber } from "../../api/auth.api";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import Modal from "../../shared/ui/Modal";
import { Input } from "../../shared/ui/Input";
import { Banner, EmptyState, LoadingState } from "../../shared/ui/States";
import { formatMoney } from "../../shared/lib/format";
import { getApiErrorMessage } from "../../shared/lib/api-error";

function LocationPicker({
  latitude,
  longitude,
  onSelect,
}: {
  latitude: number | null;
  longitude: number | null;
  onSelect: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  if (latitude === null || longitude === null) {
    return null;
  }

  const markerIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  return <Marker position={[latitude, longitude]} icon={markerIcon} />;
}

const NEW_ADDRESS_FIELDS: Array<{
  key: keyof CheckoutState;
  label: string;
  placeholder: string;
}> = [
  { key: "addressTitle", label: "Adres Başlığı", placeholder: "Ev" },
  { key: "fullName", label: "Ad Soyad", placeholder: "Ad Soyad" },
  { key: "phoneNumber", label: "Telefon", placeholder: "05XX XXX XX XX" },
  { key: "city", label: "Şehir", placeholder: "İstanbul" },
  { key: "district", label: "İlçe", placeholder: "Kadıköy" },
  { key: "postalCode", label: "Posta Kodu", placeholder: "34000" },
  { key: "neighborhood", label: "Mahalle", placeholder: "Mahalle" },
  { key: "street", label: "Sokak", placeholder: "Sokak" },
  { key: "buildingNumber", label: "Bina No", placeholder: "10" },
  { key: "apartmentNumber", label: "Daire No", placeholder: "5" },
];

interface CheckoutState {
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

const INITIAL_ADDRESS_STATE: CheckoutState = {
  addressTitle: "Ev",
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

const ORDER_ERROR_MESSAGES: Record<string, string> = {
  "Order.MultipleBusinesses":
    "Sepetinizde farklı mağazalara ait ürünler var. Lütfen siparişinizi tek bir mağazanın ürünleriyle oluşturun.",
  "Order.BusinessNotAvailable":
    "Bu mağaza şu anda sipariş kabul edemiyor. Lütfen daha sonra tekrar deneyin.",
  "Order.InsufficientStock":
    "Sepetinizdeki bazı ürünler yeterli stokta bulunmuyor.",
  "Order.ProductNotAvailable":
    "Sepetinizdeki bazı ürünler şu anda satışta değil.",
  "Order.EmptyOrder": "Sepetiniz boş.",
  "Order.MixedCurrencies":
    "Farklı para birimlerindeki ürünler tek bir ödemede birleştirilemez.",
  "Order.CartNotFound":
    "Aktif sepetiniz bulunamadı. Lütfen sayfayı yenileyin.",
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalItems, totalPrice, refreshCart } = useCart();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [form, setForm] = useState<CheckoutState>(INITIAL_ADDRESS_STATE);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [creatingAddress, setCreatingAddress] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [error, setError] = useState("");

  const [showIdentityModal, setShowIdentityModal] = useState(false);
  const [identityNumber, setIdentityNumber] = useState("");
  const [identityError, setIdentityError] = useState("");
  const [savingIdentity, setSavingIdentity] = useState(false);
  const [pendingPaymentOrderId, setPendingPaymentOrderId] = useState<string | null>(null);
  const [shippingFee, setShippingFee] = useState(0);
  const [loadingShipping, setLoadingShipping] = useState(true);
  const [shippingEstimateFailed, setShippingEstimateFailed] = useState(false);

  const grandTotal = useMemo(() => totalPrice + shippingFee, [totalPrice, shippingFee]);

  useEffect(() => {
    let active = true;

    getUserAddresses()
      .then((result) => {
        if (!active) return;
        setAddresses(result);
        const defaultAddress = result.find((address) => address.isDefault) ?? result[0];
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
        } else {
          setShowNewAddress(true);
        }
      })
      .catch((caught) => {
        console.error("Load addresses error:", caught);
        if (active) setShowNewAddress(true);
      })
      .finally(() => {
        if (active) setLoadingAddresses(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    refreshCart()
      .then(cart => {
        if (active) setShippingFee(cart.shippingFee ?? 0);
      })
      .catch((caught: unknown) => {
        console.error("Load shipping estimate error:", caught);
        if (active) {
          setShippingEstimateFailed(true);
          setError(getApiErrorMessage(
            caught,
            "Sepetiniz ve kargo ücreti yenilenemedi. Lütfen sayfayı yenileyin."
          ));
        }
      })
      .finally(() => {
        if (active) setLoadingShipping(false);
      });

    return () => { active = false; };
  }, [refreshCart]);

  function setField(key: keyof CheckoutState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetAddressForm() {
    setForm(INITIAL_ADDRESS_STATE);
    setLatitude(null);
    setLongitude(null);
  }

  function selectAddress(address: UserAddress) {
    setSelectedAddressId(address.id);
    setShowNewAddress(false);
    setError("");
  }

  function validateAddress(): string | null {
    const { fullName, phoneNumber, addressLine, city, district, postalCode, neighborhood, street, buildingNumber, apartmentNumber } = form;
    if (!fullName.trim()) return "Ad Soyad zorunludur.";
    if (!phoneNumber.trim()) return "Telefon numarası zorunludur.";
    if (!addressLine.trim()) return "Adres zorunludur.";
    if (!city.trim()) return "Şehir zorunludur.";
    if (!district.trim()) return "İlçe zorunludur.";
    if (!postalCode.trim()) return "Posta kodu zorunludur.";
    if (!neighborhood.trim()) return "Mahalle zorunludur.";
    if (!street.trim()) return "Sokak zorunludur.";
    if (!buildingNumber.trim()) return "Bina numarası zorunludur.";
    if (!apartmentNumber.trim()) return "Daire numarası zorunludur.";
    return null;
  }

  async function saveNewAddress(): Promise<UserAddress | null> {
    const validationError = validateAddress();

    if (validationError) {
      setError(validationError);
      return null;
    }

    try {
      setCreatingAddress(true);
      setError("");

      const newAddressData = {
        title: form.addressTitle.trim() || "Ev",
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        addressLine: form.addressLine.trim(),
        city: form.city.trim(),
        district: form.district.trim(),
        postalCode: form.postalCode.trim(),
        neighborhood: form.neighborhood.trim(),
        street: form.street.trim(),
        buildingNumber: form.buildingNumber.trim(),
        apartmentNumber: form.apartmentNumber.trim(),
        latitude,
        longitude,
        isDefault: addresses.length === 0,
      };

      await createUserAddress(newAddressData);

      const refreshedAddresses = await getUserAddresses();
      setAddresses(refreshedAddresses);

      const savedAddress =
        refreshedAddresses.find(
          (address) =>
            address.fullName === newAddressData.fullName &&
            address.phoneNumber === newAddressData.phoneNumber &&
            address.addressLine === newAddressData.addressLine,
        ) ??
        refreshedAddresses.find((address) => address.isDefault) ??
        refreshedAddresses[refreshedAddresses.length - 1];

      if (!savedAddress) {
        setError("Adres kaydedildi ancak adres bilgileri alınamadı.");
        return null;
      }

      setSelectedAddressId(savedAddress.id);
      setShowNewAddress(false);
      resetAddressForm();

      return savedAddress;
    } catch (caught) {
      console.error("Save address error:", caught);
      setError(getApiErrorMessage(caught, "Adres kaydedilirken bir hata oluştu."));
      return null;
    } finally {
      setCreatingAddress(false);
    }
  }

  async function handleSaveIdentityAndPay() {
    setIdentityError("");

    const value = identityNumber.trim();

    if (!/^[1-9]\d{10}$/.test(value)) {
      setIdentityError("Geçerli bir 11 haneli T.C. Kimlik Numarası girin.");
      return;
    }

    if (!pendingPaymentOrderId) {
      setIdentityError("Sipariş bilgisi bulunamadı. Lütfen tekrar deneyin.");
      return;
    }

    try {
      setSavingIdentity(true);
      setOrderLoading(true);

      await setCustomerIdentityNumber({ identityNumber: value });

      const payment = await createOrderPayment(
        pendingPaymentOrderId,
        `${window.location.origin}/customer/payment-result`,
      );

      window.location.href = payment.paymentUrl;
    } catch (caught) {
      console.error("Save identity or payment error:", caught);
      setIdentityError(
        getApiErrorMessage(
          caught,
          "Kimlik numarası kaydedilirken veya ödeme başlatılırken bir hata oluştu.",
        ),
      );
    } finally {
      setSavingIdentity(false);
      setOrderLoading(false);
    }
  }

  async function handleCreateOrder() {
    setError("");

    if (items.length === 0) {
      setError("Sepetiniz boş.");
      return;
    }

    let address: UserAddress | undefined;

    if (showNewAddress) {
      const savedAddress = await saveNewAddress();
      if (!savedAddress) return;
      address = savedAddress;
    } else {
      address = addresses.find((item) => item.id === selectedAddressId);
    }

    if (!address) {
      setError("Lütfen bir teslimat adresi seçin.");
      return;
    }

    const request: CreateOrderRequest = {
      fullName: address.fullName,
      phoneNumber: address.phoneNumber,
      addressLine: address.addressLine,
      city: address.city,
      district: address.district,
      postalCode: address.postalCode,
      neighborhood: address.neighborhood,
      street: address.street,
      buildingNumber: address.buildingNumber,
      apartmentNumber: address.apartmentNumber,
      latitude: address.latitude,
      longitude: address.longitude,
    };

    let orderId: string | null = null;

    try {
      setOrderLoading(true);

      const result = await createOrder(request);
      orderId = result.id;
      setPendingPaymentOrderId(result.id);

      const payment = await createOrderPayment(
        result.id,
        `${window.location.origin}/customer/payment-result`,
      );

      window.location.href = payment.paymentUrl;
    } catch (caught) {
      console.error("Create order error:", caught);

      const response = (caught as { response?: { data?: { errorCode?: string } } })?.response?.data;
      const errorCode = response?.errorCode;

      if (errorCode === "Payment.CustomerIdentityRequired" && orderId) {
        setPendingPaymentOrderId(orderId);
        setShowIdentityModal(true);
        return;
      }

      setError(
        getApiErrorMessage(
          caught,
          ORDER_ERROR_MESSAGES[errorCode ?? ""] ??
            "Sipariş oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.",
        ),
      );
    } finally {
      setOrderLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag size={26} />}
        title="Sepetiniz boş"
        description="Checkout için sepetinizde en az bir ürün olmalıdır."
        action={
          <Button onClick={() => navigate("/customer/businesses")}>Alışverişe Başla</Button>
        }
        className="min-h-[60vh]"
      />
    );
  }

  return (
    <PageMotion className="mx-auto max-w-6xl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={16} />
        Sepete Dön
      </button>

      <div className="mb-7">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Siparişi Tamamla
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Teslimat adresinizi seçin ve siparişinizi tamamlayın.
        </p>
      </div>

      {error && <Banner tone="danger" className="mb-6">{error}</Banner>}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Address */}
          <section className="overflow-hidden rounded-[18px] border border-line bg-paper shadow-soft">
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-[15px] font-bold tracking-tight text-ink">Teslimat Adresi</h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Siparişiniz bu adrese teslim edilecektir.
                </p>
              </div>
              <MapPin size={19} className="text-pine-600" />
            </div>

            <div className="p-5 sm:p-6">
              {loadingAddresses ? (
                <LoadingState label="Adresler yükleniyor..." />
              ) : (
                <>
                  {addresses.length > 0 && !showNewAddress && (
                    <div className="space-y-3">
                      {addresses.map((address) => {
                        const isSelected = selectedAddressId === address.id;
                        return (
                          <button
                            key={address.id}
                            type="button"
                            onClick={() => selectAddress(address)}
                            aria-pressed={isSelected}
                            className={`w-full rounded-[14px] border p-4 text-left transition-colors ${
                              isSelected
                                ? "border-pine-500 bg-pine-50"
                                : "border-line hover:border-line-strong hover:bg-mist/50"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                  isSelected ? "border-pine-600 bg-pine-600" : "border-line-strong"
                                }`}
                              >
                                {isSelected && <Check size={12} className="text-white" />}
                              </span>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-3">
                                  <span className="font-semibold text-ink">{address.title}</span>
                                  {address.isDefault && (
                                    <span className="text-xs font-medium text-pine-700">
                                      Varsayılan
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 text-sm text-ink-soft">{address.fullName}</p>
                                <p className="mt-1 text-sm leading-5 text-ink-muted">
                                  {address.addressLine}, {address.neighborhood}, {address.street},{" "}
                                  {address.buildingNumber}/{address.apartmentNumber}
                                  <br />
                                  {address.district}/{address.city} {address.postalCode}
                                </p>
                                <p className="mt-2 text-xs text-ink-faint tabular-nums">
                                  {address.phoneNumber}
                                </p>
                              </div>
                            </div>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => {
                          resetAddressForm();
                          setShowNewAddress(true);
                          setError("");
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-dashed border-line-strong px-4 py-3 text-sm font-medium text-ink-muted transition-colors hover:border-pine-400 hover:text-pine-700"
                      >
                        <Plus size={15} />
                        Yeni Adres Ekle
                      </button>
                    </div>
                  )}

                  {showNewAddress && (
                    <div>
                      <div className="mb-5 flex items-center justify-between">
                        <h3 className="font-semibold text-ink">Yeni Adres</h3>
                        {addresses.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowNewAddress(false);
                              setError("");
                            }}
                            className="text-sm text-ink-muted transition-colors hover:text-ink"
                          >
                            Kayıtlı Adresler
                          </button>
                        )}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {NEW_ADDRESS_FIELDS.map((field) => (
                          <Input
                            key={field.key}
                            label={field.label}
                            value={form[field.key]}
                            onChange={(event) => setField(field.key, event.target.value)}
                            placeholder={field.placeholder}
                          />
                        ))}

                        <div className="sm:col-span-2">
                          <label htmlFor="checkout-address-line" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
                            Açık Adres
                          </label>
                          <textarea
                            id="checkout-address-line"
                            value={form.addressLine}
                            onChange={(event) => setField("addressLine", event.target.value)}
                            rows={3}
                            placeholder="Cadde, bina ve diğer adres detayları..."
                            className="min-h-24 w-full rounded-[10px] border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
                          />
                        </div>

                        {/* Delivery location */}
                        <div className="sm:col-span-2">
                          <div className="mb-2">
                            <span className="text-[13px] font-semibold text-ink-soft">
                              Teslimat Konumu
                            </span>
                            <p className="mt-1 text-xs text-ink-muted">
                              Harita üzerinde teslimat konumunuzu seçin.
                            </p>
                          </div>

                          <div className="overflow-hidden rounded-[12px] border border-line">
                            <MapContainer
                              center={[39.9334, 32.8597]}
                              zoom={6}
                              scrollWheelZoom={true}
                              className="h-64 w-full"
                            >
                              <TileLayer
                                attribution="&copy; OpenStreetMap contributors"
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                              />
                              <LocationPicker
                                latitude={latitude}
                                longitude={longitude}
                                onSelect={(lat, lng) => {
                                  setLatitude(lat);
                                  setLongitude(lng);
                                }}
                              />
                            </MapContainer>
                          </div>

                          {latitude !== null && longitude !== null && (
                            <p className="mt-2 rounded-[10px] bg-pine-50 px-3 py-2 text-xs font-medium text-pine-700">
                              Konum seçildi
                            </p>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="secondary"
                        className="mt-5"
                        loading={creatingAddress}
                        onClick={() => void saveNewAddress()}
                      >
                        {creatingAddress ? "Kaydediliyor..." : "Adresi Kaydet"}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Payment */}
          <section className="overflow-hidden rounded-[18px] border border-line bg-paper shadow-soft">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
              <CreditCard size={19} className="text-pine-600" />
              <div>
                <h2 className="text-[15px] font-bold tracking-tight text-ink">Ödeme</h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Ödeme işlemi mevcut ödeme altyapısı üzerinden gerçekleştirilecektir.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-3 rounded-[14px] border border-line bg-mist/60 p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-paper text-ink-soft shadow-soft">
                  <CreditCard size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Online Ödeme</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Güvenli ödeme ile siparişinizi tamamlayın.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit overflow-hidden rounded-[18px] border border-line bg-paper shadow-soft lg:sticky lg:top-24">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Sipariş Özeti</h2>
          </div>

          <div className="p-5">
            <div className="space-y-4">
              {items.map((item) => (
                <div key={`${item.productId}-${item.variantId ?? "default"}`} className="flex gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[10px] border border-line bg-mist">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center">
                        <ShoppingBag size={17} className="text-ink-faint" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-[11px] text-ink-muted">
                        {item.selectedOptions.map(option => (
                          <li key={option.optionId}>
                            {option.groupName}: {option.optionName}
                            {option.additionalPrice > 0 ? ` (+${formatMoney(option.additionalPrice)})` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-1 text-xs text-ink-muted tabular-nums">
                      {item.quantity} × {formatMoney(item.price)}
                    </p>
                  </div>

                  <span className="text-sm font-medium text-ink tabular-nums">
                    {formatMoney(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="my-5 border-t border-line" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Ürünler ({totalItems})</span>
                <span className="font-medium text-ink tabular-nums">{formatMoney(totalPrice)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-ink-muted">Kargo</span>
                <span className="font-medium text-ink tabular-nums">
                  {loadingShipping ? "Hesaplanıyor..." : shippingFee === 0 ? "Ücretsiz" : formatMoney(shippingFee)}
                </span>
              </div>
            </div>

            <div className="my-5 border-t border-line" />

            <div className="flex items-center justify-between">
              <span className="font-bold text-ink">Toplam</span>
              <span className="text-xl font-extrabold text-pine-700 tabular-nums">
                {formatMoney(grandTotal)}
              </span>
            </div>

            <Button
              size="lg"
              block
              className="mt-6"
              loading={orderLoading}
              disabled={loadingAddresses || creatingAddress || loadingShipping || shippingEstimateFailed}
              onClick={() => void handleCreateOrder()}
            >
              {orderLoading ? "Sipariş Oluşturuluyor..." : "Siparişi Tamamla"}
            </Button>

            <p className="mt-3 text-center text-xs leading-5 text-ink-faint">
              Siparişi tamamlayarak verdiğiniz bilgilerin doğruluğunu onaylamış olursunuz.
            </p>
          </div>
        </aside>
      </div>

      {/* Customer identity modal */}
      <Modal
        open={showIdentityModal}
        onClose={() => setShowIdentityModal(false)}
        title="Kimlik Bilgisi Gerekli"
        description="Ödeme işlemine devam etmek için T.C. Kimlik Numaranızı girin. Bilginiz şifrelenerek hesabınıza kaydedilecektir."
        footer={
          <>
            <Button variant="secondary" disabled={savingIdentity} onClick={() => setShowIdentityModal(false)}>
              Vazgeç
            </Button>
            <Button
              loading={savingIdentity}
              disabled={identityNumber.length !== 11}
              onClick={() => void handleSaveIdentityAndPay()}
            >
              {savingIdentity ? "Kaydediliyor..." : "Kaydet ve Öde"}
            </Button>
          </>
        }
      >
        <Input
          label="T.C. Kimlik Numarası"
          type="text"
          inputMode="numeric"
          maxLength={11}
          value={identityNumber}
          onChange={(event) => {
            setIdentityNumber(event.target.value.replace(/\D/g, "").slice(0, 11));
            setIdentityError("");
          }}
          placeholder="11 haneli kimlik numaranız"
          error={identityError || undefined}
        />
      </Modal>
    </PageMotion>
  );
}
