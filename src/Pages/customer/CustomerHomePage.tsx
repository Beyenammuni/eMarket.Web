import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  CalendarDays,
  Percent,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getActivePromotions, type ActivePromotionProduct } from "../../api/promotions.api";
import { getActiveBusinesses, type Business } from "../../api/businesses.api";
import { BUSINESS_TYPES } from "../../shared/lib/business-types";
import { discountPercent, formatMoney } from "../../shared/lib/format";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import Card from "../../shared/ui/Card";
import Badge from "../../shared/ui/Badge";

const VALUE_PROPS = [
  {
    icon: Store,
    title: "Yerel mağazalar",
    description: "Semtinizdeki market, fırın ve kasaptan tek siparişle alın.",
  },
  {
    icon: Truck,
    title: "Kapınıza teslim",
    description: "Siparişleriniz seçtiğiniz adrese gelir, takibi tek ekrandan yapılır.",
  },
  {
    icon: CalendarDays,
    title: "Düzenli alışveriş",
    description: "Sık aldığınız ürünleri aboneliğe çevirin, her hafta otomatik gelsin.",
  },
];

const QUICK_ACTIONS = [
  {
    title: "Mağazaları Keşfet",
    description: "Size en yakın ve uygun mağazaları bulun.",
    buttonText: "Mağazaları Gör",
    icon: Store,
    path: "/customer/businesses",
  },
  {
    title: "Akıllı Alışveriş",
    description: "Bütçenize göre sepetinizi planlayın.",
    buttonText: "Planlamaya Başla",
    icon: Sparkles,
    path: "/customer/smart-shopping",
  },
  {
    title: "Alışveriş Sepetim",
    description: "Seçtiğiniz ürünleri kontrol edin ve tamamlayın.",
    buttonText: "Sepete Git",
    icon: ShoppingBag,
    path: "/customer/cart",
  },
];

