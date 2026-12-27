import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import StorefrontFooter from "./StorefrontFooter";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
   ChevronRight,
  Home,
  Store,
  Package,
  Repeat,
  MapPin,
  LogOut,
  ChevronDown,
  Check,
  Leaf,
   Plus,
    LoaderCircle,
    Bell,
    CheckCheck,
} from "lucide-react";

import { apiClient } from "../../api/client";
import {
  getNotificationsConnection,
  startNotificationsConnection,
  stopNotificationsConnection,
} from "../../api/notifications.connection";
import {
  getUserAddresses,
  type UserAddress,
} from "../../api/users.api";
import { useAuth } from "../../auth/AuthContext";
import { useCart } from "../../context/CartContext";
import PazoraLogo from "../brand/PazoraLogo";
const navItems = [
  {
    to: "/customer",
    label: "Ana Sayfa",
    icon: Home,
  },
  {
    to: "/customer/businesses",
    label: "Mağazalar",
    icon: Store,
  },
  {
    to: "/customer/search",
    label: "Ürün Ara",
    icon: Search,
  },
  {
    to: "/customer/smart-shopping",
    label: "Akıllı Alışveriş",
    icon: Search,
  },
  {
    to: "/customer/cart",
    label: "Sepetim",
    icon: ShoppingCart,
  },
  {
    to: "/customer/wishlist",
    label: "Favorilerim",
    icon: Heart,
  },
  {
  to: "/customer/orders",
  label: "Siparişlerim",
  icon: Package,
},
];

const futureItems = [
  {
    to: "/customer/subscriptions",
    label: "Aboneliklerim",
    icon: Repeat,
  },
  
];
interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: number;
  targetUrl: string | null;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;
}

interface NotificationsResponse {
  unreadCount: number;
  totalCount: number;
  page: number;
  pageSize: number;
  items: NotificationItem[];
}
export default function CustomerLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();
const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
const [addressPickerOpen, setAddressPickerOpen] = useState(false);
const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null);
const [draftAddress, setDraftAddress] = useState<UserAddress | null>(null);
const [addressesLoading, setAddressesLoading] = useState(false);
const [addressError, setAddressError] = useState("");
const [search, setSearch] = useState("");
const [notificationOpen, setNotificationOpen] = useState(false);
const [notifications, setNotifications] = useState<NotificationItem[]>([]);
const [unreadCount, setUnreadCount] = useState(0);
const [loadingNotifications, setLoadingNotifications] = useState(false);
const [markingAll, setMarkingAll] = useState(false);

const notificationRef = useRef<HTMLDivElement>(null);
const fetchNotifications = async () => {
  setLoadingNotifications(true);

  try {
    const response = await apiClient.get<NotificationsResponse>(
      "/api/notifications",
      {
        params: { page: 1, pageSize: 10 },
      }
    );

    setNotifications(response.data.items);
    setUnreadCount(response.data.unreadCount);
  } catch (error) {
    console.error("Failed to load notifications:", error);
  } finally {
    setLoadingNotifications(false);
  }
};
useEffect(() => {
  void fetchNotifications();
}, []);
useEffect(() => {
  let active = true;

  const connection = getNotificationsConnection();

  const handleNotificationReceived = (
    notification: NotificationItem
  ) => {
    if (!active) return;

    setNotifications((current) => {
      if (current.some((item) => item.id === notification.id)) {
        return current;
      }

      return [notification, ...current].slice(0, 10);
    });

    if (!notification.isRead) {
      setUnreadCount((count) => count + 1);
    }
  };

  connection.on("NotificationReceived", handleNotificationReceived);

  startNotificationsConnection().catch((error) => {
    console.error("SignalR connection failed:", error);
  });

  return () => {
    active = false;
    connection.off("NotificationReceived", handleNotificationReceived);
    void stopNotificationsConnection();
  };
}, []);
const handleNotificationClick = async (
  notification: NotificationItem
) => {
  try {
    if (!notification.isRead) {
      await apiClient.patch(
        `/api/notifications/${notification.id}/read`
      );

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    }

    setNotificationOpen(false);

    if (
      notification.targetUrl &&
      notification.targetUrl.startsWith("/")
    ) {
      navigate(notification.targetUrl);
    }
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
  }
};

