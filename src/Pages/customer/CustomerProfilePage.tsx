import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AtSign,
  ChevronRight,
  Leaf,
  Mail,
  MapPin,
  Package,
  Plus,
  Repeat,
  UserRound,
} from "lucide-react";

import { getUser, getUserAddresses, type User, type UserAddress } from "../../api/users.api";
import { getUserId } from "../../api/auth.storage";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import Badge from "../../shared/ui/Badge";
import Card from "../../shared/ui/Card";
import { EmptyState, LoadingState } from "../../shared/ui/States";

export default function CustomerProfilePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const userId = getUserId();

      if (!userId) {
        setError("Kullanıcı bilgisi bulunamadı. Lütfen çıkış yapıp tekrar giriş yapın.");
        setLoading(false);
        return;
      }

      try {
        const userData = await getUser(userId);
        if (!active) return;
        setUser(userData);

        try {
          const addressData = await getUserAddresses();
          if (active) setAddresses(addressData);
        } catch (addressError) {
          console.error("Load addresses error:", addressError);
        }
      } catch (loadError) {
        console.error("Load profile error:", loadError);
        if (active) setError("Profil bilgileriniz yüklenemedi.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingState label="Profiliniz yükleniyor..." />;
  }

  if (error) {
    return (
      <EmptyState
        icon={<UserRound size={24} />}
        title="Profil bilgilerine ulaşılamadı"
        description={error}
        action={
          <Button variant="secondary" onClick={() => navigate("/customer")}>
            Ana Sayfaya Dön
          </Button>
        }
      />
    );
  }

  if (!user) return null;

  const initial = (user.fullName?.trim() || user.username || user.email).charAt(0).toUpperCase();

  const quickLinks = [
    {
      to: "/customer/orders",
      icon: Package,
      title: "Siparişlerim",
      description: "Siparişlerinizi ve durumlarını takip edin.",
      iconClass: "bg-info-soft text-info",
    },
    {
      to: "/customer/subscriptions",
      icon: Repeat,
      title: "Aboneliklerim",
      description: "Düzenli teslimat aboneliklerinizi yönetin.",
      iconClass: "bg-pine-50 text-pine-700",
    },
    {
      to: "/customer/health-profile",
      icon: Leaf,
      title: "Sağlık Profilim",
      description: "Beslenme tercihlerinizi ve alerjilerinizi yönetin.",
      iconClass: "bg-ok-soft text-ok",
    },
    {
      to: "/customer/address",
      icon: MapPin,
      title: "Adreslerim",
      description: "Teslimat adreslerinizi ekleyin ve düzenleyin.",
      iconClass: "bg-warn-soft text-warn",
    },
  ];

  const identityRows = [
    { icon: UserRound, label: "Ad Soyad", value: user.fullName || "Belirtilmemiş" },
    { icon: Mail, label: "E-posta", value: user.email, breakAll: true },
    { icon: AtSign, label: "Kullanıcı adı", value: user.username },
  ];

  return (
    <PageMotion className="mx-auto max-w-4xl space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-ink-muted">
        <button
          type="button"
          onClick={() => navigate("/customer")}
          className="transition-colors hover:text-pine-700"
        >
          Ana Sayfa
        </button>
        <ChevronRight size={14} />
        <span className="font-medium text-ink">Profilim</span>
      </nav>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Hesabım</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Kişisel bilgilerinizi ve teslimat adreslerinizi görüntüleyin.
        </p>
      </div>

      {/* Profile card */}
      <section className="overflow-hidden rounded-[20px] border border-line bg-paper shadow-soft">
        <div className="bg-pine-800 px-6 py-7 sm:px-8">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-paper text-2xl font-extrabold text-pine-700 shadow-soft">
              {initial}
            </span>
            <div className="min-w-0 text-white">
              <p className="text-xs font-medium text-pine-100">Pazora müşterisi</p>
              <h2 className="mt-1 truncate text-xl font-bold sm:text-2xl">
                {user.fullName || user.username}
              </h2>
              <p className="mt-1 truncate text-sm text-pine-50/90">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
          {identityRows.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.label}
                className={`flex items-start gap-3 rounded-[14px] border border-line bg-mist/60 p-4 ${
                  row.breakAll ? "sm:col-span-2" : ""
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-paper text-pine-600 shadow-soft">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-ink-faint">{row.label}</p>
                  <p
                    className={`mt-1 text-sm font-semibold text-ink ${
                      row.breakAll ? "break-all" : "break-words"
                    }`}
                  >
                    {row.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick links */}
      <section aria-label="Hesap işlemleri">
        <h2 className="text-lg font-bold tracking-tight text-ink">Hesabım</h2>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <button
                key={link.to}
                type="button"
                onClick={() => navigate(link.to)}
                className="group flex items-center gap-4 rounded-[16px] border border-line bg-paper p-5 text-left shadow-soft transition-all duration-150 hover:-translate-y-0.5 hover:border-pine-200 hover:shadow-raised"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] ${link.iconClass}`}
                >
                  <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-ink">{link.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-ink-muted">{link.description}</p>
                </div>
                <ChevronRight
                  size={18}
                  className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-1 group-hover:text-pine-600"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Saved addresses */}
      <Card
        title="Teslimat Adreslerim"
        description="Kayıtlı teslimat adreslerinizi görüntüleyin."
        actions={
          <Button icon={<Plus size={15} />} onClick={() => navigate("/customer/address")}>
            Adres Ekle
          </Button>
        }
      >
        <div className="p-5 sm:p-7">
          {addresses.length === 0 ? (
            <div className="rounded-[14px] border border-dashed border-line-strong bg-mist/60 px-5 py-10 text-center">
              <MapPin size={26} className="mx-auto text-ink-faint" />
              <h3 className="mt-3 text-sm font-bold text-ink">Henüz kayıtlı adresiniz yok</h3>
              <p className="mt-1 text-xs text-ink-muted">
                Siparişlerinizi kolaylaştırmak için bir teslimat adresi ekleyin.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {addresses.map((address) => (
                <article
                  key={address.id}
                  className="rounded-[14px] border border-line p-4 transition-colors hover:border-pine-200"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-pine-600">
                      <MapPin size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-ink">{address.title || "Adres"}</h3>
                        {address.isDefault && <Badge tone="pine">Varsayılan</Badge>}
                      </div>
                      <p className="mt-1 text-xs font-medium text-ink-soft">{address.fullName}</p>
                      <p className="mt-2 break-words text-xs leading-5 text-ink-muted">
                        {address.addressLine}, {address.neighborhood}, {address.street},{" "}
                        {address.buildingNumber}/{address.apartmentNumber}, {address.district},{" "}
                        {address.city} {address.postalCode}
                      </p>
                      <p className="mt-2 text-xs text-ink-muted tabular-nums">
                        {address.phoneNumber}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </Card>
    </PageMotion>
  );
}