export default function CustomerHomePage() {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessesLoaded, setBusinessesLoaded] = useState(false);
  const [promotionProducts, setPromotionProducts] = useState<ActivePromotionProduct[]>([]);

  useEffect(() => {
    let active = true;

    getActiveBusinesses()
      .then((items) => {
        if (active) setBusinesses(items);
      })
      .catch((error) => console.error("Failed to load active businesses:", error))
      .finally(() => {
        if (active) setBusinessesLoaded(true);
      });

    getActivePromotions()
      .then((promotions) => {
        if (active) setPromotionProducts(promotions.flatMap((promotion) => promotion.items));
      })
      .catch((error) => console.error("Failed to load active promotions:", error));

    return () => {
      active = false;
    };
  }, []);

  /** Only category chips that actually have active stores. */
  const availableCategories = useMemo(
    () =>
      BUSINESS_TYPES.filter((category) =>
        businesses.some((business) => business.typeId === category.value),
      ),
    [businesses],
  );

  const hasPromotions = promotionProducts.length > 0;

  return (
    <PageMotion className="mx-auto w-full max-w-360 space-y-10 pb-4 sm:space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[24px] border border-line bg-paper shadow-soft">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-pine-50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 -left-24 h-80 w-80 rounded-full bg-sand-50 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-10 p-7 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:p-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-pine-200 bg-pine-50 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-pine-700">
              <Sparkles size={13} />
              PAZORA ALIŞVERİŞ DÜNYASI
            </span>

            <h1 className="mt-6 max-w-xl text-[2.4rem] font-extrabold leading-[1.1] tracking-[-0.04em] text-ink sm:text-5xl">
              Günlük ihtiyaçlarınız,
              <span className="block text-pine-700">tek bir yerde.</span>
            </h1>

            <p className="mt-5 max-w-lg text-[15px] leading-8 text-ink-muted">
              Market ürünlerinden ev ihtiyaçlarına, kişisel bakımdan düzenli
              aboneliklere kadar farklı mağazaları keşfedin. İhtiyacınız olan
              her şey burada.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" iconRight={<ArrowRight size={16} />} onClick={() => navigate("/customer/businesses")}>
                Mağazaları Keşfet
              </Button>
              <Button variant="secondary" size="lg" icon={<ShoppingBag size={16} />} onClick={() => navigate("/customer/cart")}>
                Sepetime Git
              </Button>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-3 border-t border-line pt-6 sm:grid-cols-3">
              {VALUE_PROPS.map((prop) => {
                const Icon = prop.icon;
                return (
                  <div key={prop.title} className="flex items-start gap-2.5">
                    <Icon size={16} className="mt-0.5 shrink-0 text-pine-600" strokeWidth={1.9} />
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{prop.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-ink-muted">{prop.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity panel */}
          <aside className="rounded-[18px] border border-line bg-mist/60 p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-pine-600">
              Bugünkü Pazora
            </p>
            <p className="mt-4 text-[2rem] font-extrabold leading-none tracking-tight text-ink tabular-nums">
              {businessesLoaded ? businesses.length : "—"}
            </p>
            <p className="mt-1 text-[13px] text-ink-muted">
              {businessesLoaded
                ? businesses.length > 0
                  ? "aktif mağaza alışverişinize hazır"
                  : "henüz mağaza bulunmuyor"
                : "aktif mağaza yükleniyor..."}
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-[12px] bg-paper px-4 py-3 shadow-soft">
                <span className="flex items-center gap-2 text-[13px] font-medium text-ink-soft">
                  <Percent size={15} className="text-sand-600" />
                  Kampanyalı ürün
                </span>
                <span className="text-[13px] font-bold text-ink tabular-nums">
                  {promotionProducts.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-[12px] bg-paper px-4 py-3 shadow-soft">
                <span className="flex items-center gap-2 text-[13px] font-medium text-ink-soft">
                  <ShieldCheck size={15} className="text-pine-600" />
                  Beslenme desteği
                </span>
                <span className="text-[13px] font-bold text-ink">Aktif</span>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="mt-4 -ml-2"
              iconRight={<ArrowRight size={14} />}
              onClick={() => navigate("/customer/health-profile")}
            >
              Sağlık profilini düzenle
            </Button>
          </aside>
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="home-categories-title">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="home-categories-title" className="text-xl font-extrabold tracking-tight text-ink">
              Kategoriler
            </h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              {availableCategories.length > 0
                ? "Alışverişe açık mağaza kategorileri"
                : "Mağazalar yüklendiğinde kategoriler burada listelenir"}
            </p>
          </div>
          <Button variant="ghost" size="sm" iconRight={<ArrowRight size={14} />} onClick={() => navigate("/customer/businesses")}>
            Tümü
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {availableCategories.slice(0, 12).map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => navigate(`/customer/businesses?typeId=${category.value}`)}
              className="group flex items-center gap-3 rounded-[14px] border border-line bg-paper p-4 text-left shadow-soft transition-all duration-150 hover:-translate-y-0.5 hover:border-pine-300 hover:shadow-raised"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700 transition-colors group-hover:bg-pine-100">
                <Store size={18} strokeWidth={1.8} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-ink">{category.label}</span>
                <span className="mt-0.5 block text-[11px] text-ink-muted tabular-nums">
                  {businesses.filter((business) => business.typeId === category.value).length} mağaza
                </span>
              </span>
            </button>
          ))}
          {businessesLoaded && availableCategories.length === 0 && (
            <div className="col-span-full rounded-[14px] border border-dashed border-line bg-paper px-6 py-10 text-center text-sm text-ink-muted">
              Şu anda alışverişe açık mağaza bulunmuyor. Daha sonra tekrar kontrol edin.
            </div>
          )}
        </div>
      </section>

      {/* Promotions */}
      {hasPromotions && (
        <section aria-labelledby="home-promotions-title">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 id="home-promotions-title" className="text-xl font-extrabold tracking-tight text-ink">
                  Kampanyalı ürünler
                </h2>
                <Badge tone="pine">{promotionProducts.length} ürün</Badge>
              </div>
              <p className="mt-1 text-[13px] text-ink-muted">
                Mağazaların bugün geçerli indirimleri
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {promotionProducts.slice(0, 10).map((product) => {
              const percent = discountPercent(product.originalPrice, product.discountedPrice);
              return (
                <button
                  key={product.productId}
                  type="button"
                  onClick={() => navigate(`/customer/businesses/${product.businessId}`)}
                  className="group flex flex-col overflow-hidden rounded-[14px] border border-line bg-paper text-left shadow-soft transition-all duration-150 hover:-translate-y-0.5 hover:shadow-raised"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-mist-deep">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.productName}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-ink-faint">
                        <Package size={26} strokeWidth={1.6} />
                      </span>
                    )}
                    {percent > 0 && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-sand-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        %{percent}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="line-clamp-2 text-[13px] font-semibold leading-5 text-ink">
                      {product.productName}
                    </p>
                    <div className="mt-auto flex items-baseline gap-2 pt-3">
                      <span className="text-sm font-extrabold text-pine-700 tabular-nums">
                        {formatMoney(product.discountedPrice)}
                      </span>
                      {percent > 0 && (
                        <span className="text-[11px] text-ink-faint line-through tabular-nums">
                          {formatMoney(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Quick actions */}
      <section aria-labelledby="home-actions-title">
        <h2 id="home-actions-title" className="text-xl font-extrabold tracking-tight text-ink">
          Hızlı işlemler
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Card key={action.title} className="p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-raised">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-[15px] font-bold tracking-tight text-ink">{action.title}</h3>
                <p className="mt-1.5 text-[13px] leading-6 text-ink-muted">{action.description}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  iconRight={<ArrowRight size={14} />}
                  onClick={() => navigate(action.path)}
                >
                  {action.buttonText}
                </Button>
              </Card>
            );
          })}
        </div>
      </section>
    </PageMotion>
  );
}
