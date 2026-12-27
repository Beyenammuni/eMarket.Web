import {
  Activity, BookOpen, Boxes, BrainCircuit, ChartNoAxesCombined, ChevronRight,
  Crown, LayoutDashboard, Leaf, LogOut, MapPin, Megaphone,
  Package, ReceiptText, Repeat, ShieldCheck, ShoppingCart, Store, Truck,
  Users, X
} from "lucide-react";
import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import PazoraLogo from "../brand/PazoraLogo";

type MenuItem = {
  to: string;
  label: string;
  description: string;
  icon: React.ElementType;
};
type MenuSection = { title: string; items: MenuItem[] };

const sellerSections: MenuSection[] = [
  { title: "ÇALIŞMA ALANI", items: [
    { to: "/dashboard", label: "Genel bakış", description: "Mağaza özeti", icon: LayoutDashboard },
    { to: "/businesses", label: "Mağazalarım", description: "Mağaza ve şubeler", icon: Store },
  ]},
  { title: "TİCARET", items: [
    { to: "/products", label: "Ürün kataloğu", description: "Ürün ve fiyat yönetimi", icon: Package },
    { to: "/orders", label: "Siparişler", description: "Sipariş operasyonları", icon: ShoppingCart },
    { to: "/inventory", label: "Stok yönetimi", description: "Stok ve envanter", icon: Boxes },
    { to: "/procurement", label: "Tedarik ve satın alma", description: "Mağaza satın alma operasyonu", icon: Truck },
    { to: "/supplier", label: "Tedarikçi paneli", description: "Teklifler ve gelen talepler", icon: Truck },
    { to: "/surplus-opportunities", label: "Fazla stok fırsatları", description: "Stok değerlendirme", icon: Leaf },
    { to: "/promotions", label: "Kampanyalar", description: "Promosyon yönetimi", icon: Megaphone },
  ]},
  { title: "BÜYÜME VE ANALİZ", items: [
    { to: "/reports", label: "Raporlar", description: "Satış ve performans", icon: ChartNoAxesCombined },
    { to: "/seller-ai", label: "Yapay zekâ asistanı", description: "İşletme içgörüleri · PRO", icon: BrainCircuit },
    { to: "/staff", label: "Ekip ve yetkiler", description: "Personel yönetimi", icon: Users },
  ]},
  { title: "HESAP", items: [
    { to: "/seller-billing", label: "Ödeme geçmişi", description: "PRO ödeme geçmişi", icon: ReceiptText },
    { to: "/seller-plans", label: "Abonelik planı", description: "FREE ve PRO", icon: Crown },
  ]},
];

const adminSections: MenuSection[] = [
  { title: "PLATFORM YÖNETİMİ", items: [
    { to: "/admin", label: "Yönetim merkezi", description: "Platform, finans ve mağazalar", icon: LayoutDashboard },
  ]},
];
const customerSections: MenuSection[] = [
  { title: "ALIŞVERİŞ", items: [
    { to: "/customer/businesses", label: "Mağazaları keşfet", description: "Yeni mağazalar", icon: Store },
    { to: "/customer/cart", label: "Sepetim", description: "Alışveriş sepeti", icon: ShoppingCart },
    { to: "/customer/address", label: "Adreslerim", description: "Teslimat adresleri", icon: MapPin },
    { to: "/customer/subscriptions", label: "Aboneliklerim", description: "Düzenli alışveriş", icon: Repeat },
  ]},
  { title: "KİŞİSEL", items: [
    { to: "/customer/health-profile", label: "Sağlık profilim", description: "Beslenme tercihleri", icon: ShieldCheck },
    { to: "/customer/nutrition-recipes", label: "Tariflerim", description: "Yemek planı", icon: BookOpen },
  ]},
];

