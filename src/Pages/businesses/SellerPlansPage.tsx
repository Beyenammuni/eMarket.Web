
import { useEffect, useState } from "react";
import { Check, Loader2, Store, Zap } from "lucide-react";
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
  const [currentSubscription, setCurrentSubscription] =
  useState<CurrentSellerPlanSubscription | null>(null);
const [subscriptionLoading, setSubscriptionLoading] =
  useState(false);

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
      const subscription =
        await getCurrentSellerPlanSubscription(selectedBusinessId);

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

  const subscription =
    await getCurrentSellerPlanSubscription(selectedBusinessId);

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
    const result = await startSellerPlanSubscription(
      selectedBusinessId,
      plan.id,
      returnUrl
    );

    window.location.assign(result.paymentUrl);
  } catch {
    setError("Ödeme başlatılamadı. Lütfen tekrar deneyin.");
    setActivating(false);
  }
}
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-[#115E59]" size={28} />
      </div>
    );
  }

  const freePlan = plans.find(
    (plan) => plan.price === 0 && plan.durationDays === 0
  );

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
    <div className="pazora-workspace mx-auto max-w-6xl space-y-8">
      <div>
        <p className="text-sm font-semibold text-[#115E59]">
          PAZORA SELLER
        </p>
        <h1 className="mt-2 text-2xl font-bold text-gray-950">
          Abonelik Planları
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Mağazanız için uygun planı seçin ve Pazora ile büyümeye başlayın.
        </p>
      </div>

      <div className="max-w-md border border-gray-200 bg-white p-5">
        <label className="mb-2 block text-sm font-semibold text-gray-800">
          <Store size={16} className="mr-2 inline" />
          Mağaza seçin
        </label>

        <select
          value={selectedBusinessId}
          onChange={(e) => {
            setSelectedBusinessId(e.target.value);
            setError("");
            setSuccess("");
          }}
          className="w-full border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#115E59]"
        >
          <option value="">Mağaza seçin</option>
          {businesses
            .filter((business) => business.status.toLowerCase() === "active")
            .map((business) => (
              <option key={business.id} value={business.id}>
                {business.name}
              </option>
            ))}
        </select>
      </div>

      {error && (
        <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="border border-[#B9DCD5] bg-[#E6F4F1] p-4 text-sm text-[#115E59]">
          {success}
        </div>
      )}

{selectedBusinessId && (
  <div className="border border-gray-200 bg-white p-6 shadow-sm">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-semibold tracking-wider text-gray-400">
          CURRENT SUBSCRIPTION
        </p>

        <h2 className="mt-2 text-xl font-bold text-gray-950">
          {subscriptionLoading
            ? "Abonelik bilgileri yükleniyor..."
            : currentSubscription
              ? currentSubscription.planName
              : "Aktif abonelik bulunamadı"}
        </h2>

        {currentSubscription && (
          <p className="mt-2 text-sm text-gray-500">
            Başlangıç:{" "}
            {new Date(currentSubscription.startedAt).toLocaleDateString("tr-TR")}
            {" · "}
            Bitiş:{" "}
            {currentSubscription.expiresAt.startsWith("9999")
              ? "Süresiz"
              : new Date(currentSubscription.expiresAt).toLocaleDateString("tr-TR")}
          </p>
        )}
      </div>

      {currentSubscription && (
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1.5 text-xs font-semibold ${
              currentSubscription.isPro
                ? "bg-[#E6F4F1] text-[#134E4A]"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {currentSubscription.isPro ? "PRO PLAN" : "FREE PLAN"}
          </span>

          <span className="bg-[#E6F4F1] px-3 py-1.5 text-xs font-semibold text-[#134E4A]">
            Aktif
          </span>
        </div>
      )}
    </div>
  </div>
)}
      {selectedBusinessId && <SellerSubscriptionHistory businessId={selectedBusinessId} />}

      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#DCE9DF] bg-[#F4F8F5] px-5 py-4 text-sm">
        <span className="font-medium text-[#244A36]">Ödeme geçmişinizi ve ödeme makbuzlarınızı görüntüleyin.</span>
        <a href="/seller-billing" className="font-semibold text-[#176B45] hover:underline">Ödeme geçmişi →</a>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {freePlan && (
          <div className="flex flex-col border border-gray-200 bg-white p-6">
            <div>
              <h2 className="text-xl font-bold text-gray-950">
                {freePlan.name}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Mağazanızı Pazora'da kullanmaya başlamak için.
              </p>
              <p className="mt-6 text-4xl font-bold text-gray-950">
                0 ₺
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Süresiz ücretsiz
              </p>
            </div>

           <div className="my-7 space-y-4">
  <p className="text-sm font-semibold text-gray-900">
    Ücretsiz plan özellikleri
  </p>

  {freeFeatures.map((feature) => (
    <div key={feature} className="flex items-start gap-3 text-sm text-gray-600">
      <Check size={17} className="mt-0.5 shrink-0 text-[#115E59]" />
      <span>{feature}</span>
    </div>
  ))}
</div>

            <button
              onClick={() => handleActivateFreePlan(freePlan)}
              disabled={!selectedBusinessId || activating}
              className="mt-auto flex w-full items-center justify-center gap-2 bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {activating ? (
                <Loader2 size={17} className="animate-spin" />
              ) : null}
              Ücretsiz planı etkinleştir
            </button>
          </div>
        )}

        {paidPlans.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col border border-[#115E59] bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-950">
                {plan.name}
              </h2>
              <span className="bg-[#E6F4F1] px-3 py-1 text-xs font-semibold text-[#134E4A]">
                <Zap size={13} className="mr-1 inline" />
                PRO
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Mağazanız için gelişmiş özellikler.
            </p>

            <p className="mt-6 text-4xl font-bold text-gray-950">
              {plan.price.toLocaleString("tr-TR")} {plan.currency}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {plan.durationDays} günlük abonelik
            </p>
            <div className="my-7 space-y-4">
  <div>
    <p className="text-sm font-semibold text-gray-900">
      PRO ile neler kazanırsınız?
    </p>
    <p className="mt-1 text-xs text-gray-500">
      Mağazanızı daha verimli yönetmek için gelişmiş araçlar.
    </p>
  </div>

  {proFeatures.map((feature) => (
    <div key={feature} className="flex items-start gap-3 text-sm text-gray-700">
      <Check size={17} className="mt-0.5 shrink-0 text-[#115E59]" />
      <span>{feature}</span>
    </div>
  ))}
</div>
           <button
  onClick={() => handleStartPaidPlan(plan)}
  disabled={!selectedBusinessId || activating}
  className="mt-auto w-full bg-[#115E59] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#134E4A] disabled:cursor-not-allowed disabled:opacity-50"
>
  {activating ? "Ödeme sayfası açılıyor..." : "PRO planını satın al"}
</button>
          </div>
        ))}
      </div>

      {!freePlan && paidPlans.length === 0 && (
        <p className="border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          Şu anda görüntülenecek aktif plan bulunmuyor.
        </p>
      )}
    </div>
  );
}
