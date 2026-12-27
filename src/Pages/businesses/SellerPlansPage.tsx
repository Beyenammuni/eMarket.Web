import { useEffect, useState } from "react";
import { Check, Store, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../shared/ui/PageHeader";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Select } from "../../shared/ui/Input";
import { Banner, LoadingState } from "../../shared/ui/States";
import { formatDate } from "../../shared/lib/format";
import SellerSubscriptionHistory from "./SellerSubscriptionHistory";
import {
  getMyBusinesses,
  type Business,
} from "../../api/businesses.api";
import {
  getAvailableSellerPlans,
  activateFreeSellerPlan,
  startSellerPlanSubscription,
  getCurrentSellerPlanSubscription,
  type SellerPlan,
  type CurrentSellerPlanSubscription,
} from "../../api/admin-dashboard.api";

export default function SellerPlansPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [plans, setPlans] = useState<SellerPlan[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSellerPlanSubscription | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [businessData, planData] = await Promise.all([
          getMyBusinesses(),
          getAvailableSellerPlans(),
        ]);

        setBusinesses(businessData);
        setPlans(planData);

        const activeBusiness = businessData.find(
          (business) => business.status.toLowerCase() === "active"
        );

        if (activeBusiness) {
          setSelectedBusinessId(activeBusiness.id);
        }
      } catch {
        setError("Abonelik bilgileri yüklenemedi.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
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

    setActivating(true);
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
      )}

      {selectedBusinessId && <SellerSubscriptionHistory businessId={selectedBusinessId} />}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-pine-200 bg-pine-50/60 px-5 py-4 text-sm">
        <span className="font-medium text-ink-soft">
          Ödeme geçmişinizi ve ödeme makbuzlarınızı görüntüleyin.
        </span>
        <Link to="/seller-billing" className="font-semibold text-pine-700 hover:underline">
          Ödeme geçmişi →
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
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
    </div>
  );
}
