import { useEffect, useState } from "react";
import { Check, Store, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Select } from "../../shared/ui/Input";
import { Banner, LoadingState } from "../../shared/ui/States";
import { formatDate } from "../../shared/lib/format";
import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Store, ShieldCheck, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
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
};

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

export default function SellerPlansPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [plans, setPlans] = useState<SellerPlan[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSellerPlanSubscription | null>(null);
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
          (business) => business.status.toLowerCase() === "active"
        );
        setBusinesses(activeBusinesses);
        setPlans(planData);
        setSelectedBusinessId(activeBusinesses[0]?.id ?? "");
      } catch {
        if (active) setError("Abonelik bilgileri yüklenemedi. Lütfen tekrar deneyin.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadData();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedBusinessId) {
      setCurrentSubscription(null);
      return;
    }

    let cancelled = false;

    async function loadCurrentSubscription() {
      setSubscriptionLoading(true);

      try {
        const subscription = await getCurrentSellerPlanSubscription(selectedBusinessId);
        if (!cancelled) {
          setCurrentSubscription(subscription);
        }
      } catch {
        if (!cancelled) {
          setError("Mevcut abonelik bilgileri yüklenemedi.");
        }
      } finally {
        if (!cancelled) {
          setSubscriptionLoading(false);
        }
      }
    let active = true;
    if (!selectedBusinessId) {
      setCurrentSubscription(null);
      setSubscriptionLoading(false);
      return;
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
    return () => { active = false; };
  }, [selectedBusinessId]);

  const freePlan = plans.find((plan) => plan.price === 0);
  const paidPlans = useMemo(
    () => plans.filter((plan) => plan.price > 0).sort((a, b) => a.durationDays - b.durationDays),
    [plans]
  );
  const monthlyPlan = paidPlans.find((plan) => plan.durationDays >= 28 && plan.durationDays <= 31);
  const annualPlan = paidPlans.find((plan) => plan.durationDays >= 360);
  const annualSavings = monthlyPlan && annualPlan
    ? Math.max(0, monthlyPlan.price * 12 - annualPlan.price)
    : 0;

  async function handleActivateFreePlan(plan: SellerPlan) {
    if (!selectedBusinessId || activating) return;
    if (!window.confirm("Ücretsiz planı bu mağaza için etkinleştirmek istiyor musunuz?")) return;
    setActivating(true);
    setBusyPlanId(plan.id);
    setError("");
    setSuccess("");
    try {
      await activateFreeSellerPlan(selectedBusinessId, plan.id);
      setCurrentSubscription(await getCurrentSellerPlanSubscription(selectedBusinessId));
      setSuccess("Ücretsiz plan mağazanız için etkinleştirildi.");
    } catch {
      setError("Ücretsiz plan etkinleştirilemedi. Mevcut aboneliğinizi ve mağaza yetkinizi kontrol edin.");
    } finally {
      setActivating(false);
      setBusyPlanId("");
    }

    loadCurrentSubscription();

    return () => {
      cancelled = true;
    };
  }, [selectedBusinessId]);

  async function handleActivateFreePlan(plan: SellerPlan) {
    if (!selectedBusinessId) {
      setError("Lütfen önce bir mağaza seçin.");
      return;
    }

    if (!window.confirm("Ücretsiz planı bu mağaza için etkinleştirmek istiyor musunuz?")) {
      return;
    }

  async function handleStartPaidPlan(plan: SellerPlan) {
    if (!selectedBusinessId || activating) return;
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
      setError("Plan etkinleştirilemedi. Mağazanızın mevcut aboneliğini kontrol edin.");
    } finally {
      setActivating(false);
    }
  }

  async function handleStartPaidPlan(plan: SellerPlan) {
    if (!selectedBusinessId) {
      setError("Lütfen önce bir mağaza seçin.");
      return;
    }

    setActivating(true);
    setError("");
    setSuccess("");

    try {
      const returnUrl = `${window.location.origin}/dashboard?payment=return`;
      const result = await startSellerPlanSubscription(selectedBusinessId, plan.id, returnUrl);
      window.location.assign(result.paymentUrl);
    } catch {
      setError("Ödeme başlatılamadı. Lütfen tekrar deneyin.");
      setActivating(false);
    try {
      const returnUrl = `${window.location.origin}/dashboard`;
      const result = await startSellerPlanSubscription(selectedBusinessId, plan.id, returnUrl);
      if (!result.paymentUrl) throw new Error("Missing payment URL");
      window.location.assign(result.paymentUrl);
    } catch {
      setError("Ödeme başlatılamadı. Ödeme bilgilerinizin ve mağaza yetkinizin doğru olduğundan emin olup tekrar deneyin.");
      setActivating(false);
      setBusyPlanId("");
    }
  }

  if (loading) {
    return <LoadingState label="Abonelik bilgileri yükleniyor..." className="min-h-64" />;
  }

  const freePlan = plans.find((plan) => plan.price === 0 && plan.durationDays === 0);
  const paidPlans = plans.filter((plan) => plan.price > 0);

  const freeFeatures = [
    "Mağaza oluşturma ve yönetme",
    "Ürün ekleme ve düzenleme",
    "Siparişleri görüntüleme",
    "Temel mağaza yönetimi",
  ];

  const proFeatures = [
    "Gelişmiş satış ve gelir raporları",
    "Detaylı sipariş analizi",
    "Gelişmiş stok yönetimi",
    "Personel ve yetki yönetimi",
    "Şube yönetimi",
    "Mağaza performans raporları",
    "Abonelik yönetimi",
    "Yapay zekâ destekli işletme asistanı",
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <PageHeader
        eyebrow="Pazora Seller"
        title="Abonelik Planları"
        description="Mağazanız için uygun planı seçin ve Pazora ile büyümeye başlayın."
      />

      <Select
        label={
          <span className="flex items-center gap-2">
            <Store size={16} aria-hidden="true" />
            Mağaza seçin
          </span>
        }
        value={selectedBusinessId}
        onChange={(e) => {
          setSelectedBusinessId(e.target.value);
          setError("");
          setSuccess("");
        }}
        options={[
          { value: "", label: "Mağaza seçin" },
          ...businesses
            .filter((business) => business.status.toLowerCase() === "active")
            .map((business) => ({ value: business.id, label: business.name })),
        ]}
        containerClassName="max-w-md"
      />

      {error && <Banner tone="danger">{error}</Banner>}
      {success && <Banner tone="ok">{success}</Banner>}

      {selectedBusinessId && (
        <Card scale="panel" className="p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-faint">
                Current Subscription
              </p>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-ink">
                {subscriptionLoading
                  ? "Abonelik bilgileri yükleniyor..."
                  : currentSubscription
                    ? currentSubscription.planName
                    : "Aktif abonelik bulunamadı"}
              </h2>

              {currentSubscription && (
                <p className="mt-2 text-sm text-ink-muted">
                  Başlangıç: {formatDate(currentSubscription.startedAt)}
                  {" · "}
                  Bitiş:{" "}
                  {currentSubscription.expiresAt.startsWith("9999")
                    ? "Süresiz"
                    : formatDate(currentSubscription.expiresAt)}
                </p>
              )}
            </div>

            {currentSubscription && (
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    currentSubscription.isPro
                      ? "bg-pine-50 text-pine-700"
                      : "bg-mist-deep text-ink-muted"
                  }`}
                >
                  {currentSubscription.isPro ? "PRO PLAN" : "FREE PLAN"}
                </span>
                <span className="rounded-full bg-ok-soft px-3 py-1.5 text-xs font-semibold text-ok">
                  Aktif
                </span>
              </div>
            )}
          </div>
        </Card>
    return <div className="flex min-h-64 items-center justify-center"><Loader2 className="animate-spin text-[#115E59]" size={28} /></div>;
  }

  const activePlanId = currentSubscription?.sellerPlanId;
  const isCurrent = (plan: SellerPlan) =>
    currentSubscription?.isCurrentlyActive === true && activePlanId === plan.id;

  return (
    <div className="pazora-workspace mx-auto max-w-7xl space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-bold tracking-[0.18em] text-[#27805A]">PAZORA FOR BUSINESS</p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#163B2A]">Büyümeniz için doğru plan</h1>
        <p className="max-w-3xl text-sm leading-6 text-[#718579]">
          Mağazanızın ihtiyaçlarına göre ücretsiz başlayın veya gelişmiş işletme araçlarına geçin.
          Plan özellikleri sistemde tanımlı yetkilerle eşleştirilir.
        </p>
      </header>

      <section className="max-w-xl border border-[#E1EAE3] bg-white p-5">
        <label className="mb-2 block text-sm font-semibold text-[#244A36]">
          <Store size={16} className="mr-2 inline" /> Abonelik uygulanacak mağaza
        </label>
        <select
          value={selectedBusinessId}
          onChange={(event) => { setSelectedBusinessId(event.target.value); setError(""); setSuccess(""); }}
          className="w-full border border-[#D8E5DC] bg-white px-3 py-3 text-sm outline-none focus:border-[#115E59]"
        >
          <option value="">Mağaza seçin</option>
          {businesses.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}
        </select>
        {businesses.length === 0 && <p className="mt-2 text-xs text-amber-700">Abonelik satın almak için aktif bir mağazanız olmalıdır.</p>}
      </section>

      {error && <div role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="border border-[#B9DCD5] bg-[#E6F4F1] p-4 text-sm text-[#115E59]">{success}</div>}


      {selectedBusinessId && (
        <section className="border border-[#E1EAE3] bg-white p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#82958A]">MEVCUT ABONELİĞİNİZ</p>
              <h2 className="mt-2 text-xl font-semibold text-[#163B2A]">
                {subscriptionLoading ? "Abonelik bilgileri yükleniyor…" : currentSubscription?.planName ?? "Henüz aktif plan yok"}
              </h2>
              {currentSubscription && (
                <p className="mt-2 text-sm text-[#718579]">
                  Başlangıç: {dateLabel(currentSubscription.startedAt)} · Bitiş: {currentSubscription.expiresAt.startsWith("9999") ? "Süresiz" : dateLabel(currentSubscription.expiresAt)}
                </p>
              )}
            </div>
            {currentSubscription && <span className="inline-flex w-fit items-center gap-2 bg-[#E6F4F1] px-3 py-2 text-xs font-semibold text-[#134E4A]"><ShieldCheck size={15} /> {currentSubscription.isPro ? "PRO AKTİF" : "FREE AKTİF"}</span>}
          </div>
        </section>
      )}

      {selectedBusinessId && <SellerSubscriptionHistory businessId={selectedBusinessId} />}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-pine-200 bg-pine-50/60 px-5 py-4 text-sm">
        <span className="font-medium text-ink-soft">
          Ödeme geçmişinizi ve ödeme makbuzlarınızı görüntüleyin.
        </span>
        <Link to="/seller-billing" className="font-semibold text-pine-700 hover:underline">
          Ödeme geçmişi →
        </Link>
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#DCE9DF] bg-[#F4F8F5] px-5 py-4 text-sm">
        <span className="font-medium text-[#244A36]">Ödemelerinizi, doğrulama durumlarını ve makbuzlarınızı takip edin.</span>
        <Link to="/seller-billing" className="inline-flex items-center gap-2 font-semibold text-[#176B45] hover:underline">Ödeme geçmişi <ArrowRight size={15} /></Link>
      </div>

      <section className="grid items-stretch gap-5 lg:grid-cols-3">
        {freePlan && (
          <div className="flex flex-col rounded-2xl border border-line bg-paper p-6 shadow-soft">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-ink">{freePlan.name}</h2>
              <p className="mt-2 text-sm text-ink-muted">
                Mağazanızı Pazora'da kullanmaya başlamak için.
              </p>
              <p className="mt-6 text-4xl font-bold tracking-tight text-ink">0 ₺</p>
              <p className="mt-1 text-sm text-ink-muted">Süresiz ücretsiz</p>
            </div>

            <div className="my-7 flex flex-col gap-4">
              <p className="text-sm font-semibold text-ink">Ücretsiz plan özellikleri</p>
              {freeFeatures.map((feature) => (
                <div key={feature} className="flex items-start gap-3 text-sm text-ink-soft">
                  <Check size={17} className="mt-0.5 shrink-0 text-pine-600" aria-hidden="true" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <Button
              onClick={() => handleActivateFreePlan(freePlan)}
              disabled={!selectedBusinessId || activating}
              loading={activating}
              className="mt-auto"
              block
            >
              Ücretsiz planı etkinleştir
            </Button>
          </div>
        )}

        {paidPlans.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col rounded-2xl border border-pine-500 bg-paper p-6 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-ink">{plan.name}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-pine-50 px-3 py-1 text-xs font-semibold text-pine-700">
                <Zap size={13} aria-hidden="true" />
                PRO
              </span>
            </div>

            <p className="mt-2 text-sm text-ink-muted">
              Mağazanız için gelişmiş özellikler.
            </p>

            <p className="mt-6 text-4xl font-bold tracking-tight text-ink">
              {plan.price.toLocaleString("tr-TR")} {plan.currency}
            </p>

            <p className="mt-1 text-sm text-ink-muted">
              {plan.durationDays} günlük abonelik
            </p>

            <div className="my-7 flex flex-col gap-4">
              <div>
                <p className="text-sm font-semibold text-ink">PRO ile neler kazanırsınız?</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Mağazanızı daha verimli yönetmek için gelişmiş araçlar.
                </p>
              </div>

              {proFeatures.map((feature) => (
                <div key={feature} className="flex items-start gap-3 text-sm text-ink-soft">
                  <Check size={17} className="mt-0.5 shrink-0 text-pine-600" aria-hidden="true" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <Button
              onClick={() => handleStartPaidPlan(plan)}
              disabled={!selectedBusinessId || activating}
              loading={activating}
              className="mt-auto"
              block
            >
              {activating ? "Ödeme sayfası açılıyor..." : "PRO planını satın al"}
            </Button>
          </div>
        ))}
      </div>

      {!freePlan && paidPlans.length === 0 && (
        <p className="rounded-2xl border border-line bg-paper p-6 text-center text-sm text-ink-muted shadow-soft">
          Şu anda görüntülenecek aktif plan bulunmuyor.
        </p>
      )}
          <article className="flex flex-col border border-[#E1EAE3] bg-white p-6">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#82958A]">BAŞLANGIÇ</p>
              <h2 className="mt-2 text-xl font-semibold text-[#163B2A]">{freePlan.name}</h2>
              <p className="mt-2 min-h-10 text-sm text-[#718579]">Pazora mağazanızı kurun ve temel operasyonlarınızı yönetin.</p>
              <p className="mt-6 text-4xl font-semibold text-[#163B2A]">{money(0, freePlan.currency)}</p>
              <p className="mt-1 text-xs text-[#82958A]">Süresiz · Ücretsiz</p>
            </div>
            <div className="my-7 space-y-3">
              {["Mağaza ve ürün yönetimi", "Siparişleri görüntüleme", "Temel mağaza operasyonları"].map((feature) => (
                <div key={feature} className="flex items-start gap-3 text-sm text-[#52675A]"><Check size={17} className="mt-0.5 shrink-0 text-[#27805A]" /><span>{feature}</span></div>
              ))}
            </div>
            <button onClick={() => void handleActivateFreePlan(freePlan)} disabled={!selectedBusinessId || activating || isCurrent(freePlan)} className="mt-auto w-full border border-[#D8E5DC] px-4 py-3 text-sm font-semibold text-[#24583C] hover:bg-[#F3F8F4] disabled:cursor-not-allowed disabled:opacity-50">
              {busyPlanId === freePlan.id ? <Loader2 className="mx-auto animate-spin" size={18} /> : isCurrent(freePlan) ? "Planınız bu" : "Ücretsiz planı etkinleştir"}
            </button>
          </article>
        )}

        {paidPlans.map((plan) => {
          const features = plan.features ?? [];
          const isAnnual = plan.durationDays >= 360;
          return (
            <article key={plan.id} className={`relative flex flex-col border bg-white p-6 ${isAnnual ? "border-[#115E59] shadow-sm" : "border-[#DCE9DF]"}`}>
              {isAnnual && <span className="absolute right-4 top-4 bg-[#E6F4F1] px-3 py-1 text-[10px] font-bold tracking-wider text-[#134E4A]">EN AVANTAJLI</span>}
              <div>
                <p className="text-xs font-bold tracking-wider text-[#27805A]">{isAnnual ? "YILLIK PLAN" : "PRO PLAN"}</p>
                <h2 className="mt-2 pr-24 text-xl font-semibold text-[#163B2A]">{plan.name}</h2>
                <p className="mt-2 min-h-10 text-sm text-[#718579]">İşletmenizi daha verimli yönetmek için profesyonel araçlar.</p>
                <p className="mt-6 text-4xl font-semibold text-[#163B2A]">{money(plan.price, plan.currency)}</p>
                <p className="mt-1 text-xs text-[#82958A]">{plan.durationDays >= 360 ? "Yıllık faturalandırma" : `${plan.durationDays} günlük dönem`}</p>
                {isAnnual && annualSavings > 0 && <p className="mt-3 inline-block bg-[#F0F7F1] px-2 py-1 text-xs font-semibold text-[#176B45]">Yıllık tasarruf: {money(annualSavings, plan.currency)}</p>}
              </div>
              <div className="my-7 space-y-3">
                <p className="text-sm font-semibold text-[#244A36]">Dahil olan özellikler</p>
                {features.length > 0 ? features.map((code) => (
                  <div key={code} className="flex items-start gap-3 text-sm text-[#52675A]"><Check size={17} className="mt-0.5 shrink-0 text-[#27805A]" /><span>{featureLabels[code] ?? code}</span></div>
                )) : <p className="text-sm text-[#82958A]">Bu plan için özellikler henüz tanımlanmamış. Lütfen daha sonra tekrar kontrol edin.</p>}
              </div>
              <button onClick={() => void handleStartPaidPlan(plan)} disabled={!selectedBusinessId || activating || isCurrent(plan) || features.length === 0} className="mt-auto flex w-full items-center justify-center gap-2 bg-[#115E59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#134E4A] disabled:cursor-not-allowed disabled:opacity-50">
                {busyPlanId === plan.id ? <Loader2 className="animate-spin" size={17} /> : null}
                {isCurrent(plan) ? "Mevcut planınız" : activating && busyPlanId === plan.id ? "Ödeme sayfasına yönlendiriliyor…" : "اختيار هذه الخطة"}
              </button>
            </article>
          );
        })}
      </section>

      {!freePlan && paidPlans.length === 0 && <p className="border border-[#E1EAE3] bg-white p-6 text-center text-sm text-[#718579]">Şu anda kullanılabilir plan bulunmuyor.</p>}
    </div>
  );
}
