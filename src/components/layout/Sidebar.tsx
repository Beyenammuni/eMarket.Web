import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  Boxes,
  LogOut,
  ChevronRight,
  Leaf,
  MapPin,
  Users,
  X,
  Repeat,
  Crown,
  ChartNoAxesCombined,
  TicketPercent,
  ShieldCheck,
  BookOpen,
  Truck,
} from "lucide-react";

import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import PazoraLogo from "../brand/PazoraLogo";

const sellerMenuItems = [
  {
    to: "/dashboard",
    label: "Genel Bakış",
    description: "Mağaza performansı",
    icon: LayoutDashboard,
  },
  {
    to: "/businesses",
    label: "Mağazalarım",
    description: "Mağaza ve şube yönetimi",
    icon: Store,
  },
  {
    to: "/products",
    label: "Ürünler",
    description: "Ürün kataloğu",
    icon: Package,
  },
  {
    to: "/orders",
    label: "Siparişler",
    description: "Sipariş ve satış yönetimi",
    icon: ShoppingCart,
  },
  {
    to: "/procurement",
    label: "Tedarik ve Satın Alma",
    description: "B2B tedarikçi ve sipariş yönetimi",
    icon: Truck,
  },
  {
    to: "/inventory",
    label: "Stok Yönetimi",
    description: "Stok ve envanter takibi",
    icon: Boxes,
  },
  {
    to: "/surplus-opportunities",
    label: "Fazla Stok Fırsatları",
    description: "Fazla stok inceleme önerileri",
    icon: Leaf,
  },
  {
    to: "/promotions",
    label: "Kampanyalar",
    description: "İndirim ve promosyon yönetimi",
    icon: TicketPercent,
  },
  {
    to: "/reports",
    label: "Raporlar",
    description: "Satış ve performans analizleri",
    icon: ChartNoAxesCombined,
  },
  {
    to: "/staff",
    label: "Personel Yönetimi",
    description: "Ekip ve yetki yönetimi",
    icon: Users,
  },
  {
    to: "/seller-plans",
    label: "Abonelik Planları",
    description: "FREE ve PRO planınız",
    icon: Crown,
  },
];

const adminMenuItems = [
  {
    to: "/dashboard",
    label: "Genel Bakış",
    description: "Yönetim paneli",
    icon: LayoutDashboard,
  },
  {
    to: "/businesses",
    label: "Mağazalar",
    description: "Mağaza yönetimi",
    icon: Store,
  },
  {
    to: "/products",
    label: "Ürünler",
    description: "Ürün kataloğu",
    icon: Package,
  },
  {
    to: "/orders",
    label: "Siparişler",
    description: "Sipariş takibi",
    icon: ShoppingCart,
  },
  {
    to: "/inventory",
    label: "Stok",
    description: "Stok durumu",
    icon: Boxes,
  },
];
type MenuItem = {
  to: string;
  label: string;
  description: string;
  icon: React.ElementType;
};

