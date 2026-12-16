import {
  Store,
  ShoppingBag,
  ArrowRight,
  Package,
  ShieldCheck,
  Truck,
  CalendarDays,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getActivePromotions,
  type ActivePromotionProduct,
} from "../../api/promotions.api";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import PageMotion from "../../components/animations/PageMotion";
import {
  getActiveBusinesses,
  type Business,
} from "../../api/businesses.api";

const quickActions = [
  {
    title: "Mağazaları Keşfet",
    description: "Farklı mağazaları keşfedin, ihtiyaçlarınıza uygun ürünleri bulun.",
    buttonText: "Mağazaları Gör",
    icon: Store,
    path: "/customer/businesses",
    iconStyle: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Alışveriş Sepetim",
    description: "Seçtiğiniz ürünleri kontrol edin ve alışverişinizi tamamlayın.",
    buttonText: "Sepete Git",
    icon: ShoppingBag,
    path: "/customer/cart",
    iconStyle: "bg-orange-50 text-orange-600",
  },
  {
    title: "Aboneliklerim",
    description: "Aboneliklerinizi ve planlanan teslimatlarınızı yönetin.",
    buttonText: "Abonelikleri Gör",
    icon: CalendarDays,
    path: "/customer/subscriptions",
    iconStyle: "bg-lime-50 text-lime-700",
  },
];

const benefits = [
  {
    icon: Package,
    title: "Geniş Ürün Seçenekleri",
    description: "Günlük ihtiyaçlarınızı farklı mağazalarda keşfedin.",
  },
  {
    icon: Truck,
    title: "Kolay Sipariş Takibi",
    description: "Siparişlerinizi tek yerden takip edin.",
  },
  {
    icon: ShieldCheck,
    title: "Pratik Alışveriş",
    description: "Sepetinizi ve aboneliklerinizi kolayca yönetin.",
  },
];

const collections = [
  {
    title: "Market & Gıda",
    subtitle: "Günlük alışveriş",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85",
    imageAlt: "Taze market ürünleri",
  },
  {
    title: "Ev & Temizlik",
    subtitle: "Eviniz için ihtiyaçlar",
    image:
      "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=85",
    imageAlt: "Ev temizlik ürünleri",
  },
  {
    title: "Kişisel Bakım",
    subtitle: "Kendinize iyi bakın",
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85",
    imageAlt: "Kişisel bakım ürünleri",
  },
  {
    title: "İçecek & Yaşam",
    subtitle: "Günlük yaşamın parçası",
    image:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=85",
    imageAlt: "İçecek çeşitleri",
  },
];

const businessTypes = [
  {
    id: 1,
    name: "Pakal Market",
    image:
      "https://images.unsplash.com/photo-1601600576337-c1d8a0d1373c?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 2,
    name: "Süpermarket",
    image:
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 3,
    name: "Fırın",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 4,
    name: "Restoran",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 5,
    name: "Eczane",
    image:
      "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 6,
    name: "Kozmetik",
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 7,
    name: "Elektronik",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 8,
    name: "Giyim",
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 9,
    name: "Ev & Mobilya",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 10,
    name: "Kasap",
    image:
      "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 11,
    name: "Balıkçı",
    image:
      "https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 12,
    name: "Meyve & Sebze",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 13,
    name: "Kafe",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 14,
    name: "Tatlı & Pastane",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 15,
    name: "Pet Shop",
    image:
      "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 16,
    name: "Kitapçı",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 17,
    name: "Takı & Mücevher",
    image:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 18,
    name: "Spor & Fitness",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 19,
    name: "Çiçek & Hediye",
    image:
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: 20,
    name: "Diğer Mağazalar",
    image:
      "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=700&q=85",
  },
];

const businessTypeNames: Record<number, string> = {
  1: "Market / Bakkal",
  2: "Süpermarket",
  3: "Fırın",
  4: "Restoran",
  5: "Eczane",
  6: "Kozmetik",
  7: "Elektronik",
  8: "Giyim",
  9: "Ev ve Mobilya",
  10: "Kasap",
  11: "Balıkçı",
  12: "Manav",
  13: "Kafe",
  14: "Tatlı ve Pastane",
  15: "Pet Shop",
  16: "Kitapçı",
  17: "Kuyumcu",
  18: "Spor ve Fitness",
  19: "Çiçek ve Hediye",
  20: "Diğer",
};

