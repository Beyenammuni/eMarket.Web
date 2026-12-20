import { getNotificationsConnection, 
  startNotificationsConnection, stopNotificationsConnection } 
  from "../../api/notifications.connection";
import {
  Bell,
  ChevronDown,
  ShoppingBag,
  CheckCheck,
  Check,
  LoaderCircle,
  BellRing,
  Menu,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../auth/AuthContext";
import { useCart } from "../../context/CartContext";
import { apiClient } from "../../api/client";
import CartDrawer from "../cart/CartDrawer";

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

type HeaderProps = {
  onMenuClick: () => void;
};

const sellerPageMeta: Record<string, { title: string; description: string }> = {
  "/dashboard": { title: "Genel bakış", description: "Mağazanızın bugünkü performansı ve operasyonları." },
  "/businesses": { title: "Mağazalarım", description: "Mağaza bilgilerinizi ve şubelerinizi yönetin." },
  "/products": { title: "Ürün kataloğu", description: "Ürünlerinizi, fiyatlarınızı ve görünürlüğünüzü yönetin." },
  "/orders": { title: "Sipariş yönetimi", description: "Siparişleri takip edin ve operasyonu yönetin." },
  "/inventory": { title: "Stok yönetimi", description: "Stok seviyelerini ve tedarik hareketlerini izleyin." },
  "/reports": { title: "Raporlar ve analizler", description: "Satış ve mağaza performansını değerlendirin." },
  "/staff": { title: "Ekip ve yetkiler", description: "Mağaza ekibinizi ve erişim izinlerini yönetin." },
  "/seller-plans": { title: "Abonelik planı", description: "Pazora planınızı ve özelliklerinizi yönetin." },
  "/seller-billing": { title: "Ödeme geçmişi", description: "Abonelik ödemelerinizi ve doğrulama kayıtlarını görüntüleyin." },
  "/seller-ai": { title: "Yapay zekâ asistanı", description: "Satış, talep ve stok verilerinden işletme içgörüleri alın." },
  "/promotions": { title: "Kampanyalar", description: "Promosyonlarınızı ve satış kampanyalarınızı yönetin." },
  "/procurement": { title: "Tedarik ve satın alma", description: "Tedarik süreçlerinizi ve satın alma siparişlerinizi yönetin." },
  "/surplus-opportunities": { title: "Fazla stok fırsatları", description: "Fazla stoklarınızı değerlendirme fırsatlarını keşfedin." },
};

export default function Header({ onMenuClick }: HeaderProps) {
  const { role } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems } = useCart();

  const [cartOpen, setCartOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);

  const isCustomer = role === "Customer" || role === "1";
  const isAdmin = role === "Admin" || role === "SuperAdmin";
  const pageMeta = location.pathname === "/admin"
    ? { title: "Yönetim merkezi", description: "Pazora platformunu, mağazaları ve finansal operasyonları yönetin." }
    : sellerPageMeta[location.pathname] ?? (location.pathname.startsWith("/businesses/") ? { title: "Mağaza detayları", description: "Mağaza bilgilerinizi ve operasyonlarınızı yönetin." } : { title: isAdmin ? "Pazora Yönetim" : "Pazora Seller", description: isAdmin ? "Platform yönetimi" : "Mağazanızı tek bir yerden yönetin." });
  useEffect(() => {
  if (!role) return;

  const connection = getNotificationsConnection();
  let active = true;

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

  connection.on(
    "NotificationReceived",
    handleNotificationReceived
  );

  startNotificationsConnection().catch((error) => {
    console.error("SignalR connection failed:", error);
  });

  return () => {
    active = false;

    connection.off(
      "NotificationReceived",
      handleNotificationReceived
    );

    void stopNotificationsConnection();
  };
}, [role]);

  const fetchNotifications = async () => {
    setLoadingNotifications(true);

    try {
      const response = await apiClient.get<NotificationsResponse>(
        "/api/notifications",
        {
          params: {
            page: 1,
            pageSize: 10,
          },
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
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleNotificationClick = async (notification: NotificationItem) => {
    try {
      if (!notification.isRead) {
        await apiClient.patch(
          `/api/notifications/${notification.id}/read`
        );

        setNotifications((current) =>
          current.map((item) =>
            item.id === notification.id
              ? { ...item, isRead: true, readAt: new Date().toISOString() }
              : item
          )
        );

        setUnreadCount((count) => Math.max(0, count - 1));
      }

      setNotificationsOpen(false);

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
      console.error("Failed to mark all notifications as read:", error);
    } finally {
      setMarkingAll(false);
    }
  };

  const formatNotificationDate = (date: string) => {
    return new Intl.DateTimeFormat("tr-TR", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  return (
    <>
    
<header className="pazora-enterprise-header sticky top-0 z-30 h-[5.25rem] shrink-0 border-b border-slate-200/80 bg-white/90 shadow-[0_4px_24px_-20px_rgba(15,23,42,0.3)] backdrop-blur-2xl">
  <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 xl:px-10">

    {/* Left: Menu and Page Identity */}
    <div className="flex min-w-0 items-center gap-3 sm:gap-5">

      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Menüyü aç"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 lg:hidden"
      >
        <Menu size={21} strokeWidth={1.8} />
      </button>

      <div className="min-w-0">
        <h1 className="truncate text-base font-bold tracking-tight text-slate-950 sm:text-lg">
          {isCustomer ? "Alışveriş" : pageMeta.title}
        </h1>

        <p className="mt-1 hidden truncate text-xs text-slate-500 sm:block">
          {isCustomer
            ? "İhtiyaçlarınızı kolayca keşfedin"
            : pageMeta.description}
        </p>
      </div>
    </div>

    {/* Right: Actions */}
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">

      {/* Cart */}
      {isCustomer && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label="Sepetim"
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
        >
          <ShoppingBag
            size={20}
            strokeWidth={1.8}
            className="transition-transform group-hover:-translate-y-0.5"
          />

          {totalItems > 0 && (
            <span className="absolute right-0 top-0 flex min-h-4.25 min-w-4.25 items-center justify-center rounded-full bg-[#D6A34A] px-1 text-[9px] font-bold text-white ring-2 ring-white">
              {totalItems > 99 ? "99+" : totalItems}
            </span>
          )}
        </button>
      )}

      {/* Notifications */}
      <div className="relative" ref={notificationRef}>
        <button
          type="button"
          onClick={() => {
            const nextState = !notificationsOpen;
            setNotificationsOpen(nextState);

            if (nextState) {
              void fetchNotifications();
            }
          }}
          aria-label="Bildirimler"
          aria-expanded={notificationsOpen}
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
            notificationsOpen
              ? "bg-[#E6F4F1] text-[#0F766E]"
              : "text-[#526274] hover:bg-[#EDF5F4] hover:text-[#0F766E]"
          }`}
        >
          <Bell size={20} strokeWidth={1.8} />

          {unreadCount > 0 && (
            <span className="absolute right-0 top-0 flex min-h-4.25 min-w-4.25 items-center justify-center rounded-full bg-[#D6A34A] px-1 text-[9px] font-bold text-white ring-2 ring-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* Notifications Dropdown */}
        {notificationsOpen && (
          <div className="absolute right-0 top-[calc(100%+14px)] z-50 w-[min(390px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_-24px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#173C2B]">
                  Bildirimler
                </h3>
                <p className="mt-1 text-xs text-[#718096]">
                  {unreadCount} okunmamış bildirim
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={markingAll}
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] transition hover:text-[#115E59] disabled:opacity-50"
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

            <div className="max-h-105 overflow-y-auto pazora-scrollbar">
              {loadingNotifications ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <LoaderCircle
                    size={25}
                    className="animate-spin text-[#0F766E]"
                  />
                  <p className="mt-3 text-xs text-[#718096]">
                    Bildirimler yükleniyor...
                  </p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF5F4] text-[#73958E]">
                    <BellRing size={22} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#173C2B]">
                    Henüz bildirim yok
                  </p>
                  <p className="mt-1 text-xs text-[#718096]">
                    Bildirimleriniz burada görüntülenecek.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() =>
                      void handleNotificationClick(notification)
                    }
                    className={`flex w-full gap-3 border-b border-[#EEF1F5] px-5 py-4 text-left transition-colors hover:bg-[#F7FAF8] ${
                      !notification.isRead ? "bg-[#EDF5F4]/70" : ""
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center ${
                        notification.type === 3
                          ? "bg-[#FFF6E8] text-[#A8792D]"
                          : "bg-[#E6F4F1] text-[#0F766E]"
                      }`}
                    >
                      {notification.type === 3 ? (
                        <Check size={18} />
                      ) : (
                        <Bell size={18} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-[13px] ${
                            notification.isRead
                              ? "font-medium text-[#526274]"
                              : "font-bold text-[#173C2B]"
                          }`}
                        >
                          {notification.title}
                        </p>

                        {!notification.isRead && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D6A34A]" />
                        )}
                      </div>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#718096]">
                        {notification.message}
                      </p>

                      <p className="mt-2 text-[10px] font-medium text-[#98A5B5]">
                        {formatNotificationDate(notification.createdAt)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />

      {/* Profile */}
      <button
        type="button"
        onClick={() => navigate("/profile")}
        className="group flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2 transition-colors hover:bg-slate-50 sm:gap-3 sm:pl-2 sm:pr-3"
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm ring-2 ring-white ${
            isCustomer
              ? "bg-linear-to-br from-[#D6A34A] to-[#A8792D]"
              : isAdmin ? "bg-linear-to-br from-[#D6A34A] to-[#A8792D]" : "bg-linear-to-br from-[#0F766E] to-[#115E59]"
          }`}
        >
          {isCustomer ? "C" : isAdmin ? "A" : "S"}
        </div>

        <div className="hidden min-w-0 text-left sm:block">
          <p className="text-xs font-bold leading-5 text-slate-900">
            {isCustomer ? "Customer" : isAdmin ? "Admin" : "Seller"}
          </p>

          <p className="text-[11px] leading-4 text-slate-500">
            {isCustomer ? "Alışveriş" : isAdmin ? "Platform Yönetimi" : "Mağaza Yönetimi"}
          </p>
        </div>

        <ChevronDown
          size={15}
          className="hidden text-[#718096] transition-transform group-hover:translate-y-0.5 sm:block"
        />
      </button>
    </div>
  </div>
</header>


      {/* Cart Drawer */}
      {isCustomer && (
        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
        />
      )}
    </>
  );
}