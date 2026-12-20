
import { Link } from "react-router-dom";
import PazoraLogo from "../brand/PazoraLogo";

const StorefrontFooter = () => {
  return (
    <footer className="pazora-storefront-footer mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-10 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">

          {/* Brand */}
          <div className="lg:col-span-2">
            <PazoraLogo />

            <p className="mt-4 max-w-md text-sm leading-7 text-gray-500">
              Günlük hayatın tüm ihtiyaçları, tek bir yerde.
              Market ürünlerinden ev ihtiyaçlarına ve kişisel bakıma
              kadar farklı mağazaları Pazora'da keşfedin.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="rounded-md bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                Güvenilir alışveriş
              </span>
              <span className="rounded-md bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600">
                Adıyaman
              </span>
            </div>
          </div>

          {/* Shopping */}
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              Alışveriş
            </h3>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  to="/customer/businesses"
                  className="text-sm text-gray-500 transition-colors hover:text-green-700"
                >
                  Mağazaları Keşfet
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              Pazora
            </h3>

            <p className="mt-5 max-w-xs text-sm leading-6 text-gray-500">
              Yerel mağazaları ve günlük ihtiyaçlarınızı
              tek bir alışveriş deneyiminde buluşturuyoruz.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col gap-3 border-t border-gray-100 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} Pazora. Tüm hakları saklıdır.
          </p>

          <p className="text-xs font-medium text-gray-400">
            Günlük ihtiyaçlarınız için, tek adres.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default StorefrontFooter;