const handleMarkAllAsRead = async () => {
  if (unreadCount === 0 || markingAll) return;

  setMarkingAll(true);

  try {
    await apiClient.patch("/api/notifications/read-all");

    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        isRead: true,
        readAt: item.readAt ?? new Date().toISOString(),
      }))
    );

    setUnreadCount(0);
  } catch (error) {
    console.error("Failed to mark all as read:", error);
  } finally {
    setMarkingAll(false);
  }
};
useEffect(() => {
  async function loadSelectedAddress() {
    try {
      const addresses = await getUserAddresses();
      setSavedAddresses(addresses);

      const savedAddressId = localStorage.getItem(
        "pazora_selected_address_id"
      );

      const address =
        addresses.find((item) => item.id === savedAddressId) ??
        addresses.find((item) => item.isDefault) ??
        addresses[0] ??
        null;

      setSelectedAddress(address);
      setDraftAddress(address);
    } catch {
      // Adresler yüklenemezse sayfa normal çalışmaya devam eder.
    }
  }

  loadSelectedAddress();
}, []);
function handleLogout() {
  logout();
  navigate("/login", { replace: true });
}

function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const query = search.trim();
  navigate(
    query
      ? `/customer/search?q=${encodeURIComponent(query)}`
      : "/customer/search"
  );
}

