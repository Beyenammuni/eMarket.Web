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
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import { Input, Textarea } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";
import { getApiErrorMessage } from "../../shared/lib/api-error";

const FIELD_CLASS =
  "h-10.5 w-full rounded-[10px] border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10";
const LABEL_CLASS = "mb-1.5 block text-[13px] font-semibold text-ink-soft";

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
  const [formError, setFormError] = useState("");

  function handleGetLocation() {
    if (!navigator.geolocation) {
      setFormError("Tarayıcınız konum bilgisini desteklemiyor.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
      },
      () => {
        setFormError("Konumunuz alınamadı. Lütfen konum izni verin.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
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
      setFormError("Lütfen tüm adres bilgilerini doldurun.");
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
      setFormError("");

      // Save the address first
      await createUserAddress(request);

      // If opened from the profile page, only save the address
      if (!businessId) {
        navigate("/customer/profile", { replace: true });
        return;
      }

      // If opened from the subscription flow, create the subscription
      const items = Object.entries(selectedSubscriptionProducts ?? {}).map(
        ([productId, quantity]) => ({
          productId,
          quantity: Number(quantity),
        }),
      );

      if (
        deliveryDay === undefined ||
        deliveryDay === null ||
        !firstDeliveryDate ||
        items.length === 0
      ) {
        setFormError(
          "Adres kaydedildi ancak abonelik bilgileri eksik. Lütfen abonelik işlemini tekrar başlatın.",
        );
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

      const subscription = await createSubscription(subscriptionRequest);

      sessionStorage.setItem("subscriptionId", subscription.id);
      navigate("/subscription/checkout");
    } catch (error) {
      console.error("Save address or create subscription error:", error);
      setFormError(
        getApiErrorMessage(
          error,
          businessId
            ? "Adres veya abonelik işlemi sırasında bir hata oluştu. Lütfen tekrar kontrol edin."
            : "Adres kaydedilirken bir hata oluştu.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageMotion className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={17} />
        Geri
      </button>

      <div className="overflow-hidden rounded-[20px] border border-line bg-paper shadow-soft">
        <div className="border-b border-line px-6 py-6 sm:px-8">
          <h1 className="text-xl font-bold tracking-tight text-ink">Yeni Adres Ekle</h1>
          <p className="mt-1 text-[13px] text-ink-muted">
            {businessId
              ? "Aboneliğiniz için teslimat adresinizi ekleyin."
              : "Teslimatlarınızda kullanmak için yeni bir adres kaydedin."}
          </p>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          {/* Address title */}
          <Input
            label="Adres Başlığı"
            value={addressTitle}
            onChange={(event) => setAddressTitle(event.target.value)}
            placeholder="Örn. Ev, İş"
          />

          {/* Location */}
          <div>
            <button
              type="button"
              onClick={handleGetLocation}
              className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-pine-200 bg-pine-50 px-4 py-3 text-sm font-semibold text-pine-700 transition-colors hover:bg-pine-100"
            >
              <MapPin size={17} />
              {latitude !== null && longitude !== null
                ? "Konum Alındı ✓"
                : "Konumumu Belirle"}
            </button>
          </div>

          {/* Personal info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className={LABEL_CLASS}>
                Ad Soyad
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label htmlFor="phoneNumber" className={LABEL_CLASS}>
                Telefon
              </label>
              <div className="flex">
                <span className="flex h-10.5 items-center rounded-l-[10px] border border-r-0 border-line bg-mist px-3 text-sm text-ink-muted">
                  +90
                </span>
                <input
                  id="phoneNumber"
                  type="tel"
                  value={phoneNumber}
                  onChange={(event) =>
                    setPhoneNumber(event.target.value.replace(/\D/g, ""))
                  }
                  placeholder="5xxxxxxxxx"
                  maxLength={10}
                  className="h-10.5 w-full rounded-r-[10px] border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
                />
              </div>
            </div>
          </div>

          {/* Address line */}
          <Textarea
            label="Açık Adres"
            value={addressLine}
            onChange={(event) => setAddressLine(event.target.value)}
            rows={3}
          />

          {/* Map */}
          <div>
            <div className="mb-2">
              <span className="text-[13px] font-semibold text-ink-soft">Teslimat Konumu</span>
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

          {/* City / District / Postal */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="city" className={LABEL_CLASS}>Şehir</label>
              <input id="city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className={FIELD_CLASS} />
            </div>
            <div>
              <label htmlFor="district" className={LABEL_CLASS}>İlçe</label>
              <input id="district" type="text" value={district} onChange={(e) => setDistrict(e.target.value)} className={FIELD_CLASS} />
            </div>
            <div>
              <label htmlFor="postalCode" className={LABEL_CLASS}>Posta Kodu</label>
              <input id="postalCode" type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className={FIELD_CLASS} />
            </div>
          </div>

          {/* Neighborhood / Street */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="neighborhood" className={LABEL_CLASS}>Mahalle</label>
              <input id="neighborhood" type="text" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} className={FIELD_CLASS} />
            </div>
            <div>
              <label htmlFor="street" className={LABEL_CLASS}>Sokak / Cadde</label>
              <input id="street" type="text" value={street} onChange={(e) => setStreet(e.target.value)} className={FIELD_CLASS} />
            </div>
          </div>

          {/* Building / Apartment */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="buildingNumber" className={LABEL_CLASS}>Bina No</label>
              <input id="buildingNumber" type="text" value={buildingNumber} onChange={(e) => setBuildingNumber(e.target.value)} className={FIELD_CLASS} />
            </div>
            <div>
              <label htmlFor="apartmentNumber" className={LABEL_CLASS}>Daire No</label>
              <input id="apartmentNumber" type="text" value={apartmentNumber} onChange={(e) => setApartmentNumber(e.target.value)} className={FIELD_CLASS} />
            </div>
          </div>

          {formError && <Banner tone="danger">{formError}</Banner>}

          {/* Continue */}
          <div className="flex justify-end border-t border-line pt-5">
            <Button size="lg" onClick={() => void handleSaveAddress()} loading={loading}>
              {loading
                ? "Kaydediliyor..."
                : businessId
                  ? "Adresi Kaydet ve Devam Et"
                  : "Adresi Kaydet"}
            </Button>
          </div>
        </div>
      </div>
    </PageMotion>
  );
}
