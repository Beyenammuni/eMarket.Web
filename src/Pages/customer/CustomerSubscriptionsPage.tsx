import { useEffect, useState } from "react";
import {
  ChevronRight,
  CircleCheck,
  Clock3,
  CreditCard,
  Package,
  RefreshCw,
  Repeat,
  SkipForward,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getMySubscriptions,
  cancelSubscription,
  skipSubscription,
  type SubscriptionDetails,
} from "../../api/subscriptions.api";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import StatCard from "../../shared/ui/StatCard";
import { EmptyState, Banner } from "../../shared/ui/States";
import { formatDate, formatMoney, formatShortId } from "../../shared/lib/format";
import { getApiErrorMessage } from "../../shared/lib/api-error";

const deliveryDays = [
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
];

function getSubscriptionStatus(status: string) {
  const value = status.toLowerCase().replace(/[\s_-]/g, "");

  if (value.includes("cancel")) {
    return { label: "İptal Edildi", tone: "danger", icon: XCircle };
  }
  if (value.includes("active")) {
    return { label: "Aktif", tone: "ok", icon: CircleCheck };
  }
  if (value.includes("pause")) {
    return { label: "Duraklatıldı", tone: "warn", icon: Clock3 };
  }
  if (value.includes("pending")) {
    return { label: "Beklemede", tone: "warn", icon: Clock3 };
  }
  return { label: status || "Bilinmiyor", tone: "neutral", icon: Clock3 };
}

const TONE_BADGE: Record<string, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-mist-deep text-ink-muted",
};

