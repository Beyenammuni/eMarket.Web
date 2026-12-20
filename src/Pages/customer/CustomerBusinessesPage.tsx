import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Store,
  ArrowRight,
  ShoppingBag,
  
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  getActiveBusinesses,
  type Business,
} from "../../api/businesses.api";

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

function getBusinessTypeName(typeId: number) {
  return businessTypeNames[typeId] ?? "Diğer";
}

export default function CustomerBusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
const [searchParams, setSearchParams] = useSearchParams();
const selectedTypeId = searchParams.get("typeId");
const availableCategories = useMemo(() => {
  const categories = new Map<
    number,
    { typeId: number; typeName: string; count: number }
  >();

  businesses.forEach((business) => {
    const existing = categories.get(business.typeId);

    if (existing) {
      existing.count++;
    } else {
      categories.set(business.typeId, {
        typeId: business.typeId,
        typeName: business.typeName,
        count: 1,
      });
    }
  });

  return Array.from(categories.values()).sort((a, b) =>
  getBusinessTypeName(a.typeId).localeCompare(
    getBusinessTypeName(b.typeId),
    "tr"
  )
);
}, [businesses]);

function handleCategoryChange(typeId: number | null) {
  const params = new URLSearchParams(searchParams);

  if (typeId === null) {
    params.delete("typeId");
  } else {
    params.set("typeId", String(typeId));
  }

  if (search.trim()) {
    params.set("search", search.trim());
  } else {
    params.delete("search");
  }

  setSearchParams(params);
}
useEffect(() => {
  setSearch(searchParams.get("search") ?? "");
}, [searchParams]);

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const data = await getActiveBusinesses();
        setBusinesses(data);
      } catch (error) {
        console.error("Load active businesses error:", error);
        setError("Mağazalar yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    }

    loadBusinesses();
  }, []);