async function openAddressPicker() {
  setAddressPickerOpen(true);
  setAddressError("");
  setAddressesLoading(true);

  try {
    const addresses = await getUserAddresses();
    setSavedAddresses(addresses);
    setDraftAddress(
      addresses.find((address) => address.id === selectedAddress?.id) ??
        addresses.find((address) => address.isDefault) ??
        addresses[0] ??
        null
    );
  } catch {
    setAddressError("Adresler yüklenemedi. Lütfen tekrar deneyin.");
  } finally {
    setAddressesLoading(false);
  }
}

  return (
    <div className="pazora-storefront flex min-h-screen flex-col bg-[#f7f7f8] text-gray-900">
      {/* Top bar */}
      <div className="hidden bg-[#111C2C] text-white sm:block">
        <div className="mx-auto flex h-9 max-w-360 items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
           <span>Pazora'ya hoş geldiniz</span>

            <button
              type="button"
              className="text-gray-300 cursor-pointer transition hover:text-white"
            >
              Yardım Merkezi
            </button>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              className="text-gray-300 cursor-pointer transition hover:text-white"
            >
              Sipariş Takibi
            </button>

            <button
              type="button"
              className="text-gray-300 cursor-pointer transition hover:text-white"
            >
              Kampanyalar
            </button>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-[0_4px_20px_rgba(17,28,44,.06)]">
        <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-8">
          <div className="flex h-18 items-center gap-4">

            
            {/* Mobile menu */}
           
<button
  type="button"
  onClick={() => setMobileMenuOpen(true)}
  aria-label="Menüyü aç"
  aria-expanded={mobileMenuOpen}
  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-[#E6F4F1] hover:text-[#0F766E] active:bg-[#D5ECE7] lg:hidden"
>
  <Menu size={22} strokeWidth={2} />
</button>


            {/* Logo */}
          <button
  type="button"
  onClick={() => navigate("/customer")}
  className="flex cursor-pointer shrink-0 items-center gap-2"
>
  <PazoraLogo compact />

  <div className="hidden sm:block text-left">
    <div className="-mt-0.5 text-[10px] font-medium text-gray-400">
      Alışverişin yeni adresi
    </div>
  </div>
</button>

           
{/* Location */}
<button
  type="button"
  onClick={openAddressPicker}
  disabled={addressesLoading}
  className="hidden cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-gray-50 md:flex"
>
  <MapPin size={18} className="text-[#0F766E]" />

  <div>
    <div className="text-[10px] text-gray-400">Teslimat adresi</div>
    <div className="flex items-center gap-1 text-xs font-semibold text-gray-800">
      {selectedAddress?.title ?? "Adres seç"}
      <ChevronDown size={13} />
    </div>
  </div>
</button>


            {/* Search */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden min-w-0 flex-1 md:block"
            >
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Ürün, mağaza veya kategori ara..."
                  className="h-12 w-full rounded-2xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0F766E] focus:bg-white focus:ring-4 focus:ring-[#0F766E]/10"
                />
              </div>
            </form>

            {/* Right actions */}
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              {/* Mobile search */}
              <button
                type="button"
                onClick={() => navigate("/customer/search")}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100 md:hidden"
              >
                <Search size={21} />
              </button>

              {/* Cart */}
              <button
                type="button"
                onClick={() => navigate("/customer/cart")}
                className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100"
              >
                <ShoppingCart size={22} />

                {totalItems > 0 && (
  <span className="absolute right-1 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F766E] px-1 text-[10px] font-bold text-white">
    {totalItems}
  </span>
)}
              </button>

{/* Notifications */}
<div className="relative" ref={notificationRef}>
  <button
    type="button"
    onClick={() => {
      setNotificationOpen((current) => !current);
      if (!notificationOpen) void fetchNotifications();
    }}
    aria-label="Bildirimler"
    className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100"
  >
    <Bell size={22} />

    {unreadCount > 0 && (
      <span className="absolute right-1 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
        {unreadCount > 9 ? "9+" : unreadCount}
      </span>
    )}
  </button>

  {notificationOpen && (
    <div className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl sm:w-96">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <h3 className="font-bold text-gray-900">
          Bildirimler
        </h3>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={markingAll}
            className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-green-800 disabled:opacity-50"
          >
            {markingAll ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : (
              <CheckCheck size={15} />
            )}
            Tümünü okundu işaretle
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {loadingNotifications && notifications.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
            <LoaderCircle size={18} className="animate-spin" />
            Yükleniyor...
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-gray-500">
            Henüz bildiriminiz yok.
          </div>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => void handleNotificationClick(notification)}
              className={`flex w-full cursor-pointer gap-3 border-b border-gray-50 px-4 py-4 text-left transition hover:bg-gray-50 ${
                !notification.isRead ? "bg-[#E6F4F1]/50" : ""
              }`}
            >
              <span
                className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                  notification.isRead ? "bg-transparent" : "bg-[#0F766E]"
                }`}
              />

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-gray-900">
                  {notification.title}
                </span>

                <span className="mt-1 block text-xs leading-5 text-gray-600">
                  {notification.message}
                </span>

                <span className="mt-2 block text-[10px] text-gray-400">
                  {new Date(notification.createdAt).toLocaleString("tr-TR")}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  )}
</div>
              {/* Account */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((current) => !current)}
                  className="hidden items-center cursor-pointer gap-2 rounded-xl px-3 py-2 transition hover:bg-gray-100 sm:flex"
                >
                  <div className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#E6F4F1] text-[#0F766E]">
                    <User size={18} />
                  </div>

                  <div className="hidden text-left lg:block">
                    <div className="text-[10px] text-gray-400">Hesabım</div>

                    <div className="flex items-center gap-1 text-xs font-semibold text-gray-800">
                      Profil
                      <ChevronDown size={13} />
                    </div>
                  </div>
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-14.5 w-56 rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
  setAccountMenuOpen(false);
  navigate("/customer/profile");
}}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <User size={17} />
                      Profilim
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        navigate("/customer/businesses");
                      }}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <Store size={17} />
                      Mağazalar
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        navigate("/customer/cart");
                      }}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-50"
                    >
                      <ShoppingCart size={17} />
                      Sepetim
                    </button>

                    <div className="my-1 border-t border-gray-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Çıkış Yap
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Desktop navigation */}
          <div className="hidden h-12 items-center lg:flex">
            <nav className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/customer"}
                    className={({ isActive }) =>
                      `flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                        isActive
                          ? "bg-[#E6F4F1] text-[#0F766E]"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`
                    }
                  >
                    <Icon size={17} />
                    {item.label}
                  </NavLink>
                );
              })}

              {futureItems.map((item) => {
                const Icon = item.icon;

                return (
                 <NavLink
  key={item.to}
  to={item.to}
  className={({ isActive }) =>
    `flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
      isActive
        ? "bg-[#E6F4F1] text-[#0F766E]"
        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
    }`
  }
>
  <Icon size={17} />
  {item.label}
</NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      </header>
      
{/* Address Picker Modal */}
{addressPickerOpen && (
  <div
    className="fixed inset-0 z-70 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
    onClick={() => setAddressPickerOpen(false)}
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-picker-title"
      className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <div>
          <h2
            id="address-picker-title"
            className="text-lg font-bold text-gray-900"
          >
            Teslimat adresi seç
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Kayıtlı adreslerinizden birini seçin.
          </p>
        </div>

<button
type="button"
onClick={() => setAddressPickerOpen(false)}
aria-label="Kapat"
className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
>
<X size={20} />
</button>
</div>
<div className="max-h-[55vh] space-y-3 overflow-y-auto p-5">
{addressesLoading ? (
<div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-500">
<LoaderCircle size={20} className="animate-spin" />
Adresler yükleniyor...
</div>
) : addressError ? (
<p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
{addressError}
</p>
) : savedAddresses.length === 0 ? (
<div className="py-8 text-center">
<MapPin size={30} className="mx-auto text-gray-300" />
<p className="mt-3 font-semibold text-gray-800">
Henüz kayıtlı adresiniz yok
</p>
<p className="mt-1 text-sm text-gray-500">
Teslimat için yeni bir adres ekleyin.
</p>
</div>
) : (
savedAddresses.map((address) => {
const isSelected = draftAddress?.id === address.id;
return (
<button
key={address.id}
type="button"
onClick={() => setDraftAddress(address)}
className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
  isSelected
    ? "border-[#0F766E] bg-[#E6F4F1]"
    : "border-gray-200 hover:border-green-200 hover:bg-gray-50"
}`}
>
<MapPin
                  size={20}
                  className="mt-1 shrink-0 text-[#0F766E]"
                />
<span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold text-gray-900">
                    {address.title}
                    {address.isDefault && (
                      <span className="rounded-full bg-[#D5ECE7] px-2 py-0.5 text-[10px] text-[#0F766E]">
                        Varsayılan
                      </span>
                    )}
                  </span>
<span className="mt-1 block text-sm text-gray-600">
                    {address.fullName}
                  </span>
<span className="mt-1 block text-sm leading-5 text-gray-500">
                    {[
                      address.addressLine,
                      address.neighborhood,
                      address.street,
                      address.buildingNumber,
                      address.apartmentNumber,
                      address.district,
                      address.city,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
{isSelected && (
                  <Check size={19} className="shrink-0 text-[#0F766E]" />
                )}
              </button>
            );
          })
        )}
      </div>
