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
    iconUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  return (
    <Marker
      position={[latitude, longitude]}
      icon={markerIcon}
    />
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    items,
    totalItems,
    totalPrice,
  } = useCart();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] =
    useState<string | null>(null);

  const [showNewAddress, setShowNewAddress] = useState(false);

  const [addressTitle, setAddressTitle] = useState("Ev");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [street, setStreet] = useState("");
  const [buildingNumber, setBuildingNumber] = useState("");
  const [apartmentNumber, setApartmentNumber] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [loadingAddresses, setLoadingAddresses] =
    useState(true);
  const [creatingAddress, setCreatingAddress] =
    useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [error, setError] = useState("");
const [showIdentityModal, setShowIdentityModal] = useState(false);
const [identityNumber, setIdentityNumber] = useState("");
const [identityError, setIdentityError] = useState("");
const [savingIdentity, setSavingIdentity] = useState(false);
const [pendingPaymentOrderId, setPendingPaymentOrderId] =
  useState<string | null>(null);
  const [orderSuccess] = useState<{
    id: string;
    totalAmount: number;
  } | null>(null);

  const shippingFee = 0;

  const grandTotal = useMemo(
    () => totalPrice + shippingFee,
    [totalPrice]
  );

  useEffect(() => {
    async function loadAddresses() {
      try {
        setLoadingAddresses(true);

        const result = await getUserAddresses();

        setAddresses(result);

        const defaultAddress =
          result.find((address) => address.isDefault) ??
          result[0];

        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
        } else {
          setShowNewAddress(true);
        }
      } catch (err) {
        console.error("Load addresses error:", err);
        setShowNewAddress(true);
      } finally {
        setLoadingAddresses(false);
      }
    }

    loadAddresses();
  }, []);

  function formatPrice(value: number) {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(value);
  }

  function resetAddressForm() {
    setAddressTitle("Ev");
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

  function selectAddress(address: UserAddress) {
    setSelectedAddressId(address.id);
    setShowNewAddress(false);
    setError("");
  }

  function validateAddress() {
    if (!fullName.trim()) return "Ad Soyad zorunludur.";
    if (!phoneNumber.trim()) return "Telefon numarası zorunludur.";
    if (!addressLine.trim()) return "Adres zorunludur.";
    if (!city.trim()) return "Şehir zorunludur.";
    if (!district.trim()) return "İlçe zorunludur.";
    if (!postalCode.trim()) return "Posta kodu zorunludur.";
    if (!neighborhood.trim()) return "Mahalle zorunludur.";
    if (!street.trim()) return "Sokak zorunludur.";
    if (!buildingNumber.trim())
      return "Bina numarası zorunludur.";
    if (!apartmentNumber.trim())
      return "Daire numarası zorunludur.";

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
        title: addressTitle.trim() || "Ev",
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        addressLine: addressLine.trim(),
        city: city.trim(),
        district: district.trim(),
        postalCode: postalCode.trim(),
        neighborhood: neighborhood.trim(),
        street: street.trim(),
        buildingNumber: buildingNumber.trim(),
        apartmentNumber: apartmentNumber.trim(),
        latitude,
        longitude,
        isDefault: addresses.length === 0,
      };

      await createUserAddress(newAddressData);

      const refreshedAddresses =
        await getUserAddresses();

      setAddresses(refreshedAddresses);

      const savedAddress =
        refreshedAddresses.find(
          (address) =>
            address.fullName === newAddressData.fullName &&
            address.phoneNumber ===
              newAddressData.phoneNumber &&
            address.addressLine ===
              newAddressData.addressLine
        ) ??
        refreshedAddresses.find(
          (address) => address.isDefault
        ) ??
        refreshedAddresses[
          refreshedAddresses.length - 1
        ];

      if (!savedAddress) {
        setError(
          "Adres kaydedildi ancak adres bilgileri alınamadı."
        );
        return null;
      }

      setSelectedAddressId(savedAddress.id);
      setShowNewAddress(false);
      resetAddressForm();

      return savedAddress;
    } catch (err) {
      console.error("Save address error:", err);
      setError("Adres kaydedilirken bir hata oluştu.");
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

    await setCustomerIdentityNumber({
      identityNumber: value,
    });

    const payment = await createOrderPayment(
      pendingPaymentOrderId,
      `${window.location.origin}/customer/payment-result`
    );

    window.location.href = payment.paymentUrl;
  } catch (err: any) {
    console.error("Save identity or payment error:", err);

    const response = err?.response?.data;

    setIdentityError(
      response?.detail ||
      response?.message ||
      "Kimlik numarası kaydedilirken veya ödeme başlatılırken bir hata oluştu."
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

    if (!savedAddress) {
      return;
    }

    address = savedAddress;
  } else {
    address = addresses.find(
      (item) => item.id === selectedAddressId
    );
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
      `${window.location.origin}/customer/payment-result`
    );

    window.location.href = payment.paymentUrl;

  } catch (err: any) {
    console.error("Create order error:", err);

    const response = err?.response?.data;
    const errorCode = response?.errorCode;

    if (
      errorCode === "Payment.CustomerIdentityRequired" &&
      orderId
    ) {
      setPendingPaymentOrderId(orderId);
      setShowIdentityModal(true);
      return;
    }

    const errorMessages: Record<string, string> = {
      "Order.MultipleBusinesses":
        "Sepetinizde farklı mağazalara ait ürünler var. Lütfen siparişinizi tek bir mağazanın ürünleriyle oluşturun.",

      "Order.BusinessNotAvailable":
        "Bu mağaza şu anda sipariş kabul edemiyor. Lütfen daha sonra tekrar deneyin.",

      "Order.InsufficientStock":
        "Sepetinizdeki bazı ürünler yeterli stokta bulunmuyor.",

      "Order.ProductNotAvailable":
        "Sepetinizdeki bazı ürünler şu anda satışta değil.",

      "Order.EmptyOrder":
        "Sepetiniz boş.",

      "Order.MixedCurrencies":
        "Farklı para birimlerindeki ürünler tek bir ödemede birleştirilemez.",

      "Order.CartNotFound":
        "Aktif sepetiniz bulunamadı. Lütfen sayfayı yenileyin.",
    };

    const message =
      errorMessages[errorCode] ||
      response?.detail ||
      response?.message ||
      response?.error?.message ||
      "Sipariş oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.";

    setError(message);

  } finally {
    setOrderLoading(false);
  }
}


  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-xl">
          <div className="border border-gray-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <Check className="h-8 w-8 text-green-600" />
            </div>

            <h1 className="text-2xl font-semibold text-gray-900">
              Siparişiniz oluşturuldu
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Siparişiniz başarıyla alındı.
            </p>

            <div className="mt-6 border border-gray-200 bg-gray-50 p-4 text-left">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Sipariş No
                </span>

                <span className="font-medium text-gray-900">
                  {orderSuccess.id}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Toplam
                </span>

                <span className="font-semibold text-green-600">
                  {formatPrice(orderSuccess.totalAmount)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/customer/orders")}
                className="flex-1 border cursor-pointer border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Siparişlerim
              </button>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex-1 cursor-pointer bg-green-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-green-700"
              >
                Alışverişe Devam Et
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-xl">
          <div className="border border-gray-200 bg-white p-10 text-center shadow-sm">
            <ShoppingBag className="mx-auto h-12 w-12 text-gray-300" />

            <h1 className="mt-4 text-xl font-semibold text-gray-900">
              Sepetiniz boş
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Checkout için sepetinizde en az bir ürün
              olmalıdır.
            </p>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-6 cursor-pointer bg-green-600 px-5 py-3 text-sm font-medium text-white hover:bg-green-700"
            >
              Alışverişe Başla
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 cursor-pointer flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Sepete Dön
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            Siparişi Tamamla
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Teslimat adresinizi seçin ve siparişinizi
            tamamlayın.
          </p>
        </div>

        {error && (
          <div className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            {/* Address */}
            <section className="border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-200 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900">
                      Teslimat Adresi
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      Siparişiniz bu adrese teslim edilecektir.
                    </p>
                  </div>

                  <MapPin className="h-5 w-5 text-green-600" />
                </div>
              </div>

              <div className="p-5">
                {loadingAddresses ? (
                  <div className="py-8 text-center text-sm text-gray-500">
                    Adresler yükleniyor...
                  </div>
                ) : (
                  <>
                    {addresses.length > 0 &&
                      !showNewAddress && (
                        <div className="space-y-3">
                          {addresses.map((address) => (
                            <button
                              key={address.id}
                              type="button"
                              onClick={() =>
                                selectAddress(address)
                              }
                              className={`w-full cursor-pointer border p-4 text-left transition ${
                                selectedAddressId ===
                                address.id
                                  ? "border-green-600 bg-green-50"
                                  : "border-gray-200 hover:border-gray-300"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div
                                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                    selectedAddressId ===
                                    address.id
                                      ? "border-green-600 bg-green-600"
                                      : "border-gray-300"
                                  }`}
                                >
                                  {selectedAddressId ===
                                    address.id && (
                                    <Check className="h-3 w-3 text-white" />
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-3">
                                    <span className="font-medium text-gray-900">
                                      {address.title}
                                    </span>

                                    {address.isDefault && (
                                      <span className="text-xs font-medium text-green-600">
                                        Varsayılan
                                      </span>
                                    )}
                                  </div>

                                  <p className="mt-1 text-sm text-gray-700">
                                    {address.fullName}
                                  </p>

                                  <p className="mt-1 text-sm leading-5 text-gray-500">
                                    {address.addressLine},{" "}
                                    {address.neighborhood},{" "}
                                    {address.street},{" "}
                                    {address.buildingNumber}/
                                    {address.apartmentNumber}
                                    <br />
                                    {address.district}/
                                    {address.city}{" "}
                                    {address.postalCode}
                                  </p>

                                  <p className="mt-2 text-xs text-gray-400">
                                    {address.phoneNumber}
                                  </p>
                                </div>
                              </div>
                            </button>
                          ))}

                          <button
                            type="button"
                            onClick={() => {
                              resetAddressForm();
                              setShowNewAddress(true);
                              setError("");
                            }}
                            className="flex cursor-pointer w-full items-center justify-center gap-2 border border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-600 hover:border-green-500 hover:text-green-600"
                          >
                            <Plus className="h-4 w-4" />
                            Yeni Adres Ekle
                          </button>
                        </div>
                      )}

                    {showNewAddress && (
                      <div>
                        <div className="mb-5 flex items-center justify-between">
                          <h3 className="font-medium text-gray-900">
                            Yeni Adres
                          </h3>

                          {addresses.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowNewAddress(false);
                                setError("");
                              }}
                              className="text-sm cursor-pointer text-gray-500 hover:text-gray-900"
                            >
                              Kayıtlı Adresler
                            </button>
                          )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <InputField
                            label="Adres Başlığı"
                            value={addressTitle}
                            onChange={setAddressTitle}
                            placeholder="Ev"
                          />

                          <InputField
                            label="Ad Soyad"
                            value={fullName}
                            onChange={setFullName}
                            placeholder="Ad Soyad"
                          />

                          <InputField
                            label="Telefon"
                            value={phoneNumber}
                            onChange={setPhoneNumber}
                            placeholder="05XX XXX XX XX"
                          />

                          <InputField
                            label="Şehir"
                            value={city}
                            onChange={setCity}
                            placeholder="İstanbul"
                          />

                          <InputField
                            label="İlçe"
                            value={district}
                            onChange={setDistrict}
                            placeholder="Kadıköy"
                          />

                          <InputField
                            label="Posta Kodu"
                            value={postalCode}
                            onChange={setPostalCode}
                            placeholder="34000"
                          />

                          <InputField
                            label="Mahalle"
                            value={neighborhood}
                            onChange={setNeighborhood}
                            placeholder="Mahalle"
                          />

                          <InputField
                            label="Sokak"
                            value={street}
                            onChange={setStreet}
                            placeholder="Sokak"
                          />

                          <InputField
                            label="Bina No"
                            value={buildingNumber}
                            onChange={setBuildingNumber}
                            placeholder="10"
                          />

                          <InputField
                            label="Daire No"
                            value={apartmentNumber}
                            onChange={setApartmentNumber}
                            placeholder="5"
                          />

                          <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-gray-700">
                              Açık Adres
                            </label>

                            <textarea
                              value={addressLine}
                              onChange={(e) =>
                                setAddressLine(
                                  e.target.value
                                )
                              }
                              rows={3}
                              placeholder="Cadde, bina ve diğer adres detayları..."
                              className="w-full border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-green-500 focus:ring-1 focus:ring-green-500"
                            />
                          </div>
                                                    {/* Delivery Location */}
                          <div className="sm:col-span-2">
                            <div className="mb-3">
                              <label className="block text-sm font-medium text-gray-700">
                                Teslimat Konumu
                              </label>

                              <p className="mt-1 text-xs text-gray-500">
                                Harita üzerinde teslimat konumunuzu seçin.
                              </p>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-gray-200">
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

                            {latitude !== null &&
                              longitude !== null && (
                                <div className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700">
                                  Konum seçildi
                                </div>
                              )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={creatingAddress}
                          onClick={saveNewAddress}
                          className="mt-5 cursor-pointer bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {creatingAddress
                            ? "Kaydediliyor..."
                            : "Adresi Kaydet"}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>

            {/* Payment */}
            <section className="border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
                <CreditCard className="h-5 w-5 text-green-600" />

                <div>
                  <h2 className="font-semibold text-gray-900">
                    Ödeme
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Ödeme işlemi mevcut ödeme altyapısı üzerinden
                    gerçekleştirilecektir.
                  </p>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-3 border border-gray-200 bg-gray-50 p-4">
                  <div className="flex h-10 w-10 items-center justify-center bg-white">
                    <CreditCard className="h-5 w-5 text-gray-600" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Online Ödeme
                    </p>

                    <p className="mt-0.5 text-xs text-gray-500">
                      Güvenli ödeme ile siparişinizi tamamlayın.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Summary */}
          <aside className="h-fit border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 px-5 py-4">
              <h2 className="font-semibold text-gray-900">
                Sipariş Özeti
              </h2>
            </div>

            <div className="p-5">
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-3"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden border border-gray-200 bg-gray-50">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ShoppingBag className="h-5 w-5 text-gray-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {item.quantity} ×{" "}
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <span className="text-sm font-medium text-gray-900">
                      {formatPrice(
                        item.price * item.quantity
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <div className="my-5 border-t border-gray-200" />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Ürünler ({totalItems})
                  </span>

                  <span className="font-medium text-gray-900">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">
                    Kargo
                  </span>

                  <span className="font-medium text-gray-900">
                    {shippingFee === 0
                      ? "Ücretsiz"
                      : formatPrice(shippingFee)}
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-gray-200" />

              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-900">
                  Toplam
                </span>

                <span className="text-xl font-semibold text-green-600">
                  {formatPrice(grandTotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCreateOrder}
                disabled={
                  orderLoading ||
                  loadingAddresses ||
                  creatingAddress
                }
                className="mt-6 w-full cursor-pointer bg-green-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {orderLoading
                  ? "Sipariş Oluşturuluyor..."
                  : "Siparişi Tamamla"}
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-gray-400">
                Siparişi tamamlayarak verdiğiniz bilgilerin
                doğruluğunu onaylamış olursunuz.
              </p>
            </div>
          </aside>
        </div>
         </div>

      {/* Customer Identity Modal */}
      {showIdentityModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border border-gray-200 bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-gray-900">
              Kimlik Bilgisi Gerekli
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Ödeme işlemine devam etmek için T.C. Kimlik Numaranızı girin.
              Bilginiz şifrelenerek hesabınıza kaydedilecektir.
            </p>

            <label className="mb-2 mt-5 block text-sm font-medium text-gray-700">
              T.C. Kimlik Numarası
            </label>

            <input
              type="text"
              inputMode="numeric"
              maxLength={11}
              value={identityNumber}
              onChange={(e) => {
                setIdentityNumber(e.target.value.replace(/\D/g, "").slice(0, 11));
                setIdentityError("");
              }}
              placeholder="11 haneli kimlik numaranız"
              className="w-full border border-gray-300 px-3 py-3 text-sm outline-none focus:border-green-600"
            />

            {identityError && (
              <p className="mt-2 text-sm text-red-600">{identityError}</p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={savingIdentity}
                onClick={() => setShowIdentityModal(false)}
                className="flex-1 border border-gray-300 px-4 py-3 text-sm"
              >
                Vazgeç
              </button>

              <button
                type="button"
                disabled={savingIdentity || identityNumber.length !== 11}
                onClick={handleSaveIdentityAndPay}
                className="flex-1 bg-green-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingIdentity ? "Kaydediliyor..." : "Kaydet ve Öde"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-green-500 focus:ring-1 focus:ring-green-500"
      />
    </div>
  );
}