const filteredBusinesses = useMemo(() => {
  const query = search.trim().toLowerCase();

  return businesses.filter((business) => {
    const matchesCategory =
      !selectedTypeId ||
      business.typeId === Number(selectedTypeId);

    const matchesSearch =
      !query ||
      `${business.name} ${getBusinessTypeName(business.typeId)}`
        .toLowerCase()
        .includes(query);

    return matchesCategory && matchesSearch;
  });
}, [businesses, search, selectedTypeId]);

  if (loading) {
    return (
      <div className="pazora-marketplace-page space-y-8">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200" />
        <div className="h-12 w-full animate-pulse rounded-2xl bg-gray-200" />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="h-40 animate-pulse rounded-2xl bg-gray-100" />
              <div className="mt-5 h-5 w-2/3 animate-pulse rounded bg-gray-200" />
              <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-gray-100" />
              <div className="mt-6 h-11 animate-pulse rounded-xl bg-gray-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="text-lg font-bold text-red-800">
          Bir sorun oluştu
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>
      </div>
    );
  }

  if (businesses.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-green-600">
            <Store size={34} />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            Henüz aktif mağaza yok
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Şu anda alışveriş yapabileceğiniz aktif bir mağaza
            bulunmuyor. Daha sonra tekrar kontrol edin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
   
{/* Marketplace Intro */}
<section className="relative overflow-hidden border border-gray-100 bg-white px-6 py-7 shadow-sm sm:px-8 sm:py-9">
  {/* Decorative accents */}
  <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-green-50" />
  <div className="pointer-events-none absolute -right-4 bottom-0 h-32 w-32 rounded-full bg-orange-50/70 blur-2xl" />

  <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
    <div className="max-w-2xl">
      <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-green-700">
        <span className="h-2 w-2 rounded-full bg-orange-500" />
        Pazora Alışveriş Dünyası
      </div>

      <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-gray-950 sm:text-3xl">
        Aradığınız her şey,
        <span className="text-green-700"> tek bir yerde.</span>
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
        Farklı mağazaları keşfedin, ihtiyaçlarınızı kolayca bulun
        ve alışverişin keyfini çıkarın.
      </p>
    </div>

    <div className="relative flex shrink-0 items-center gap-4 border-t border-gray-100 pt-5 sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0">
      <div className="flex h-12 w-12 items-center justify-center bg-green-50 text-green-700">
        <Store size={25} strokeWidth={1.7} />
      </div>

      <div>
        <p className="text-2xl font-extrabold tracking-tight text-gray-950">
          {businesses.length}
        </p>
        <p className="mt-0.5 text-xs font-medium text-gray-500">
          Aktif mağaza
        </p>
      </div>
    </div>
  </div>
</section>


      {/* Search */}
      <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Mağaza veya kategori ara..."
            className="h-12 w-full rounded-2xl border border-gray-200 bg-gray-50 pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-500/10"
          />
        </div>
      </section>

{/* Category Navigation */}
<section className="border-b border-gray-100 pb-4">
  <div className="mb-3 flex items-center justify-between">
    <h3 className="text-sm font-bold text-gray-900">
      Kategoriler
    </h3>

    <span className="text-xs text-gray-400">
      {availableCategories.length} kategori
    </span>
  </div>

  <div
    className="flex gap-2 overflow-x-auto pb-2"
    style={{ scrollbarWidth: "none" }}
    role="group"
    aria-label="Mağaza kategorileri"
  >
    {/* All Stores */}
    <button
      type="button"
      aria-pressed={!selectedTypeId}
      onClick={() => handleCategoryChange(null)}
      className={`flex min-h-11 shrink-0 items-center gap-2 border px-4 text-sm font-semibold transition-all duration-200 ${
        !selectedTypeId
          ? "border-green-700 bg-green-700 text-white shadow-sm"
          : "border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:text-green-700"
      }`}
    >
      <Store size={15} />
      Tümü
      <span className={`text-xs ${
        !selectedTypeId ? "text-green-100" : "text-gray-400"
      }`}>
        {businesses.length}
      </span>
    </button>

    {/* Available Categories */}
    {availableCategories.map((category) => {
      const isSelected =
        selectedTypeId === String(category.typeId);

      return (
        <button
          key={category.typeId}
          type="button"
          aria-pressed={isSelected}
          onClick={() =>
            handleCategoryChange(category.typeId)
          }
          className={`flex min-h-11 shrink-0 items-center gap-2 border px-4 text-sm font-semibold transition-all duration-200 ${
            isSelected
              ? "border-green-700 bg-green-700 text-white shadow-sm"
              : "border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:text-green-700"
          }`}
        >
         {getBusinessTypeName(category.typeId)}

          <span className={`text-xs ${
            isSelected ? "text-green-100" : "text-gray-400"
          }`}>
            {category.count}
          </span>
        </button>
      );
    })}
  </div>
</section>

    {/* Result header */}
<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
  <div>
    <h2 className="text-xl font-bold text-gray-900">
      {selectedTypeId
  ? getBusinessTypeName(Number(selectedTypeId))
  : "Tüm mağazalar"}
    </h2>

    <p className="mt-1 text-sm text-gray-500">
      {filteredBusinesses.length} mağaza listeleniyor
    </p>
  </div>

  {selectedTypeId && (
    <button
      type="button"
      onClick={() => navigate("/customer/businesses")}
      className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800"
    >
      <Store size={16} />
      Tüm mağazaları gör
      <ArrowRight size={15} />
    </button>
  )}
</div>

      {/* Empty search result */}
      {filteredBusinesses.length === 0 ? (
        <div className="rounded-3xl border border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
            <Search size={28} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-gray-900">
            Mağaza bulunamadı
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Arama kelimenizi değiştirerek tekrar deneyin.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredBusinesses.map((business) => (
            <article
              key={business.id}
              className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              
{/* Store visual */}
<div className="group/visual relative h-48 overflow-hidden bg-linear-to-br from-green-100 via-emerald-50 to-orange-50">

  {/* Decorative background */}
  <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full border-28 border-green-500/5" />
  <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-orange-400/10 blur-2xl" />

  {/* Active status */}
  <div className="absolute left-5 top-5 z-10">
    <span className="inline-flex items-center gap-2 border border-green-100 bg-white px-3 py-1.5 text-xs font-bold text-green-700 shadow-sm">
      <span className="h-2 w-2 rounded-full bg-green-500" />
      Aktif Mağaza
    </span>
  </div>

  {/* Store icon */}
  <div className="absolute inset-0 flex items-center justify-center">
    <div className="flex h-24 w-24 items-center justify-center border border-white/80 bg-white/90 text-green-700 shadow-xl shadow-green-900/5 transition duration-500 group-hover/visual:scale-110 group-hover/visual:-rotate-3">
      <Store size={43} strokeWidth={1.5} />
    </div>
  </div>

  {/* Bottom decorative label */}
  <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-white/50 to-transparent" />

  <div className="absolute bottom-4 right-5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-green-800/70">
    <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
    PAZORA MARKETPLACE
  </div>
</div>

             
{/* Store info */}
<div className="p-5">
  <div className="flex min-h-19 items-start justify-between gap-3">
    <div className="min-w-0">
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-green-700">
        PAZORA STORE
      </p>

      <h3 className="truncate text-xl font-extrabold tracking-tight text-gray-950">
        {business.name}
      </h3>

      <div className="mt-2 inline-flex items-center gap-1.5 border border-gray-100 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600">
        <Store size={13} className="text-green-600" />
<span className="truncate">
  {getBusinessTypeName(business.typeId)}
</span>      </div>
    </div>

    <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-green-100 bg-green-50 text-green-700">
      <ArrowRight size={17} />
    </div>
  </div>

  <div className="my-5 border-t border-gray-100" />

  <button
    type="button"
    onClick={() =>
      navigate(`/customer/businesses/${business.id}`)
    }
    className="group/btn flex w-full items-center justify-between bg-gray-950 px-4 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-green-700"
  >
    <span className="flex items-center gap-2">
      <ShoppingBag size={17} />
      Mağazayı Keşfet
    </span>

    <ArrowRight
      size={18}
      className="transition-transform duration-300 group-hover/btn:translate-x-1"
    />
  </button>
</div>

            </article>
          ))}
        </div>
      )}
    </div>
  );
}