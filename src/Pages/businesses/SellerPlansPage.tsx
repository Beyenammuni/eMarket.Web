import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, ShieldCheck, Store, ArrowRight } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import SellerSubscriptionHistory from "./SellerSubscriptionHistory";
import { getMyBusinesses, type Business } from "../../api/businesses.api";
import {
  getAvailableSellerPlans,
  activateFreeSellerPlan,
  startSellerPlanSubscription,
  getCurrentSellerPlanSubscription,
  type SellerPlan,
  type CurrentSellerPlanSubscription,
} from "../../api/admin-dashboard.api";
import { LoadingState } from "../../shared/ui/States";

const featureLabels: Record<string, string> = {
  "Dashboard.AdvancedAnalytics": "Gelişmiş yönetim paneli analizleri",
  "Dashboard.TopProducts": "En çok satan ürün analizleri",
  "Dashboard.ExtendedPeriod": "Genişletilmiş raporlama dönemi",
  "Reports.AdvancedSales": "Detaylı satış ve gelir raporları",
  "Reports.StorePerformance": "Mağaza performans raporları",
  "Orders.AdvancedAnalytics": "Gelişmiş sipariş analizi",
  "Inventory.AdvancedManagement": "Gelişmiş stok ve envanter yönetimi",
  "Products.AdvancedManagement": "Gelişmiş ürün yönetimi",
  "Staff.AdvancedManagement": "Personel ve rol/yetki yönetimi",
  "Branches.Management": "Çoklu şube yönetimi",
  "Subscriptions.Management": "Müşteri aboneliklerini yönetme",
  "Procurement.AdvancedAnalytics": "Tedarik ve satın alma analizi",
  "AI.MerchantAssistant": "Yapay zekâ destekli işletme asistanı",
  "AI.DemandForecasting": "Pazora AI talep tahmini ve akıllı tedarik önerileri",
};

const featureGroups = [
  {
    title: "AI & decision intelligence",
    codes: ["AI.MerchantAssistant", "AI.DemandForecasting"],
  },
  {
    title: "Sales, analytics & reporting",
    codes: [
      "Dashboard.AdvancedAnalytics",
      "Dashboard.TopProducts",
      "Dashboard.ExtendedPeriod",
      "Reports.AdvancedSales",
      "Reports.StorePerformance",
      "Orders.AdvancedAnalytics",
    ],
  },
  {
    title: "Store operations & growth",
    codes: [
      "Products.AdvancedManagement",
      "Inventory.AdvancedManagement",
      "Staff.AdvancedManagement",
      "Branches.Management",
      "Subscriptions.Management",
    ],
  },
  {
    title: "Procurement",
    codes: ["Procurement.AdvancedAnalytics"],
  },
];

const dateLabel = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(date);
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: currency || "TRY",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const usageLimitsFor = (plan: SellerPlan) =>
  plan.usageLimits ?? (plan.price === 0
    ? { maxBranches: 1, maxStaffMembers: 3, maxProducts: 50 }
    : { maxBranches: 10, maxStaffMembers: 25, maxProducts: 5000 });

