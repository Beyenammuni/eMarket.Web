import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import { useState } from "react";
import {
  createUserAddress,
  type CreateUserAddressRequest,
} from "../../api/users.api";

import {
  createSubscription,
  type CreateSubscriptionRequest,
} from "../../api/subscriptions.api";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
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
export default function CustomerAddressPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    businessId,
    selectedSubscriptionProducts,
    deliveryDay,
    firstDeliveryDate,
  } = location.state || {};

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

  const [loading, setLoading] = useState(false);

  function handleGetLocation() {
    if (!navigator.geolocation) {
      alert("Tarayıcınız konum bilgisini desteklemiyor.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
      },
      () => {
        alert("Konumunuz alınamadı. Lütfen konum izni verin.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }

  async function handleSaveAddress() {
    if (
      !fullName ||
      !phoneNumber ||
      !addressLine ||
      !city ||
      !district ||
      !postalCode ||
      !neighborhood ||
      !street ||
      !buildingNumber ||
      !apartmentNumber
    ) {
      alert("Lütfen tüm adres bilgilerini doldurun.");
      return;
    }

    const request: CreateUserAddressRequest = {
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
      isDefault: false,
    };

   try {
  setLoading(true);

  // Save the address first
  await createUserAddress(request);

  // If opened from the profile page, only save the address
  if (!businessId) {
    navigate("/customer/profile", { replace: true });
    return;
  }

  // If opened from the subscription flow, create the subscription
  const items = Object.entries(
    selectedSubscriptionProducts ?? {}
  ).map(([productId, quantity]) => ({
    productId,
    quantity: Number(quantity),
  }));

  if (
    deliveryDay === undefined ||
    deliveryDay === null ||
    !firstDeliveryDate ||
    items.length === 0
  ) {
    alert(
      "Adres kaydedildi ancak abonelik bilgileri eksik. Lütfen abonelik işlemini tekrar başlatın."
    );

    navigate("/customer/profile", { replace: true });
    return;
  }

  const subscriptionRequest: CreateSubscriptionRequest = {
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

  const subscription = await createSubscription(
    subscriptionRequest
  );

  sessionStorage.setItem(
    "subscriptionId",
    subscription.id
  );

  navigate("/subscription/checkout");
} catch (error) {
  console.error(
    "Save address or create subscription error:",
    error
  );

  alert(
    businessId
      ? "Adres veya abonelik işlemi sırasında bir hata oluştu. Lütfen tekrar kontrol edin."
      : "Adres kaydedilirken bir hata oluştu."
  );
} finally {
  setLoading(false);
}
  }

  return (
    <div className="pazora-address-page min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Geri
        </button>

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-6">
            <h1 className="text-xl font-semibold text-gray-900">
              Yeni Adres Ekle
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {businessId
  ? "Aboneliğiniz için teslimat adresinizi ekleyin."
  : "Teslimatlarınızda kullanmak için yeni bir adres kaydedin."}
            </p>
          </div>

          <div className="space-y-6 p-6">
            {/* Address Title */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Adres Başlığı
              </label>

              <input
                type="text"
                value={addressTitle}
                onChange={(e) => setAddressTitle(e.target.value)}
                placeholder="Örn. Ev, İş"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Location */}
            <div>
              <button
                type="button"
                onClick={handleGetLocation}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100"
              >
                <MapPin size={18} />

                {latitude !== null && longitude !== null
                  ? "Konum Alındı ✓"
                  : "Konumumu Belirle"}
              </button>
            </div>

            {/* Personal Information */}
            <div className="grid gap-4 sm:grid-cols-2">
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

                <div className="flex">
  <div className="flex items-center rounded-l-xl border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-600">
    +90
  </div>

  <input
    type="tel"
    value={phoneNumber}
    onChange={(e) =>
      setPhoneNumber(e.target.value.replace(/\D/g, ""))
    }
    placeholder="5xxxxxxxxx"
    maxLength={10}
    className="w-full rounded-r-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
  />
</div>
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Açık Adres
              </label>

              <textarea
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>
{/* Delivery Location */}
<div>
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

  {latitude !== null && longitude !== null && (
    <div className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700">
      Konum seçildi
    </div>
  )}
</div>
            {/* City / District / Postal Code */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Şehir
                </label>

                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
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
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />
              </div>
            </div>

            {/* Neighborhood / Street */}
            <div className="grid gap-4 sm:grid-cols-2">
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
            </div>

            {/* Building / Apartment */}
            <div className="grid gap-4 sm:grid-cols-2">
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
            </div>

            {/* Continue */}
            <div className="flex justify-end border-t border-gray-200 pt-5">
              <button
                type="button"
                onClick={handleSaveAddress}
                disabled={loading}
                className="rounded-xl  bg-green-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
  ? "Kaydediliyor..."
  : businessId
    ? "Adresi Kaydet ve Devam Et"
    : "Adresi Kaydet"}
              </button>
            </div>
          </div>
        </div>
      </div>
      
    </div>
    
  );
}