type SidebarProps = { isOpen: boolean; onClose: () => void };

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { logout, role } = useAuth();
  const isCustomer = role === "Customer";
  const isAdmin = role === "Admin" || role === "SuperAdmin";
  const sections = isCustomer ? customerSections : isAdmin ? adminSections : sellerSections;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <aside className={`pazora-enterprise-sidebar fixed inset-y-0 left-0 z-50 flex h-dvh w-[17.5rem] shrink-0 flex-col border-r border-slate-800/70 bg-[#102B2A] text-white shadow-[12px_0_40px_-28px_rgba(15,23,42,0.55)] transition-transform duration-300 lg:sticky lg:z-auto lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
      <div className="flex h-[5.25rem] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <NavLink to={isCustomer ? "/customer/businesses" : "/dashboard"} onClick={onClose} className="flex items-center"><PazoraLogo compact/></NavLink>
        <div className="flex items-center gap-2"><span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] text-[#A9D8CE]">{isCustomer ? "MÜŞTERİ" : isAdmin ? "YÖNETİM" : "SELLER"}</span><button type="button" onClick={onClose} aria-label="Menüyü kapat" className="rounded-lg p-2 text-[#A9B5C4] hover:bg-white/10 lg:hidden"><X size={18}/></button></div>
      </div>

      <div className="border-b border-white/10 bg-white/[0.025] px-4 py-4">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.055] px-3.5 py-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F766E] text-[#D9F2E1]"><Activity size={17}/></div>
          <div className="min-w-0"><p className="text-[11px] font-semibold text-white">{isCustomer ? "Pazora alışveriş alanı" : isAdmin ? "Pazora yönetim merkezi" : "Mağaza çalışma alanı"}</p><p className="mt-0.5 text-[10px] text-[#9AA9B8]">{isCustomer ? "Keşfet ve alışveriş yap" : "Tüm operasyonlarınız tek yerde"}</p></div>
        </div>
      </div>

      <nav aria-label="Ana menü" className="sidebar-scrollbar flex-1 space-y-7 overflow-y-auto px-3.5 py-6">
        {sections.map(section => <section key={section.title}>
          <h2 className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-[#91AAA4]">{section.title}</h2>
          <div className="space-y-1.5">{section.items.map(item => {
            const Icon = item.icon;
            return <NavLink key={item.to} to={item.to} end={item.to === "/dashboard"} onClick={onClose} className={({isActive}) => `group relative flex items-center gap-3 rounded-2xl px-3 py-3 transition-all duration-200 ${isActive ? "bg-gradient-to-r from-[#16766B] to-[#155E59] text-white shadow-lg shadow-emerald-950/20 ring-1 ring-white/10" : "text-[#C4CDD7] hover:bg-white/[0.06] hover:text-white"}`}>
              {({isActive}) => <><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isActive ? "bg-white/10 text-[#B8E6DC]" : "text-[#A9B5C4] group-hover:text-[#C6E8E2]"}`}><Icon size={18} strokeWidth={1.8}/></span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{item.label}</span><span className={`mt-0.5 block truncate text-[10px] ${isActive ? "text-[#C6E8E2]" : "text-[#8391A2]"}`}>{item.description}</span></span><ChevronRight size={14} className={`shrink-0 transition ${isActive ? "text-[#B8E6DC]" : "text-transparent group-hover:translate-x-0.5 group-hover:text-[#A9B5C4]"}`}/></>}
            </NavLink>;
          })}</div>
        </section>)}
      </nav>

      <div className="shrink-0 border-t border-white/10 bg-black/10 p-4">
        {!isCustomer && !isAdmin && <div className="mb-3 rounded-2xl border border-emerald-300/15 bg-gradient-to-br from-[#174A46] to-[#183B3B] p-3.5"><div className="flex items-center gap-2 text-[#C8E8D2]"><Crown size={15}/><span className="text-[10px] font-bold tracking-wide">PAZORA SELLER</span></div><p className="mt-1.5 text-[10px] leading-4 text-[#A8C7B4]">Mağazanızı daha verimli yönetin.</p><NavLink to="/seller-plans" onClick={onClose} className="mt-2 inline-flex text-[10px] font-semibold text-white hover:underline">Planları görüntüle →</NavLink></div>}
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold text-[#C4CDD7] transition hover:bg-red-500/10 hover:text-red-300"><LogOut size={17}/><span>Çıkış yap</span></button>
        <div className="mt-3 flex items-center justify-between px-3 text-[9px] tracking-widest text-[#6F897A]"><span>PAZORA WORKSPACE</span><span>v1.1</span></div>
      </div>
    </aside>
  );
}
