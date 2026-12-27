import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, UserRound } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import NotificationsMenu from "../shared/ui/NotificationsMenu";

const SELLER_PAGE_META: Record<string, { title: string; description: string }> = {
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

const ADMIN_PAGE_META: Record<string, { title: string; description: string }> = {
  "/admin": { title: "Yönetim merkezi", description: "Pazora platformunu, mağazaları ve finansal operasyonları yönetin." },
  "/admin/marketplace-approvals": { title: "Ödeme mutabakatı", description: "Ödeme sağlayıcısı onay kuyruğunu yönetin." },
};

type WorkspaceHeaderProps = {
  onMenuClick: () => void;
};

export default function WorkspaceHeader({ onMenuClick }: WorkspaceHeaderProps) {
  const { role } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = role === "Admin" || role === "SuperAdmin";

  const pageMeta =
    ADMIN_PAGE_META[location.pathname] ??
    SELLER_PAGE_META[location.pathname] ??
    (location.pathname.startsWith("/businesses/")
      ? { title: "Mağaza detayları", description: "Mağaza bilgilerinizi ve operasyonlarınızı yönetin." }
      : {
          title: isAdmin ? "Pazora Yönetim" : "Pazora Seller",
          description: isAdmin ? "Platform yönetimi" : "Mağazanızı tek bir yerden yönetin.",
        });

  return (
    <header className="sticky top-0 z-40 h-17 shrink-0 border-b border-line bg-paper/92 backdrop-blur-xl">
      <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Left: menu + page identity */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Menüyü aç"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-mist/60 text-ink-soft transition-colors hover:border-pine-300 hover:bg-pine-50 hover:text-pine-700 lg:hidden"
          >
            <Menu size={20} strokeWidth={1.9} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-ink sm:text-[17px]">
              {pageMeta.title}
            </h1>
            <p className="mt-0.5 hidden truncate text-xs text-ink-muted sm:block">
              {pageMeta.description}
            </p>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <NotificationsMenu enabled />

          <div className="mx-1 hidden h-7 w-px bg-line sm:block" />

          {/* Profile */}
          <button
            type="button"
            onClick={() => navigate(isAdmin ? "/admin" : "/dashboard")}
            aria-label="Profil"
            className="group flex items-center gap-2.5 rounded-[10px] py-1.5 pl-1.5 pr-2 transition-colors hover:bg-mist"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-sm font-bold text-white ${
                isAdmin ? "bg-sand-500" : "bg-pine-700"
              }`}
            >
              <UserRound size={17} />
            </span>
            <span className="hidden min-w-0 text-left sm:block">
              <span className="block text-xs font-bold leading-4.5 text-ink">
                {isAdmin ? "Admin" : "Seller"}
              </span>
              <span className="block text-[11px] leading-4 text-ink-muted">
                {isAdmin ? "Platform Yönetimi" : "Mağaza Yönetimi"}
              </span>
            </span>
            <ChevronDown
              size={14}
              className="hidden text-ink-muted transition-transform group-hover:translate-y-0.5 sm:block"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