<div className="flex flex-col gap-3 border-t border-gray-100 p-5 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            setAddressPickerOpen(false);
            navigate("/customer/address");
          }}
          className="flex items-center cursor-pointer justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <Plus size={17} />
          Yeni adres ekle
        </button>
<button
          type="button"
          disabled={!draftAddress || addressesLoading}
          onClick={() => {
  if (!draftAddress) return;

  setSelectedAddress(draftAddress);

  localStorage.setItem(
    "pazora_selected_address_id",
    draftAddress.id
  );

  setAddressPickerOpen(false);
}}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
        >
          <Check size={17} />
          Bu adresi seç
        </button>
      </div>
    </section>
  </div>
)}


      {/* Page content */}
<main className="pazora-storefront-content mx-auto w-full max-w-360 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
          <Outlet />
      </main>
<StorefrontFooter />
     
{/* Mobile menu */}

{mobileMenuOpen && (
  <div className="fixed inset-0 z-50 lg:hidden">
    {/* Backdrop */}
    <button
      type="button"
      aria-label="إغلاق القائمة"
      onClick={() => setMobileMenuOpen(false)}
      className="absolute cursor-pointer inset-0 bg-black/40 transition-opacity"
    />

 
{/* Sidebar */}
<aside className="absolute inset-y-0 left-0 z-50 flex h-dvh w-73 max-w-[88vw] shrink-0 flex-col border-r border-[#E5EEE8] bg-white text-[#17212B] shadow-xl shadow-[#17212B]/5 sm:w-73">

  {/* Brand */}
  <div className="flex h-22 min-h-22 shrink-0 items-center justify-between border-b border-[#E5EEE8] px-7">
    <button
      type="button"
      onClick={() => {
        setMobileMenuOpen(false);
        navigate("/customer/businesses");
      }}
      className="inline-flex items-center"
    >
      <PazoraLogo compact />
    </button>

    <div className="flex items-center gap-3">
      <span className="bg-[#EAF4ED] px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-[#0F766E]">
        MÜŞTERİ
      </span>

      <button
        type="button"
        onClick={() => setMobileMenuOpen(false)}
        aria-label="Menüyü kapat"
        className="flex h-9 w-9 items-center justify-center text-[#547264] transition-colors hover:bg-[#EAF4ED] hover:text-[#0F766E]"
      >
        <X size={19} />
      </button>
    </div>
  </div>

  {/* Delivery Address */}
  <div className="shrink-0 border-b border-[#E5EEE8] px-4 py-5">
    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
      TESLİMAT
    </p>

    <button
      type="button"
      disabled={addressesLoading}
      onClick={() => {
        setMobileMenuOpen(false);
        void openAddressPicker();
      }}
      className="group w-full border border-[#DCE9DF] bg-[#F7FAF8] p-3.5 text-left transition-colors hover:border-[#B8D7C2] hover:bg-[#EAF4ED] disabled:cursor-wait disabled:opacity-60"
    >
      <span className="flex items-center gap-2 text-[11px] font-medium text-[#718096]">
        <MapPin size={15} className="text-[#0F766E]" />
        Teslimat adresi
      </span>

      <span className="mt-2 flex items-center gap-2 text-[13px] font-semibold text-[#17212B]">
        <span className="min-w-0 flex-1 truncate">
          {selectedAddress?.title ?? "Adres seç"}
        </span>

        <ChevronRight
          size={16}
          className="shrink-0 text-[#718096] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F766E]"
        />
      </span>
    </button>
  </div>

  {/* Navigation */}
  <div className="sidebar-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-7">
    <div className="mb-5 flex items-center justify-between px-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0F766E]">
        ALIŞVERİŞ
      </p>

      <span className="text-[9px] font-semibold tracking-[0.12em] text-[#718096]">
        MENU
      </span>
    </div>

    <nav className="space-y-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/customer"}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `group relative flex min-h-15.5 items-center gap-3.5 px-3.5 py-2.5 transition-all duration-200 ${
                isActive
                  ? "bg-[#EAF4ED] text-[#0F766E]"
                  : "text-[#547264] hover:bg-[#F3F8F4] hover:text-[#17212B]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {/* Active Indicator */}
                <span
                  className={`absolute bottom-2.5 left-0 top-2.5 w-0.75 transition-all duration-200 ${
                    isActive ? "bg-[#0F766E]" : "bg-transparent"
                  }`}
                />

                {/* Icon */}
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center transition-colors duration-200 ${
                    isActive
                      ? "text-[#0F766E]"
                      : "text-[#718096] group-hover:text-[#0F766E]"
                  }`}
                >
                  <Icon size={20} strokeWidth={1.7} />
                </span>

                {/* Label */}
                <span
                  className={`min-w-0 flex-1 truncate text-[13px] ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
                  {item.label}
                </span>

                {/* Arrow */}
                <ChevronRight
                  size={15}
                  className={`shrink-0 transition-all duration-200 ${
                    isActive
                      ? "translate-x-0 text-[#0F766E]"
                      : "-translate-x-1 text-[#718096] opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  }`}
                />
              </>
            )}
          </NavLink>
        );
      })}
    </nav>

    {/* Customer Context */}
    <div className="mt-9 border-t border-[#E5EEE8] pt-6">
      <div className="flex items-start gap-3.5 bg-[#F7FAF8] px-3 py-3">
        <span className="mt-0.5 text-[#0F766E]">
          <Leaf size={19} strokeWidth={1.8} />
        </span>

        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-[#17212B]">
            Pazora'ya Hoş Geldiniz
          </p>

          <p className="mt-1 text-[10.5px] leading-5 text-[#718096]">
            Günlük ihtiyaçlarınızı keşfedin
          </p>
        </div>
      </div>
    </div>
  </div>

  {/* Account Footer */}
  <div className="shrink-0 border-t border-[#E5EEE8] p-4">
    <button
      type="button"
      onClick={() => {
        setMobileMenuOpen(false);
        handleLogout();
      }}
      className="group flex w-full items-center gap-3 px-3.5 py-3 text-[12px] font-medium text-[#547264] transition-colors hover:bg-red-50 hover:text-red-600"
    >
      <LogOut
        size={17}
        strokeWidth={1.8}
        className="text-[#718096] transition-colors group-hover:text-red-600"
      />

      <span>Çıkış Yap</span>

      <ChevronRight
        size={15}
        className="ml-auto opacity-40 transition-transform group-hover:translate-x-1 group-hover:text-red-400"
      />
    </button>

    <div className="mt-4 flex items-center gap-3 px-3 pb-1">
      <span className="text-[11px] font-bold tracking-[0.08em] text-[#547264]">
        PAZORA
      </span>

      <span className="h-px flex-1 bg-[#E5EEE8]" />

      <span className="text-[10px] text-[#718096]">
        v1.0.0
      </span>
    </div>
  </div>
</aside>

  </div>
)}

    </div>
  );
}