function getBusinessTypeName(typeId: number): string {
  return businessTypeNames[typeId] ?? "Diğer";
}
export default function CustomerHomePage() {
  const navigate = useNavigate();
const [activeBusinesses, setActiveBusinesses] = useState<Business[]>([]);
const [businessesLoaded, setBusinessesLoaded] = useState(false);
const [promotionProducts, setPromotionProducts] = useState<
  ActivePromotionProduct[]
>([]);

useEffect(() => {
  let isMounted = true;

  getActivePromotions()
    .then((promotions) => {
      if (isMounted) {
        setPromotionProducts(
          promotions.flatMap((promotion) => promotion.items)
        );
      }
    })
    .catch((error) => {
      console.error("Failed to load active promotions:", error);
    });

  return () => {
    isMounted = false;
  };
}, []);
useEffect(() => {
  const loadActiveBusinesses = async () => {
    try {
      const businesses = await getActiveBusinesses();
      setActiveBusinesses(businesses);
    } catch (error) {
      console.error("Failed to load active businesses:", error);
    } finally {
      setBusinessesLoaded(true);
    }
  };

  loadActiveBusinesses();
}, []);
const availableCategories = businessTypes.filter((category) =>
  activeBusinesses.some(
    (business) => business.typeId === category.id
  )
);
const formatPrice = (price: number, currency: string) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: currency || "TRY",
  }).format(price);