const customerMenuItems = [
  {
    to: "/customer/businesses",
    label: "Mağazaları Keşfet",
    description: "Yeni mağazalar keşfedin",
    icon: Store,
  },
  {
    to: "/customer/cart",
    label: "Sepetim",
    description: "Sepetinizi görüntüleyin",
    icon: ShoppingCart,
  },
  {
    to: "/customer/address",
    label: "Adreslerim",
    description: "Teslimat adresleriniz",
    icon: MapPin,
  },
  {
    to: "/customer/subscriptions",
    label: "Aboneliklerim",
    description: "Aktif abonelikleriniz",
    icon: Repeat,
  },
  {
    to: "/customer/health-profile",
    label: "Sağlık Profilim",
    description: "Alerji ve beslenme tercihleri",
    icon: ShieldCheck,
  },
  {
    to: "/customer/nutrition-recipes",
    label: "Tariflerim",
    description: "Tarif ve haftalık yemek planı",
    icon: BookOpen,
  },
];

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { logout, role } = useAuth();

  const isCustomer = role === "Customer";
  const isAdmin = role === "Admin" || role === "SuperAdmin";
  const darkSidebar = !isCustomer;

  const menuItems: MenuItem[] = isCustomer
  ? customerMenuItems
  : isAdmin
    ? adminMenuItems
    : sellerMenuItems;

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-73 shrink-0 flex-col border-r transition-transform duration-300 ease-out lg:sticky lg:z-auto lg:translate-x-0 ${
        darkSidebar
          ? "border-white/6 bg-[#101D19] text-white shadow-2xl shadow-black/30"
          : "border-slate-200 bg-white text-slate-900"
      } ${
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Mobile Header */}
      <div
        className={`flex h-12 shrink-0 items-center justify-end border-b px-5 lg:hidden ${
          darkSidebar ? "border-white/[0.07]" : "border-slate-100"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Menüyü kapat"
          className={`p-2 transition-colors ${
            darkSidebar
              ? "text-[#9BAFA5] hover:text-white"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <X size={19} />
        </button>
      </div>

      {/* Navigation */}
      <div className="sidebar-scrollbar flex-1 overflow-y-auto px-4 py-7">
   {/* Brand */}
<div
  className={`flex h-22 min-h-22 shrink-0 items-center justify-between border-b px-7 ${
    darkSidebar
      ? "border-white/[0.07]"
      : "border-[#E5EEE8]"
  }`}
>
  <NavLink
    to={isCustomer ? "/customer/businesses" : "/dashboard"}
    onClick={onClose}
    className="inline-flex items-center"
  >
    <PazoraLogo compact />
  </NavLink>

  <span
    className={`px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] ${
      darkSidebar
        ? "bg-white/8 text-[#A8C4B2]"
        : "bg-[#EAF4ED] text-[#176B45]"
    }`}
  >
    {isCustomer
      ? "MÜŞTERİ"
      : isAdmin
        ? "YÖNETİM"
        : "SATICI"}
  </span>
</div>

        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/dashboard"}
                onClick={onClose}
           className={({ isActive }) =>
  `group relative flex min-h-15.5 items-center gap-3.5 px-3.5 py-2.5 transition-all duration-200 ${
    isActive
      ? darkSidebar
        ? "bg-[#1B5B3D] text-white"
        : "bg-[#EAF4ED] text-[#176B45]"
      : darkSidebar
        ? "text-[#D0DED5] hover:bg-white/5 hover:text-white"
        : "text-[#547264] hover:bg-[#F3F8F4] hover:text-[#173C2B]"
  }`
}
              >
                {({ isActive }) => (
                  <>
                    {/* Active indicator */}
                    <span
                     className={`absolute bottom-2.5 left-0 top-2.5 w-0.75 transition-all duration-200 ${
  isActive
    ? darkSidebar
      ? "bg-[#8ED6A9]"
      : "bg-[#176B45]"
    : "bg-transparent"
}`}
                    />

                    {/* Icon */}
                    <span
                 className={`flex h-10 w-10 shrink-0 items-center justify-center transition-colors duration-200 ${
  isActive
    ? darkSidebar
      ? "text-[#8ED6A9]"
      : "text-[#176B45]"
    : darkSidebar
      ? "text-[#A8C4B2] group-hover:text-[#8ED6A9]"
      : "text-[#82958A] group-hover:text-[#176B45]"
}`}
                    >
                      <Icon size={20} strokeWidth={1.7} />
                    </span>

                    {/* Text */}
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-[13px] ${
                          isActive
                            ? "font-semibold"
                            : "font-medium"
                        }`}
                      >
                        {item.label}
                      </span>

                      {item.description && (
                        <span
                         className={`mt-1 block truncate text-[10.5px] ${
  darkSidebar ? "text-[#A8C4B2]" : "text-[#82958A]"
}`}
                        >
                          {item.description}
                        </span>
                      )}
                    </span>

                    {/* Active / Hover arrow */}
                    <ChevronRight
                      size={15}
                      className={`shrink-0 transition-all duration-200 ${
                        isActive
                          ? darkSidebar
                            ? "translate-x-0 text-[#72D6A3]"
                            : "translate-x-0 text-emerald-700"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Workspace Information */}
        <div
         className={`mt-9 border-t pt-6 ${
  darkSidebar ? "border-white/[0.07]" : "border-[#E5EEE8]"
}`}
        >
          <div
           className={`mt-9 border-t pt-6 ${
  darkSidebar ? "border-white/[0.07]" : "border-[#E5EEE8]"
}`}
          >
            <span
              className={`mt-0.5 ${
                darkSidebar
                  ? "text-[#72D6A3]"
                  : "text-emerald-700"
              }`}
            >
              {isCustomer ? (
                <Leaf size={19} />
              ) : isAdmin ? (
                <Users size={19} />
              ) : (
                <Store size={19} />
              )}
            </span>

            <div className="min-w-0">
              <p
                className={`text-[12px] font-semibold ${
                  darkSidebar
                    ? "text-[#E3ECE6]"
                    : "text-slate-800"
                }`}
              >
                {isCustomer
                  ? "Pazora'ya Hoş Geldiniz"
                  : isAdmin
                    ? "Yönetim Merkezi"
                    : "Mağaza Yönetimi"}
              </p>

              <p
                className={`mt-1 text-[10.5px] leading-5 ${
                  darkSidebar
                    ? "text-[#82998D]"
                    : "text-slate-500"
                }`}
              >
                {isCustomer
                  ? "Alışverişe başlayın"
                  : "Mağazanızı tek bir yerden yönetin"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Footer */}
      <div
      className={`mt-9 border-t pt-6 ${
  darkSidebar ? "border-white/[0.07]" : "border-[#E5EEE8]"
}`}
      >
        <button
          type="button"
          onClick={logout}
         className={`group flex w-full items-center gap-3 px-3.5 py-3 text-[12px] font-medium transition-colors ${
  darkSidebar
    ? "text-[#D0DED5] hover:bg-red-500/10 hover:text-red-400"
    : "text-[#547264] hover:bg-red-50 hover:text-red-600"
}`}
        >
          <LogOut size={17} strokeWidth={1.8} />
          <span>Çıkış Yap</span>

          <ChevronRight
            size={15}
            className="ml-auto opacity-40 transition-transform group-hover:translate-x-1"
          />
        </button>

       <div className="mt-4 flex items-center gap-3 px-3 pb-1">
  <span
    className={`text-[11px] font-bold tracking-[0.08em] ${
      darkSidebar ? "text-[#D0DED5]" : "text-[#547264]"
    }`}
  >
    PAZORA
  </span>

  <span
    className={`h-px flex-1 ${
      darkSidebar ? "bg-white/10" : "bg-[#E5EEE8]"
    }`}
  />

  <span
    className={`text-[10px] ${
      darkSidebar ? "text-[#A8C4B2]" : "text-[#82958A]"
    }`}
  >
    v1.0.0
  </span>
</div>
      </div>
    </aside>
  );
}