export default function SellerPlansPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [plans, setPlans] = useState<SellerPlan[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentSubscription, setCurrentSubscription] =
    useState<CurrentSellerPlanSubscription | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [businessData, planData] = await Promise.all([
          getMyBusinesses(),
          getAvailableSellerPlans(),
        ]);
        if (!active) return;

        const activeBusinesses = businessData.filter(
          (business) => business.status.toLowerCase() === "active",
        );
        setBusinesses(activeBusinesses);
        setPlans(planData);
        const callbackBusinessId = searchParams.get("businessId");
        setSelectedBusinessId(
          activeBusinesses.find((business) => business.id === callbackBusinessId)?.id ??
          activeBusinesses[0]?.id ??
          "",
        );
      } catch {
        if (active) setError("Abonelik bilgileri yüklenemedi. Lütfen tekrar deneyin.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!selectedBusinessId) {
      setCurrentSubscription(null);
      setSubscriptionLoading(false);
      return () => {
        active = false;
      };
    }

    setSubscriptionLoading(true);
    setCurrentSubscription(null);

    getCurrentSellerPlanSubscription(selectedBusinessId)
      .then((subscription) => {
        if (active) setCurrentSubscription(subscription);
      })
      .catch(() => {
        if (active) setError("Mevcut abonelik bilgileri yüklenemedi.");
      })
      .finally(() => {
        if (active) setSubscriptionLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedBusinessId]);

  useEffect(() => {
    const paymentStatus = searchParams.get("status");
    if (!paymentStatus) return;

    if (paymentStatus === "failed") {
      setError("Ödeme tamamlanmadı veya sağlayıcı tarafından doğrulanamadı. Aboneliğiniz etkinleştirilmedi.");
      setSuccess("");
      setSearchParams((current) => {
        current.delete("status");
        current.delete("paymentId");
        current.delete("businessId");
        return current;
      }, { replace: true });
      return;
    }

    if (paymentStatus !== "success" || !selectedBusinessId) return;

    let active = true;
    setSubscriptionLoading(true);
    getCurrentSellerPlanSubscription(selectedBusinessId)
      .then((subscription) => {
        if (!active) return;
        setCurrentSubscription(subscription);
        if (subscription?.isCurrentlyActive && subscription.isPro) {
          setSuccess("iyzico ödemesi sunucu tarafından doğrulandı; Pazora Pro aboneliğiniz etkin.");
          setError("");
        } else {
          setError("Ödeme dönüşü alındı ancak etkin Pro aboneliği henüz doğrulanamadı. Lütfen ödeme geçmişini kontrol edin.");
        }
      })
      .catch(() => {
        if (active) setError("Ödeme doğrulandıktan sonra abonelik bilgileri alınamadı. Lütfen sayfayı yenileyin.");
      })
      .finally(() => {
        if (active) {
          setSubscriptionLoading(false);
          setSearchParams((current) => {
            current.delete("status");
            current.delete("paymentId");
            current.delete("businessId");
            return current;
          }, { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [searchParams, selectedBusinessId, setSearchParams]);

  const freePlan = plans.find((plan) => plan.price === 0);
  const paidPlans = useMemo(
    () =>
      plans
        .filter((plan) => plan.price > 0)
        .sort((a, b) => a.durationDays - b.durationDays),
    [plans],
  );
  const monthlyPlan = paidPlans.find(
    (plan) => plan.durationDays >= 28 && plan.durationDays <= 31,
  );
  const annualPlan = paidPlans.find((plan) => plan.durationDays >= 360);
  const annualSavings =
    monthlyPlan && annualPlan
      ? Math.max(0, monthlyPlan.price * 12 - annualPlan.price)
      : 0;

  const activePlanId = currentSubscription?.sellerPlanId;
  const hasActiveSubscription = currentSubscription?.isCurrentlyActive === true;
  const isCurrent = (plan: SellerPlan) =>
    hasActiveSubscription && activePlanId === plan.id;

  async function handleActivateFreePlan(plan: SellerPlan) {
    if (!selectedBusinessId || activating) {
      if (!selectedBusinessId) setError("Lütfen önce bir mağaza seçin.");
      return;
    }

    if (!window.confirm("Ücretsiz planı bu mağaza için etkinleştirmek istiyor musunuz?")) {
      return;
    }

    setActivating(true);
    setBusyPlanId(plan.id);
    setError("");
    setSuccess("");

    try {
      await activateFreeSellerPlan(selectedBusinessId, plan.id);
      const subscription = await getCurrentSellerPlanSubscription(selectedBusinessId);
      setCurrentSubscription(subscription);
      setSuccess("Ücretsiz plan mağazanız için etkinleştirildi.");
    } catch {
      setError(
        "Ücretsiz plan etkinleştirilemedi. Mevcut aboneliğinizi ve mağaza yetkinizi kontrol edin.",
      );
    } finally {
      setActivating(false);
      setBusyPlanId("");
    }
  }

  async function handleStartPaidPlan(plan: SellerPlan) {
    if (!selectedBusinessId || activating) {
      if (!selectedBusinessId) setError("Lütfen önce bir mağaza seçin.");
      return;
    }

    setActivating(true);
    setBusyPlanId(plan.id);
    setError("");
    setSuccess("");

    try {
      const returnUrl = `${window.location.origin}/seller-plans`;
      const result = await startSellerPlanSubscription(
        selectedBusinessId,
        plan.id,
        returnUrl,
      );
      if (!result.paymentUrl) throw new Error("Missing payment URL");
      window.location.assign(result.paymentUrl);
    } catch {
      setError(
        "Ödeme başlatılamadı. Ödeme bilgilerinizi ve mağaza yetkinizi kontrol edip tekrar deneyin.",
      );
      setActivating(false);
      setBusyPlanId("");
    }
  }

  if (loading) {
    return <LoadingState label="Abonelik bilgileri yükleniyor..." className="min-h-64" />;
  }

  return (
    <div className="pazora-workspace mx-auto max-w-7xl space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-bold tracking-[0.18em] text-[#27805A]">
          PAZORA FOR BUSINESS
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#163B2A]">
          Büyümeniz için doğru plan
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-[#718579]">
          Mağazanızın ihtiyaçlarına göre ücretsiz başlayın veya gelişmiş işletme araçlarına
          geçin. Plan özellikleri sistemde tanımlı yetkilerle eşleştirilir.
        </p>
      </header>

      <section className="max-w-xl border border-[#E1EAE3] bg-white p-5">
        <label className="mb-2 block text-sm font-semibold text-[#244A36]">
          <Store size={16} className="mr-2 inline" /> Abonelik uygulanacak mağaza
        </label>
        <select
          value={selectedBusinessId}
          onChange={(event) => {
            setSelectedBusinessId(event.target.value);
            setError("");
            setSuccess("");
          }}
          className="w-full border border-[#D8E5DC] bg-white px-3 py-3 text-sm outline-none focus:border-[#115E59]"
        >
          <option value="">Mağaza seçin</option>
          {businesses.map((business) => (
            <option key={business.id} value={business.id}>
              {business.name}
            </option>
          ))}
        </select>
        {businesses.length === 0 && (
          <p className="mt-2 text-xs text-amber-700">
            Abonelik satın almak için aktif bir mağazanız olmalıdır.
          </p>
        )}
      </section>

      {error && (
        <div role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="border border-[#B9DCD5] bg-[#E6F4F1] p-4 text-sm text-[#115E59]">
          {success}
        </div>
      )}

      {selectedBusinessId && (
        <section className="border border-[#E1EAE3] bg-white p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#82958A]">
                MEVCUT ABONELİĞİNİZ
              </p>
              <h2 className="mt-2 text-xl font-semibold text-[#163B2A]">
                {subscriptionLoading
                  ? "Abonelik bilgileri yükleniyor…"
                  : currentSubscription?.planName ?? "Henüz aktif plan yok"}
              </h2>
              {currentSubscription && (
                <p className="mt-2 text-sm text-[#718579]">
                  Başlangıç: {dateLabel(currentSubscription.startedAt)} · Bitiş:{" "}
                  {currentSubscription.expiresAt.startsWith("9999")
                    ? "Süresiz"
                    : dateLabel(currentSubscription.expiresAt)}
                </p>
              )}
            </div>
            {currentSubscription && (
              <span className="inline-flex w-fit items-center gap-2 bg-[#E6F4F1] px-3 py-2 text-xs font-semibold text-[#134E4A]">
                <ShieldCheck size={15} />
                {currentSubscription.isPro ? "PRO AKTİF" : "FREE AKTİF"}
              </span>
            )}
          </div>
        </section>
      )}

      {selectedBusinessId && (
        <SellerSubscriptionHistory businessId={selectedBusinessId} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#DCE9DF] bg-[#F4F8F5] px-5 py-4 text-sm">
        <span className="font-medium text-[#244A36]">
          Ödemelerinizi, doğrulama durumlarını ve makbuzlarınızı takip edin.
        </span>
        <Link
          to="/seller-billing"
          className="inline-flex items-center gap-2 font-semibold text-[#176B45] hover:underline"
        >
          Ödeme geçmişi <ArrowRight size={15} />
        </Link>
      </div>

      <section className="grid items-stretch gap-5 lg:grid-cols-3">
        {freePlan && (
          <article className="flex flex-col border border-[#E1EAE3] bg-white p-6">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#82958A]">BAŞLANGIÇ</p>
              <h2 className="mt-2 text-xl font-semibold text-[#163B2A]">{freePlan.name}</h2>
              <p className="mt-2 min-h-10 text-sm text-[#718579]">
                Pazora mağazanızı kurun ve temel operasyonlarınızı yönetin.
              </p>
              <p className="mt-6 text-4xl font-semibold text-[#163B2A]">
                {money(0, freePlan.currency)}
              </p>
              <p className="mt-1 text-xs text-[#82958A]">Süresiz · Ücretsiz</p>
            </div>
            <div className="my-7 space-y-3">
              {((freePlan.features ?? []).length > 0
                ? freePlan.features ?? []
                : ["Mağaza ve ürün yönetimi", "Siparişleri görüntüleme", "Temel mağaza operasyonları"]
              ).map((feature) => (
                <div key={feature} className="flex items-start gap-3 text-sm text-[#52675A]">
                  <Check size={17} className="mt-0.5 shrink-0 text-[#27805A]" />
                  <span>{featureLabels[feature] ?? feature}</span>
                </div>
              ))}
            </div>
            <div className="mb-7 border-t border-[#EDF2EE] pt-4">
              <p className="mb-3 text-sm font-semibold text-[#244A36]">Plan kullanım limitleri</p>
              <ul className="space-y-2 text-sm text-[#52675A]">
                <li className="flex justify-between gap-3"><span>Şube</span><strong>{usageLimitsFor(freePlan).maxBranches}</strong></li>
                <li className="flex justify-between gap-3"><span>Personel üyesi</span><strong>{usageLimitsFor(freePlan).maxStaffMembers}</strong></li>
                <li className="flex justify-between gap-3"><span>Aktif katalog ürünü</span><strong>{usageLimitsFor(freePlan).maxProducts}</strong></li>
              </ul>
            </div>
            <button
              onClick={() => void handleActivateFreePlan(freePlan)}
              disabled={!selectedBusinessId || activating || hasActiveSubscription}
              className="mt-auto w-full border border-[#D8E5DC] px-4 py-3 text-sm font-semibold text-[#24583C] hover:bg-[#F3F8F4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busyPlanId === freePlan.id ? (
                <Loader2 className="mx-auto animate-spin" size={18} />
              ) : isCurrent(freePlan) ? (
                "Planınız bu"
              ) : hasActiveSubscription ? (
                "Aktif abonelik mevcut"
              ) : (
                "Ücretsiz planı etkinleştir"
              )}
            </button>
          </article>
        )}

        {paidPlans.map((plan) => {
          const features = plan.features ?? [];
          const usageLimits = usageLimitsFor(plan);
          const isAnnual = plan.durationDays >= 360;

          return (
            <article
              key={plan.id}
              className={`relative flex flex-col border bg-white p-6 ${
                isAnnual ? "border-[#115E59] shadow-sm" : "border-[#DCE9DF]"
              }`}
            >
              {isAnnual && (
                <span className="absolute right-4 top-4 bg-[#E6F4F1] px-3 py-1 text-[10px] font-bold tracking-wider text-[#134E4A]">
                  EN AVANTAJLI
                </span>
              )}
              <div>
                <p className="text-xs font-bold tracking-wider text-[#27805A]">
                  {isAnnual ? "YILLIK PLAN" : "PRO PLAN"}
                </p>
                <h2 className="mt-2 pr-24 text-xl font-semibold text-[#163B2A]">{plan.name}</h2>
                <p className="mt-2 min-h-10 text-sm text-[#718579]">
                  Gelişmiş analizler, çok şubeli operasyonlar ve Pazora AI destekli talep tahmini ile stok kararlarınızı güçlendirin.
                </p>
                <p className="mt-6 text-4xl font-semibold text-[#163B2A]">
                  {money(plan.price, plan.currency)}
                </p>
                <p className="mt-1 text-xs text-[#82958A]">
                  {isAnnual ? "Yıllık faturalandırma" : `${plan.durationDays} günlük dönem`}
                </p>
                {isAnnual && annualSavings > 0 && (
                  <p className="mt-3 inline-block bg-[#F0F7F1] px-2 py-1 text-xs font-semibold text-[#176B45]">
                    Yıllık tasarruf: {money(annualSavings, plan.currency)}
                  </p>
                )}
              </div>
              <div className="my-7 space-y-3">
                <p className="text-sm font-semibold text-[#244A36]">Dahil olan özellikler</p>
                {features.length > 0 ? (
                  <div className="space-y-4">
                    {featureGroups.map((group) => {
                      const included = group.codes.filter((code) => features.includes(code));
                      if (included.length === 0) return null;
                      return (
                        <div key={group.title}>
                          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#82958A]">
                            {group.title}
                          </h3>
                          <ul className="space-y-2">
                            {included.map((code) => (
                              <li key={code} className="flex items-start gap-3 text-sm text-[#52675A]">
                                <Check size={17} className="mt-0.5 shrink-0 text-[#27805A]" />
                                <span>{featureLabels[code] ?? code}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[#82958A]">
                    Bu plan için özellikler henüz tanımlanmamış. Lütfen daha sonra tekrar kontrol edin.
                  </p>
                )}
              </div>
              <div className="mb-7 border-t border-[#EDF2EE] pt-4">
                <p className="mb-3 text-sm font-semibold text-[#244A36]">Plan kullanım limitleri</p>
                <ul className="space-y-2 text-sm text-[#52675A]">
                  <li className="flex justify-between gap-3"><span>Şube</span><strong>{usageLimits.maxBranches}</strong></li>
                  <li className="flex justify-between gap-3"><span>Personel üyesi</span><strong>{usageLimits.maxStaffMembers}</strong></li>
                  <li className="flex justify-between gap-3"><span>Aktif katalog ürünü</span><strong>{usageLimits.maxProducts.toLocaleString("tr-TR")}</strong></li>
                </ul>
              </div>
              <button
                onClick={() => void handleStartPaidPlan(plan)}
                disabled={!selectedBusinessId || activating || isCurrent(plan) || features.length === 0}
                className="mt-auto flex w-full items-center justify-center gap-2 bg-[#115E59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#134E4A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busyPlanId === plan.id && <Loader2 className="animate-spin" size={17} />}
                {isCurrent(plan)
                  ? "Mevcut planınız"
                  : activating && busyPlanId === plan.id
                    ? "Ödeme sayfasına yönlendiriliyor…"
                    : "Bu planı seç"}
              </button>
            </article>
          );
        })}
      </section>

      {!freePlan && paidPlans.length === 0 && (
        <p className="border border-[#E1EAE3] bg-white p-6 text-center text-sm text-[#718579]">
          Şu anda kullanılabilir plan bulunmuyor.
        </p>
      )}
    </div>
  );
}
