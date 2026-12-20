import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  AtSign,
  MapPin,
  Plus,
  Package,
  Repeat,
  ChevronRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  getUser,
  getUserAddresses,
  type User,
  type UserAddress,
} from "../../api/users.api";

import { getUserId } from "../../api/auth.storage";

export default function CustomerProfilePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const userId = getUserId();

      if (!userId) {
        setError(
          "Kullanıcı bilgisi bulunamadı. Lütfen çıkış yapıp tekrar giriş yapın."
        );
        setLoading(false);
        return;
      }

      try {
        setError("");

        const userData = await getUser(userId);
        setUser(userData);

        try {
          const addressData = await getUserAddresses();
          setAddresses(addressData);
        } catch (addressError) {
          console.error("Load addresses error:", addressError);
        }
      } catch (loadError) {
        console.error("Load profile error:", loadError);
        setError("Profil bilgileriniz yüklenemedi.");
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-green-600"
          />
          <p className="mt-3 text-sm text-gray-500">
            Profiliniz yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <AlertCircle
          size={32}
          className="mx-auto text-red-500"
        />

        <h1 className="mt-4 text-lg font-bold text-gray-900">
          Profil bilgilerine ulaşılamadı
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          {error}
        </p>

        <button
          type="button"
          onClick={() => navigate("/customer")}
          className="mt-5 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  if (!user) return null;

  const initial = (
    user.fullName?.trim() ||
    user.username ||
    user.email
  )
    .charAt(0)
    .toUpperCase();

  return (
    <div className="pazora-customer-profile space-y-7">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <button
          type="button"
          onClick={() => navigate("/customer")}
          className="transition hover:text-green-600"
        >
          Ana Sayfa
        </button>

        <ChevronRight size={15} />

        <span className="font-medium text-gray-900">
          Profilim
        </span>
      </div>

      {/* Heading */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Hesabım
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Kişisel bilgilerinizi ve teslimat adreslerinizi görüntüleyin.
        </p>
      </div>

      {/* Profile card */}
      <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
        <div className="bg-linear-to-r from-green-600 to-emerald-600 px-6 py-7 sm:px-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl font-extrabold text-green-700 shadow-sm">
              {initial}
            </div>

            <div className="min-w-0 text-white">
              <p className="text-xs font-medium text-green-100">
                eMarket müşterisi
              </p>

              <h2 className="mt-1 truncate text-xl font-bold sm:text-2xl">
                {user.fullName || user.username}
              </h2>

              <p className="mt-1 truncate text-sm text-green-50">
                {user.email}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
          <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
              <UserRound size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-gray-400">
                Ad Soyad
              </p>

              <p className="mt-1 wrap-break-word text-sm font-semibold text-gray-900">
                {user.fullName || "Belirtilmemiş"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
              <Mail size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-gray-400">
                E-posta
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-gray-900">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:col-span-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
              <AtSign size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-gray-400">
                Kullanıcı adı
              </p>

              <p className="mt-1 wrap-break-word text-sm font-semibold text-gray-900">
                {user.username}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick links */}
      <section>
        <h2 className="text-lg font-bold text-gray-900">
          Hesabım
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate("/customer/orders")}
            className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:border-green-200 hover:shadow-md"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-gray-900">
                Siparişlerim
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Siparişlerinizi ve durumlarını takip edin.
              </p>
            </div>

            <ChevronRight
              size={19}
              className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-600"
            />
          </button>

          <button
            type="button"
            onClick={() => navigate("/customer/subscriptions")}
            className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:border-green-200 hover:shadow-md"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Repeat size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-gray-900">
                Aboneliklerim
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Düzenli teslimat aboneliklerinizi yönetin.
              </p>
            </div>

            <ChevronRight
              size={19}
              className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-600"
            />
          </button>
        </div>
      </section>

      {/* Saved addresses */}
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <MapPin size={20} className="text-green-600" />

              <h2 className="text-lg font-bold text-gray-900">
                Teslimat Adreslerim
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              Kayıtlı teslimat adreslerinizi görüntüleyin.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/customer/address")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <Plus size={17} />
            Adres Ekle
          </button>
        </div>

        {addresses.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center">
            <MapPin
              size={28}
              className="mx-auto text-gray-400"
            />

            <h3 className="mt-3 text-sm font-bold text-gray-900">
              Henüz kayıtlı adresiniz yok
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Siparişlerinizi kolaylaştırmak için bir teslimat adresi ekleyin.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address.id}
                className="rounded-2xl border border-gray-200 p-4 transition hover:border-green-200"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                    <MapPin size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-gray-900">
                        {address.title || "Adres"}
                      </h3>

                      {address.isDefault && (
                        <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">
                          Varsayılan
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs font-medium text-gray-700">
                      {address.fullName}
                    </p>

                    <p className="mt-2 wrap-break-word text-xs leading-5 text-gray-500">
                      {address.addressLine}, {address.neighborhood},{" "}
                      {address.street}, {address.buildingNumber}/
                      {address.apartmentNumber}, {address.district},{" "}
                      {address.city} {address.postalCode}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      {address.phoneNumber}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}