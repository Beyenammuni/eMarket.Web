import { Link } from "react-router-dom";
import PazoraLogo from "../brand/PazoraLogo";

const shoppingLinks = [
  { to: "/customer/businesses", label: "Mağazaları Keşfet" },
  { to: "/customer/smart-shopping", label: "Akıllı Alışveriş" },
  { to: "/customer/orders", label: "Siparişlerim" },
  { to: "/customer/subscriptions", label: "Aboneliklerim" },
];

const accountLinks = [
  { to: "/customer/profile", label: "Profilim" },
  { to: "/customer/health-profile", label: "Sağlık Profilim" },
  { to: "/customer/nutrition-recipes", label: "Beslenme ve Tarifler" },
  { to: "/customer/address", label: "Adreslerim" },
];

const StorefrontFooter = () => {
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <PazoraLogo compact />

            <p className="mt-4 max-w-md text-[13px] leading-7 text-ink-muted">
              Günlük hayatın tüm ihtiyaçları, tek bir yerde. Market ürünlerinden ev
              ihtiyaçlarına ve kişisel bakıma kadar farklı mağazaları Pazora'da keşfedin.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="rounded-[10px] bg-pine-50 px-3 py-2 text-xs font-semibold text-pine-700">
                Güvenilir alışveriş
              </span>
              <span className="rounded-[10px] bg-mist px-3 py-2 text-xs font-medium text-ink-muted">
                Yerel mağazalar
              </span>
            </div>
          </div>

          {/* Shopping */}
          <nav aria-label="Alışveriş">
            <h3 className="text-[13px] font-bold text-ink">Alışveriş</h3>
            <ul className="mt-5 space-y-3">
              {shoppingLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[13px] text-ink-muted transition-colors hover:text-pine-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account */}
          <nav aria-label="Hesabım">
            <h3 className="text-[13px] font-bold text-ink">Hesabım</h3>
            <ul className="mt-5 space-y-3">
              {accountLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[13px] text-ink-muted transition-colors hover:text-pine-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-line py-6 sm:flex-row">
          <p className="text-xs text-ink-faint">
            © {new Date().getFullYear()} Pazora. Tüm hakları saklıdır.
          </p>
          <p className="text-xs text-ink-faint">
            Pazora — yerel mağazaları ve günlük ihtiyaçlarınızı buluşturan alışveriş deneyimi.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default StorefrontFooter;