const getDiscountPercentage = (
  originalPrice: number,
  discountedPrice: number
) =>
  originalPrice > 0
    ? Math.round(
        ((originalPrice - discountedPrice) / originalPrice) * 100
      )
    : 0;

  return (
    <PageMotion className="mx-auto w-full max-w-7xl space-y-9 pb-6 sm:space-y-12">
      {/* Hero */}
{/* Hero */}
<PageMotion>
  <motion.section
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
    className="relative overflow-hidden bg-white"
  >
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
      {/* Hero Content */}
      <div className="relative z-10">
        <div className="mb-6 inline-flex items-center gap-2 border-l-2 border-emerald-600 pl-3">
          <span className="text-xs font-bold tracking-[0.2em] text-emerald-700">
            PAZORA
          </span>
          <span className="text-xs font-medium tracking-wide text-gray-400">
            ALIŞVERİŞ DÜNYASI
          </span>
        </div>

        <h1 className="max-w-xl text-4xl font-bold leading-[1.15] tracking-tight text-gray-950 sm:text-5xl lg:text-[3.6rem]">
          Günlük ihtiyaçlarınız,
          <span className="block text-emerald-700">
            tek bir yerde.
          </span>
        </h1>

        <p className="mt-6 max-w-lg text-base leading-8 text-gray-500 sm:text-lg">
          Market ürünlerinden ev ihtiyaçlarına, kişisel bakımdan daha
          fazlasına kadar farklı mağazaları keşfedin. İhtiyacınız olan
          her şey için alışverişe başlayın.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <button
            onClick={() => navigate("/customer/businesses")}
            className="inline-flex items-center gap-3 bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Mağazaları Keşfet
            <ArrowRight size={17} />
          </button>

          <button
            onClick={() => navigate("/customer/cart")}
            className="inline-flex items-center gap-3 border border-gray-200 bg-white px-6 py-3.5 text-sm font-semibold text-gray-700 transition hover:border-emerald-600 hover:text-emerald-700"
          >
            <ShoppingBag size={17} />
            Sepetime Git
          </button>
        </div>

        <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t border-gray-100 pt-6">
          <span className="flex items-center gap-2 text-sm text-gray-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Farklı mağazalar
          </span>
          <span className="flex items-center gap-2 text-sm text-gray-500">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            Günlük ihtiyaçlar
          </span>
        </div>
      </div>

      {/* Hero Collection Images */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {collections.map((item, index) => (
          <motion.div
            key={`${item.title}-${index}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: index * 0.1 }}
            className={`group relative overflow-hidden bg-gray-100 ${
              index % 2 === 1 ? "mt-7" : ""
            }`}
          >
            <div className="aspect-4/5 overflow-hidden">
              <img
                src={item.image}
                alt={item.imageAlt}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
            </div>

            <div className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-white sm:text-base">
                {item.title}
              </h3>
            </div>
          </motion.div>
        ))}
      </div>
    </div>

    <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-emerald-50/70 blur-3xl" />
    <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-orange-50/60 blur-3xl" />
  </motion.section>
</PageMotion>  


{/* Categories */}
{businessesLoaded && availableCategories.length > 0 && (
  <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <span className="text-xs font-bold tracking-[0.18em] text-emerald-700">
          PAZORA COLLECTION
        </span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
          Alışveriş Kategorileri
        </h2>
        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          İhtiyacınıza uygun mağazaları kategorilere göre keşfedin.
        </p>
      </div>

      <button
        onClick={() => navigate("/customer/businesses")}
        className="hidden items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900 sm:flex"
      >
        Tüm Mağazalar
        <ArrowRight size={17} />
      </button>
    </div>

    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {availableCategories.map((category, index) => {
        const businessCount = activeBusinesses.filter(
          (business) => business.typeId === category.id
        ).length;

        return (
          <motion.button
            key={category.id}
            type="button"
            onClick={() =>
              navigate(`/customer/businesses?typeId=${category.id}`)
            }
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: index * 0.04 }}
            whileHover={{ y: -5 }}
            className="group overflow-hidden border border-gray-100 bg-white text-left shadow-sm transition-all duration-300 hover:border-emerald-200 hover:shadow-lg"
          >
            <div className="relative aspect-5/4 overflow-hidden bg-gray-100">
              <img
                src={category.image}
                alt={getBusinessTypeName(category.id)}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-transparent opacity-70" />
            </div>

            <div className="flex items-center justify-between gap-2 p-4">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-gray-900 transition-colors group-hover:text-emerald-700 sm:text-base">
                  {getBusinessTypeName(category.id)}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {businessCount} mağaza
                </p>
              </div>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-gray-200 text-gray-400 transition-all group-hover:border-emerald-600 group-hover:bg-emerald-700 group-hover:text-white">
                <ArrowRight size={15} />
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>

    <button
      onClick={() => navigate("/customer/businesses")}
      className="mt-6 flex w-full items-center justify-center gap-2 border border-gray-200 py-3 text-sm font-semibold text-gray-700 transition hover:border-emerald-600 hover:text-emerald-700 sm:hidden"
    >
      Tüm Mağazaları Gör
      <ArrowRight size={16} />
    </button>
  </section>
)}



{/* Special Offers */}
{promotionProducts.length > 0 && (
  <section className="bg-gray-50 py-16">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-9 flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-[0.18em] text-orange-600">
            PAZORA FIRSATLARI
          </span>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            Kaçırılmayacak Fırsatlar
          </h2>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Mağazalardan seçilen avantajlı ürünleri keşfedin.
          </p>
        </div>

        <button
          onClick={() => navigate("/customer/businesses")}
          className="hidden items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900 sm:flex"
        >
          Alışverişe Başla
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {promotionProducts.slice(0, 8).map((product) => (
          <motion.article
            key={product.productId}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.25 }}
            className="group overflow-hidden border border-gray-100 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl"
          >
            <div className="relative aspect-square overflow-hidden bg-gray-100">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.productName}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-300">
                  <Package size={42} strokeWidth={1.2} />
                </div>
              )}

              <span className="absolute left-3 top-3 bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
               %{getDiscountPercentage(
  product.originalPrice,
  product.discountedPrice
)} İndirim
              </span>
            </div>

            <div className="p-3 sm:p-4">
              <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-gray-900 transition-colors group-hover:text-emerald-700">
                {product.productName}
              </h3>

              <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-lg font-bold text-emerald-700">
                  {formatPrice(product.discountedPrice, product.currency)}
                </span>

                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(product.originalPrice, product.currency)}
                </span>
              </div>

              <button
                onClick={() =>
                  navigate(`/customer/businesses/${product.businessId}`)
                }
                className="mt-4 flex w-full items-center justify-center gap-2 border border-emerald-700 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-700 hover:text-white sm:text-sm"
              >
                Mağazayı Keşfet
                <ArrowRight size={15} />
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  </section>
)}



  
{/* Quick Actions */}
<section>
  <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <span className="text-xs font-bold tracking-[0.18em] text-emerald-700">
        PAZORA SERVICES
      </span>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
        Hızlı Erişim
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        Alışverişinizi ve hesabınızı kolayca yönetin.
      </p>
    </div>
  </div>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {quickActions.map((action, index) => {
      const Icon = action.icon;

      return (
        <motion.button
          key={action.path}
          type="button"
          onClick={() => navigate(action.path)}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: index * 0.07 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.99 }}
          className="group relative flex min-h-52.5 flex-col overflow-hidden border border-gray-200 bg-white p-5 text-left transition-all duration-300 hover:border-emerald-200 hover:shadow-lg sm:p-6"
        >
          <div className="flex items-start justify-between">
            <div
              className={`flex h-12 w-12 items-center justify-center ${action.iconStyle}`}
            >
              <Icon size={23} strokeWidth={1.7} />
            </div>

            <span className="flex h-9 w-9 items-center justify-center border border-gray-100 text-gray-400 transition-all group-hover:border-emerald-600 group-hover:bg-emerald-700 group-hover:text-white">
              <ArrowRight size={17} />
            </span>
          </div>

          <h3 className="mt-6 text-base font-bold text-gray-950">
            {action.title}
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            {action.description}
          </p>

          <div className="mt-auto flex items-center gap-2 pt-5 text-sm font-bold text-emerald-700">
            {action.buttonText}
            <ArrowRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </div>

          <div className="absolute bottom-0 left-0 h-0.75 w-0 bg-emerald-600 transition-all duration-300 group-hover:w-full" />
        </motion.button>
      );
    })}
  </div>
</section>

{/* Subscription Feature */}
<motion.section
  initial={{ opacity: 0, y: 14 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.4 }}
  className="relative overflow-hidden border border-emerald-100 bg-[#f5faf7]"
>
  <div className="relative grid items-center gap-8 px-6 py-9 sm:px-9 sm:py-11 lg:grid-cols-[1fr_auto] lg:px-12">
    <div className="relative z-10">
      <div className="inline-flex items-center gap-2 border border-emerald-100 bg-white px-3 py-2 text-xs font-bold text-emerald-700">
        <CalendarDays size={15} />
        PAZORA ABONELİK
      </div>

      <h2 className="mt-5 max-w-2xl text-2xl font-bold leading-tight tracking-tight text-gray-950 sm:text-3xl">
        Alışverişinizi önceden planlayın.
        <span className="mt-1 block text-emerald-700">
          Abonelik kolaylığını keşfedin.
        </span>
      </h2>

      <p className="mt-4 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
        Düzenli ihtiyaçlarınız için abonelik sunan mağazaları keşfedin.
        Ürünlerinizi seçin, teslimat gününüzü belirleyin ve alışverişinizi
        daha kolay yönetin.
      </p>

      <motion.button
        type="button"
        onClick={() => navigate("/customer/businesses")}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/20"
      >
        Abonelik Sunan Mağazaları Keşfet
        <ArrowRight size={17} />
      </motion.button>
    </div>

    <div className="relative hidden h-44 w-44 items-center justify-center lg:flex">
      <div className="absolute inset-0 border border-emerald-200" />
      <div className="absolute inset-3 border border-emerald-100" />
      <CalendarDays
        size={66}
        strokeWidth={1.1}
        className="relative text-emerald-700"
      />
      <span className="absolute -right-2 top-5 h-3 w-3 bg-orange-500" />
      <span className="absolute -bottom-1 left-5 h-2 w-2 bg-emerald-500" />
    </div>
  </div>

  <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-emerald-100/50 blur-3xl" />
</motion.section>

{/* Benefits */}
<section className="border border-gray-200 bg-white px-5 py-7 sm:px-8 sm:py-9">
  <div className="flex flex-col gap-2">
    <span className="text-xs font-bold tracking-[0.18em] text-emerald-700">
      NEDEN PAZORA?
    </span>

    <h2 className="text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
      Pazora ile alışveriş daha kolay
    </h2>

    <p className="text-sm text-gray-500">
      Günlük alışverişiniz için ihtiyacınız olan kolaylık bir arada.
    </p>
  </div>

  <div className="mt-8 grid gap-7 sm:grid-cols-3 sm:gap-6">
    {benefits.map((benefit, index) => {
      const Icon = benefit.icon;

      return (
        <motion.div
          key={benefit.title}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: index * 0.08 }}
          className="flex items-start gap-4"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-emerald-50 text-emerald-700">
            <Icon size={22} strokeWidth={1.6} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-950">
              {benefit.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              {benefit.description}
            </p>
          </div>
        </motion.div>
      );
    })}
  </div>
</section>

    </PageMotion>
  );
}