export default function CustomerSubscriptionsPage() {
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState<SubscriptionDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [skippingId, setSkippingId] = useState<string | null>(null);

  async function loadSubscriptions(isRefresh = false) {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getMySubscriptions();
      setSubscriptions(data);
    } catch (caught) {
      console.error("Load my subscriptions error:", caught);
      setError(getApiErrorMessage(caught, "Abonelikleriniz yüklenirken bir hata oluştu."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadSubscriptions();
  }, []);

  async function handleCancel(subscriptionId: string) {
    const confirmed = window.confirm(
      "Bu aboneliği iptal etmek istediğinizden emin misiniz?",
    );

    if (!confirmed) return;

    try {
      setCancelingId(subscriptionId);
      setError("");
      await cancelSubscription(subscriptionId);
      await loadSubscriptions(true);
    } catch (caught) {
      console.error("Cancel subscription error:", caught);
      setError(getApiErrorMessage(caught, "Abonelik iptal edilemedi. Lütfen tekrar deneyin."));
    } finally {
      setCancelingId(null);
    }
  }

  async function handleSkip(subscriptionId: string) {
    const confirmed = window.confirm(
      "Bir sonraki teslimatı bir hafta ertelemek istediğinizden emin misiniz?",
    );
    if (!confirmed) return;

    try {
      setSkippingId(subscriptionId);
      setError("");
      await skipSubscription(subscriptionId);
      await loadSubscriptions(true);
    } catch (caught) {
      console.error("Skip subscription delivery error:", caught);
      setError(getApiErrorMessage(caught, "Sonraki teslimat ertelenemedi. Lütfen tekrar deneyin."));
    } finally {
      setSkippingId(null);
    }
  }

  const activeCount = subscriptions.filter(
    (subscription) => getSubscriptionStatus(subscription.status).label === "Aktif",
  ).length;

  const cancelledCount = subscriptions.filter(
    (subscription) => getSubscriptionStatus(subscription.status).label === "İptal Edildi",
  ).length;

  return (
    <PageMotion className="space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-ink-muted">
        <button
          type="button"
          onClick={() => navigate("/customer")}
          className="transition-colors hover:text-pine-700"
        >
          Ana Sayfa
        </button>
        <ChevronRight size={14} />
        <span className="font-medium text-ink">Aboneliklerim</span>
      </nav>

      {/* Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-pine-50 px-3 py-1.5 text-xs font-semibold text-pine-700">
            <Repeat size={13} />
            Düzenli Teslimat
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Aboneliklerim
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            Aboneliklerinizi, teslimat tarihlerinizi ve ödeme tutarlarınızı buradan takip edin.
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />}
          onClick={() => void loadSubscriptions(true)}
          disabled={loading || refreshing}
          className="self-start sm:self-auto"
        >
          Yenile
        </Button>
      </section>

      {/* Summary */}
      <section className="grid gap-3.5 sm:grid-cols-3">
        <StatCard
          label="Toplam abonelik"
          value={loading ? "—" : String(subscriptions.length)}
          hint="Tüm abonelikleriniz"
          icon={Repeat}
        />
        <StatCard
          label="Aktif abonelik"
          value={loading ? "—" : String(activeCount)}
          hint="Devam eden abonelikler"
          icon={CircleCheck}
          tone="pine"
        />
        <StatCard
          label="İptal edilen"
          value={loading ? "—" : String(cancelledCount)}
          hint="İptal edilmiş abonelikler"
          icon={XCircle}
          tone="danger"
        />
      </section>

      {/* Error */}
      {!loading && error && (
        <Banner tone="danger" action={
          <button
            type="button"
            onClick={() => void loadSubscriptions()}
            className="text-[13px] font-bold underline"
          >
            Tekrar dene
          </button>
        }>
          {error}
        </Banner>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-[18px] border border-line bg-paper p-6 shadow-soft"
            >
              <div className="h-5 w-40 rounded-[10px] bg-mist-deep" />
              <div className="mt-4 h-4 w-64 rounded-[10px] bg-mist-deep" />
              <div className="mt-6 h-24 rounded-[14px] bg-mist-deep" />
            </div>
          ))}
        </div>
      )}

      {/* Subscription list */}
      {!loading && !error && subscriptions.length > 0 && (
        <section aria-label="Abonelikleriniz" className="space-y-4">
          {subscriptions.map((subscription) => {
            const status = getSubscriptionStatus(subscription.status);
            const StatusIcon = status.icon;
            const isCancelled = status.label === "İptal Edildi";
            const isActive = status.label === "Aktif";
            const totalQuantity = subscription.items.reduce(
              (sum, item) => sum + item.quantity,
              0,
            );

            const details = [
              {
                icon: Clock3,
                iconClass: "bg-info-soft text-info",
                label: "Teslimat günü",
                value: deliveryDays[subscription.deliveryDay] ?? "Belirtilmedi",
              },
              {
                icon: Clock3,
                iconClass: "bg-warn-soft text-warn",
                label: "Sonraki teslimat",
                value: formatDate(subscription.nextDeliveryDate),
              },
              {
                icon: Package,
                iconClass: "bg-pine-50 text-pine-700",
                label: "Seçilen ürünler",
                value: `${subscription.items.length} ürün · ${totalQuantity} adet`,
              },
              {
                icon: CreditCard,
                iconClass: "bg-ok-soft text-ok",
                label: "Aylık tutar",
                value: formatMoney(subscription.monthlyAmount),
                emphasis: true,
              },
            ];

            return (
              <article
                key={subscription.id}
                className="overflow-hidden rounded-[18px] border border-line bg-paper shadow-soft"
              >
                {/* Card heading */}
                <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-pine-50 text-pine-600">
                      <Repeat size={21} />
                    </span>
                    <div>
                      <p className="text-xs text-ink-faint">Abonelik numarası</p>
                      <h2 className="mt-1 break-all text-sm font-bold text-ink">
                        {formatShortId(subscription.id)}
                      </h2>
                      <p className="mt-1 text-xs text-ink-muted">
                        Mağaza: {subscription.businessId.slice(0, 8)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${TONE_BADGE[status.tone]}`}
                  >
                    <StatusIcon size={14} />
                    {status.label}
                  </span>
                </div>

                {/* Details */}
                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
                  {details.map((detail) => {
                    const Icon = detail.icon;
                    return (
                      <div key={detail.label} className="flex items-start gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${detail.iconClass}`}
                        >
                          <Icon size={17} />
                        </span>
                        <div>
                          <p className="text-xs text-ink-faint">{detail.label}</p>
                          <p
                            className={`mt-1 text-sm font-bold text-ink ${
                              detail.emphasis ? "text-lg font-extrabold tabular-nums" : ""
                            }`}
                          >
                            {detail.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-3 border-t border-line bg-mist/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="text-xs leading-5 text-ink-muted tabular-nums">
                    Haftalık ürün: {formatMoney(subscription.weeklyProductAmount)}
                    {" · "}
                    Teslimat: {formatMoney(subscription.weeklyShippingAmount)}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {isActive && (
                      <Button
                        variant="secondary"
                        icon={<SkipForward size={15} />}
                        loading={skippingId === subscription.id}
                        disabled={cancelingId === subscription.id}
                        onClick={() => void handleSkip(subscription.id)}
                      >
                        Sonraki teslimatı ertele
                      </Button>
                    )}
                    {!isCancelled && (
                      <Button
                        variant="danger-ghost"
                        icon={<XCircle size={15} />}
                        loading={cancelingId === subscription.id}
                        disabled={skippingId === subscription.id}
                        onClick={() => void handleCancel(subscription.id)}
                      >
                        Aboneliği İptal Et
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Empty state */}
      {!loading && !error && subscriptions.length === 0 && (
        <EmptyState
          icon={<Repeat size={28} />}
          title="Henüz aboneliğiniz yok"
          description="Düzenli teslimat için bir mağazadan abonelik oluşturabilir, teslimat gününüzü ve ürünlerinizi belirleyebilirsiniz."
          action={
            <Button iconRight={<ChevronRight size={16} />} onClick={() => navigate("/customer/businesses")}>
              Mağazaları Keşfet
            </Button>
          }
        />
      )}
    </PageMotion>
  );
}
