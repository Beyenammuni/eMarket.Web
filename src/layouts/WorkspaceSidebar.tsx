import {
  Activity,
  BookOpen,
  Boxes,
  BrainCircuit,
  ChartNoAxesCombined,
  ChevronRight,
  Crown,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPin,
  Megaphone,
  Package,
  ReceiptText,
  Repeat,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import PazoraLogo from "../components/brand/PazoraLogo";

type MenuItem = {
  to: string;
  label: string;
  description: string;
  icon: React.ElementType;
};
type MenuSection = { title: string; items: MenuItem[] };

const SELLER_SECTIONS: MenuSection[] = [
  {
    title: "ÇALIŞMA ALANI",
    items: [
      { to: "/dashboard", label: "Genel bakış", description: "Mağaza özeti", icon: LayoutDashboard },
      { to: "/businesses", label: "Mağazalarım", description: "Mağaza ve şubeler", icon: Store },
    ],
  },
  {
    title: "TİCARET",
    items: [
      { to: "/products", label: "Ürün kataloğu", description: "Ürün ve fiyat yönetimi", icon: Package },
      { to: "/orders", label: "Siparişler", description: "Sipariş operasyonları", icon: ShoppingCart },
      { to: "/inventory", label: "Stok yönetimi", description: "Stok ve envanter", icon: Boxes },
      { to: "/procurement", label: "Tedarik ve satın alma", description: "B2B tedarik operasyonu", icon: Truck },
      { to: "/surplus-opportunities", label: "Fazla stok fırsatları", description: "Stok değerlendirme", icon: Leaf },
      { to: "/promotions", label: "Kampanyalar", description: "Promosyon yönetimi", icon: Megaphone },
    ],
  },
  {
    title: "BÜYÜME VE ANALİZ",
    items: [
      { to: "/reports", label: "Raporlar", description: "Satış ve performans", icon: ChartNoAxesCombined },
      { to: "/seller-ai", label: "Yapay zekâ asistanı", description: "İşletme içgörüleri · PRO", icon: BrainCircuit },
      { to: "/staff", label: "Ekip ve yetkiler", description: "Personel yönetimi", icon: Users },
      { to: "/subscriptions", label: "Müşteri abonelikleri", description: "Düzenli teslimat yönetimi", icon: Repeat },
    ],
  },
  {
    title: "HESAP",
    items: [
      { to: "/seller-billing", label: "Ödeme geçmişi", description: "PRO ödeme geçmişi", icon: ReceiptText },
      { to: "/seller-plans", label: "Abonelik planı", description: "FREE ve PRO", icon: Crown },
    ],
  },
];

const ADMIN_SECTIONS: MenuSection[] = [
  {
    title: "PLATFORM YÖNETİMİ",
    items: [
      { to: "/admin", label: "Yönetim merkezi", description: "Platform, finans ve mağazalar", icon: LayoutDashboard },
    ],
  },
  {
    title: "DENETİM",
    items: [
      { to: "/admin/marketplace-approvals", label: "Ödeme mutabakatı", description: "Onay kuyruğu yönetimi", icon: ShieldCheck },
    ],
  },
];

const CUSTOMER_SECTIONS: MenuSection[] = [
  {
    title: "ALIŞVERİŞ",
    items: [
      { to: "/customer/businesses", label: "Mağazaları keşfet", description: "Yeni mağazalar", icon: Store },
      { to: "/customer/cart", label: "Sepetim", description: "Alışveriş sepeti", icon: ShoppingCart },
      { to: "/customer/address", label: "Adreslerim", description: "Teslimat adresleri", icon: MapPin },
      { to: "/customer/subscriptions", label: "Aboneliklerim", description: "Düzenli alışveriş", icon: Repeat },
    ],
  },
  {
    title: "KİŞİSEL",
    items: [
      { to: "/customer/health-profile", label: "Sağlık profilim", description: "Beslenme tercihleri", icon: ShieldCheck },
      { to: "/customer/nutrition-recipes", label: "Tariflerim", description: "Yemek planı", icon: BookOpen },
    ],
  },
];

type WorkspaceSidebarProps = { isOpen: boolean; onClose: () => void };

export default function WorkspaceSidebar({ isOpen, onClose }: WorkspaceSidebarProps) {
  const { logout, role } = useAuth();
  const isCustomer = role === "Customer";
  const isAdmin = role === "Admin" || role === "SuperAdmin";
  const sections = isCustomer ? CUSTOMER_SECTIONS : isAdmin ? ADMIN_SECTIONS : SELLER_SECTIONS;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <aside
      aria-label="Çalışma alanı menüsü"
      className={`fixed inset-y-0 left-0 z-60 flex h-dvh w-70 shrink-0 flex-col border-r border-night-line bg-night-800 text-white transition-transform duration-300 lg:sticky lg:z-auto lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Brand */}
      <div className="flex h-17 shrink-0 items-center justify-between border-b border-night-line px-5">
        <NavLink
          to={isCustomer ? "/customer/businesses" : "/dashboard"}
          onClick={onClose}
          className="flex items-center"
        >
          <PazoraLogo compact scheme="snow" />
        </NavLink>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-night-line bg-white/5 px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] text-pine-200">
            {isCustomer ? "MÜŞTERİ" : isAdmin ? "YÖNETİM" : "SELLER"}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Menüyü kapat"
            className="rounded-[10px] p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Context card */}
      <div className="border-b border-night-line px-4 py-4">
        <div className="flex items-center gap-3 rounded-[14px] border border-night-line bg-white/[0.055] px-3.5 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-pine-700 text-pine-100">
            <Activity size={16} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-white">
              {isCustomer ? "Pazora alışveriş alanı" : isAdmin ? "Pazora yönetim merkezi" : "Mağaza çalışma alanı"}
            </p>
            <p className="mt-0.5 truncate text-[10px] text-white/50">
              {isCustomer ? "Keşfet ve alışveriş yap" : "Tüm operasyonlarınız tek yerde"}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Ana menü" className="scroll-slim flex-1 space-y-6 overflow-y-auto px-3.5 py-6">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-pine-200/70">
              {section.title}
            </h2>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/dashboard"}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors duration-150 ${
                        isActive
                          ? "bg-pine-700 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.10)]"
                          : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                            isActive ? "bg-white/12 text-pine-100" : "text-white/50 group-hover:text-white/80"
                          }`}
                        >
                          <Icon size={17} strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold">{item.label}</span>
                          <span
                            className={`mt-0.5 block truncate text-[10px] ${
                              isActive ? "text-pine-100/80" : "text-white/40"
                            }`}
                          >
                            {item.description}
                          </span>
                        </span>
                        <ChevronRight
                          size={14}
                          className={`shrink-0 transition-all ${
                            isActive
                              ? "text-pine-100"
                              : "text-transparent group-hover:translate-x-0.5 group-hover:text-white/50"
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-night-line bg-black/15 p-4">
        {!isCustomer && !isAdmin && (
          <div className="mb-3 rounded-[14px] border border-white/10 bg-white/[0.045] p-3.5">
            <div className="flex items-center gap-2 text-pine-100">
              <Crown size={14} />
              <span className="text-[10px] font-bold tracking-wide">PAZORA SELLER</span>
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-white/50">
              Mağazanızı daha verimli yönetin.
            </p>
            <NavLink
              to="/seller-plans"
              onClick={onClose}
              className="mt-2 inline-flex text-[10px] font-semibold text-white hover:underline"
            >
              Planları görüntüle →
            </NavLink>
          </div>
        )}
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-xs font-semibold text-white/70 transition-colors hover:bg-danger/20 hover:text-red-200"
        >
          <LogOut size={16} />
          <span>Çıkış yap</span>
        </button>
        <div className="mt-3 flex items-center justify-between px-3 text-[9px] tracking-[0.14em] text-white/35">
          <span>PAZORA WORKSPACE</span>
          <span>v2.0</span>
        </div>
      </div>
    </aside>
  );
}
