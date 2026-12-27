import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Repeat, Search, ShoppingBag, Store } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getActiveBusinesses, type Business } from "../../api/businesses.api";
import { getBusinessTypeLabel } from "../../shared/lib/business-types";
import { getApiErrorMessage } from "../../shared/lib/api-error";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "../../shared/ui/States";

export default function CustomerBusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTypeId = searchParams.get("typeId");

  /** Categories derived from actually-available businesses. */
  const availableCategories = useMemo(() => {
    const categories = new Map<number, { typeId: number; count: number }>();

    businesses.forEach((business) => {
      const existing = categories.get(business.typeId);
      if (existing) {
        existing.count++;
      } else {
        categories.set(business.typeId, { typeId: business.typeId, count: 1 });
      }
    });

    return Array.from(categories.values()).sort((a, b) =>
      getBusinessTypeLabel(a.typeId).localeCompare(getBusinessTypeLabel(b.typeId), "tr"),
    );
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return businesses.filter((business) => {
      const matchesCategory = !selectedTypeId || business.typeId === Number(selectedTypeId);
      const matchesSearch =
        !query ||
        `${business.name} ${getBusinessTypeLabel(business.typeId)}`.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [businesses, search, selectedTypeId]);

  useEffect(() => {
    setSearch(searchParams.get("search") ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get("search")]);

  useEffect(() => {
    let active = true;

    getActiveBusinesses()
      .then((data) => {
        if (active) {
          setBusinesses(data);
          setError("");
        }
      })
      .catch((caught) => {
        if (active) setError(getApiErrorMessage(caught, "Mağazalar yüklenemedi."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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

  async function handleRetry() {
    setRetrying(true);
    setLoading(true);
    try {
      const data = await getActiveBusinesses();
      setBusinesses(data);
      setError("");
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Mağazalar yüklenemedi."));
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  }

  return (
    <PageMotion className="space-y-7">
      {/* Intro */}
      <section className="relative overflow-hidden rounded-[20px] border border-line bg-paper px-6 py-8 shadow-soft sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-pine-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-sand-50 blur-2xl"
        />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-pine-600">
              Pazora Alışveriş Dünyası
            </p>
            <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
              Aradığınız her şey,
              <span className="text-pine-700"> tek bir yerde.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-ink-muted">
              Farklı mağazaları keşfedin, ihtiyaçlarınızı kolayca bulun ve alışverişin keyfini çıkarın.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 border-t border-line pt-5 sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0">
            <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-pine-50 text-pine-700">
              <Store size={24} strokeWidth={1.7} />
            </span>
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-ink tabular-nums">
                {businesses.length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">Aktif mağaza</p>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      {loading ? (
        <LoadingState label="Mağazalar yükleniyor..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void handleRetry()} retrying={retrying} />
      ) : businesses.length === 0 ? (
        <EmptyState
          icon={<Store size={24} />}
          title="Henüz aktif mağaza yok"
          description="Şu anda alışveriş yapabileceğiniz aktif bir mağaza bulunmuyor. Daha sonra tekrar kontrol edin."
        />
      ) : (
        <>
          {/* Search */}
          <section className="rounded-[16px] border border-line bg-paper p-4 shadow-soft sm:p-5">
            <div className="relative">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Mağaza veya kategori ara..."
                aria-label="Mağaza ara"
                className="h-12 w-full rounded-[12px] border border-line bg-mist/70 pl-12 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:bg-paper focus:ring-4 focus:ring-pine-500/10"
              />
            </div>
          </section>

          {/* Category chips */}
          <section aria-label="Mağaza kategorileri">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-ink">Kategoriler</h3>
              <span className="text-xs text-ink-faint tabular-nums">
                {availableCategories.length} kategori
              </span>
            </div>

            <div
              className="scroll-slim flex gap-2 overflow-x-auto pb-2"
              role="group"
              aria-label="Mağaza kategorileri"
            >
              <button
                type="button"
                aria-pressed={!selectedTypeId}
                onClick={() => handleCategoryChange(null)}
                className={`flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
                  !selectedTypeId
                    ? "border-pine-700 bg-pine-700 text-white"
                    : "border-line bg-paper text-ink-muted hover:border-pine-300 hover:text-pine-700"
                }`}
              >
                <Store size={14} />
                Tümü
                <span className={`text-xs tabular-nums ${!selectedTypeId ? "text-pine-100" : "text-ink-faint"}`}>
                  {businesses.length}
                </span>
              </button>

              {availableCategories.map((category) => {
                const isSelected = selectedTypeId === String(category.typeId);
                return (
                  <button
                    key={category.typeId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleCategoryChange(category.typeId)}
                    className={`flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
                      isSelected
                        ? "border-pine-700 bg-pine-700 text-white"
                        : "border-line bg-paper text-ink-muted hover:border-pine-300 hover:text-pine-700"
                    }`}
                  >
                    {getBusinessTypeLabel(category.typeId)}
                    <span className={`text-xs tabular-nums ${isSelected ? "text-pine-100" : "text-ink-faint"}`}>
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
              <h2 className="text-xl font-bold tracking-tight text-ink">
                {selectedTypeId ? getBusinessTypeLabel(Number(selectedTypeId)) : "Tüm mağazalar"}
              </h2>
              <p className="mt-1 text-[13px] text-ink-muted tabular-nums">
                {filteredBusinesses.length} mağaza listeleniyor
              </p>
            </div>

            {selectedTypeId && (
              <Button
                variant="ghost"
                size="sm"
                icon={<Store size={15} />}
                iconRight={<ArrowRight size={14} />}
                onClick={() => navigate("/customer/businesses")}
              >
                Tüm mağazaları gör
              </Button>
            )}
          </div>

          {/* Grid */}
          {filteredBusinesses.length === 0 ? (
            <EmptyState
              icon={<Search size={24} />}
              title="Mağaza bulunamadı"
              description="Arama kelimenizi veya kategoriyi değiştirerek tekrar deneyin."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredBusinesses.map((business) => (
                <article
                  key={business.id}
                  className="group flex flex-col overflow-hidden rounded-[18px] border border-line bg-paper shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-pine-200 hover:shadow-raised"
                >
                  {/* Visual */}
                  <div className="relative h-40 overflow-hidden bg-mist-deep">
                    <div
                      aria-hidden="true"
                      className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[26px] border-pine-500/6"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-sand-100/60 blur-2xl"
                    />

                    <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-pine-100 bg-paper px-3 py-1.5 text-[11px] font-bold text-pine-700 shadow-soft">
                      <span className="h-1.5 w-1.5 rounded-full bg-pine-500" />
                      Aktif Mağaza
                    </span>

                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-20 w-20 items-center justify-center rounded-[16px] border border-paper/80 bg-paper/95 text-pine-700 shadow-raised transition-transform duration-500 group-hover:scale-105">
                        <Store size={38} strokeWidth={1.5} />
                      </span>
                    </div>

                    {business.supportsSubscriptions && (
                      <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-2.5 py-1 text-[10px] font-bold text-pine-700 shadow-soft">
                        <Repeat size={11} />
                        Abonelik var
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-pine-600">
                      PAZORA STORE
                    </p>
                    <h3 className="truncate text-lg font-extrabold tracking-tight text-ink">
                      {business.name}
                    </h3>
                    <div className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-mist px-2.5 py-1 text-xs font-medium text-ink-muted">
                      <Store size={12} className="text-pine-600" />
                      <span className="truncate">{getBusinessTypeLabel(business.typeId)}</span>
                    </div>

                    <div className="my-5 border-t border-line" />

                    <Button
                      className="group/btn mt-auto w-full justify-between"
                      icon={<ShoppingBag size={16} />}
                      iconRight={
                        <ArrowRight
                          size={17}
                          className="transition-transform duration-300 group-hover/btn:translate-x-1"
                        />
                      }
                      onClick={() => navigate(`/customer/businesses/${business.id}`)}
                    >
                      Mağazayı Keşfet
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </PageMotion>
  );
}
