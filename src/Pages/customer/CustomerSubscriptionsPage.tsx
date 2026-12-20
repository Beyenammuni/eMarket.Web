
import { useEffect, useState } from "react";
import {
  Repeat,
  CalendarDays,
  Package,
  CreditCard,
  RefreshCw,
  XCircle,
  ChevronRight,
  Clock3,
  CircleCheck,
  SkipForward,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getMySubscriptions,
  cancelSubscription,
  skipSubscription,
  type SubscriptionDetails,
} from "../../api/subscriptions.api";

const deliveryDays = [
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
];

function formatPrice(price: number) {
  return price.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Belirtilmedi";
  }

  return parsedDate.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getSubscriptionStatus(status: string) {
  const value = status.toLowerCase().replace(/[\s_-]/g, "");

  if (value.includes("cancel")) {
    return {
      label: "İptal Edildi",
      className: "bg-red-50 text-red-700",
      icon: XCircle,
    };
  }

  if (value.includes("active")) {
    return {
      label: "Aktif",
      className: "bg-green-50 text-green-700",
      icon: CircleCheck,
    };
  }

  if (value.includes("pause")) {
    return {
      label: "Duraklatıldı",
      className: "bg-amber-50 text-amber-700",
      icon: Clock3,
    };
  }

  if (value.includes("pending")) {
    return {
      label: "Beklemede",
      className: "bg-orange-50 text-orange-700",
      icon: Clock3,
    };
  }

  return {
    label: status || "Bilinmiyor",
    className: "bg-gray-100 text-gray-700",
    icon: Clock3,
  };
}

export default function CustomerSubscriptionsPage() {
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState<
    SubscriptionDetails[]
  >([]);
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
    } catch (err) {
      console.error("Load my subscriptions error:", err);
      setError("Abonelikleriniz yüklenirken bir hata oluştu.");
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
      "Bu aboneliği iptal etmek istediğinizden emin misiniz?"
    );

    if (!confirmed) return;

    try {
      setCancelingId(subscriptionId);
      setError("");

      await cancelSubscription(subscriptionId);
      await loadSubscriptions(true);
    } catch (err) {
      console.error("Cancel subscription error:", err);
      setError(
        "Abonelik iptal edilemedi. Lütfen tekrar deneyin."
      );
    } finally {
      setCancelingId(null);
    }
  }

  async function handleSkip(subscriptionId: string) {
    const confirmed = window.confirm(
      "Bir sonraki teslimatı bir hafta ertelemek istediğinizden emin misiniz?"
    );
    if (!confirmed) return;

    try {
      setSkippingId(subscriptionId);
      setError("");
      await skipSubscription(subscriptionId);
      await loadSubscriptions(true);
    } catch (err) {
      console.error("Skip subscription delivery error:", err);
      setError("Sonraki teslimat ertelenemedi. Lütfen tekrar deneyin.");
    } finally {
      setSkippingId(null);
    }
  }

  const activeCount = subscriptions.filter(
    (subscription) =>
      getSubscriptionStatus(subscription.status).label === "Aktif"
  ).length;

  const cancelledCount = subscriptions.filter(
    (subscription) =>
      getSubscriptionStatus(subscription.status).label ===
      "İptal Edildi"
  ).length;

  return (
    <div className="pazora-customer-subscriptions space-y-7">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <button
          type="button"
          onClick={() => navigate("/customer")}
          className="transition hover:text-green-600"
        >
          Ana Sayfa
        </button>

        <ChevronRight size={15} />

        <span className="font-medium text-gray-900">
          Aboneliklerim
        </span>
      </div>

      {/* Heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
            <Repeat size={14} />
            Düzenli Teslimat
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Aboneliklerim
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Aboneliklerinizi, teslimat tarihlerinizi ve ödeme
            tutarlarınızı buradan takip edin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadSubscriptions(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Yenile
        </button>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Toplam abonelik
            </span>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
              <Repeat size={20} />
            </span>
          </div>

          <p className="mt-4 text-3xl font-extrabold text-gray-900">
            {loading ? "—" : subscriptions.length}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Tüm abonelikleriniz
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Aktif abonelik
            </span>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <CircleCheck size={20} />
            </span>
          </div>

          <p className="mt-4 text-3xl font-extrabold text-gray-900">
            {loading ? "—" : activeCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Devam eden abonelikler
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              İptal edilen
            </span>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <XCircle size={20} />
            </span>
          </div>

          <p className="mt-4 text-3xl font-extrabold text-gray-900">
            {loading ? "—" : cancelledCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            İptal edilmiş abonelikler
          </p>
        </div>
      </section>

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-semibold text-red-800">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadSubscriptions()}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Tekrar dene
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-3xl border border-gray-200 bg-white p-6"
            >
              <div className="h-5 w-40 rounded bg-gray-200" />
              <div className="mt-4 h-4 w-64 rounded bg-gray-100" />
              <div className="mt-6 h-24 rounded-2xl bg-gray-100" />
            </div>
          ))}
        </div>
      )}

      {/* Subscription list */}
      {!loading && !error && subscriptions.length > 0 && (
        <section className="space-y-4">
          {subscriptions.map((subscription) => {
            const status = getSubscriptionStatus(
              subscription.status
            );
            const StatusIcon = status.icon;
            const isCancelled = status.label === "İptal Edildi";
            const isActive = status.label === "Aktif";
            const totalQuantity = subscription.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );

            return (
              <article
                key={subscription.id}
                className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Card heading */}
                <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                      <Repeat size={23} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Abonelik numarası
                      </p>

                      <h2 className="mt-1 break-all text-sm font-bold text-gray-900">
                        #{subscription.id.slice(0, 8)}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        Mağaza: {subscription.businessId.slice(0, 8)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ${status.className}`}
                  >
                    <StatusIcon size={14} />
                    {status.label}
                  </span>
                </div>

                {/* Details */}
                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                      <CalendarDays size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Teslimat günü
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-900">
                        {deliveryDays[subscription.deliveryDay] ??
                          "Belirtilmedi"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Clock3 size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Sonraki teslimat
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-900">
                        {formatDate(subscription.nextDeliveryDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                      <Package size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Seçilen ürünler
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-900">
                        {subscription.items.length} ürün · {totalQuantity} adet
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                      <CreditCard size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Aylık tutar
                      </p>

                      <p className="mt-1 text-lg font-extrabold text-gray-900">
                        {formatPrice(subscription.monthlyAmount)} ₺
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="text-xs leading-5 text-gray-500">
                    Haftalık ürün: {formatPrice(subscription.weeklyProductAmount)} ₺
                    {" · "}
                    Teslimat: {formatPrice(subscription.weeklyShippingAmount)} ₺
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {isActive && (
                      <button
                        type="button"
                        onClick={() => void handleSkip(subscription.id)}
                        disabled={skippingId === subscription.id || cancelingId === subscription.id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {skippingId === subscription.id ? (
                          <>
                            <RefreshCw size={15} className="animate-spin" />
                            Erteleniyor...
                          </>
                        ) : (
                          <>
                            <SkipForward size={16} />
                            Sonraki teslimatı ertele
                          </>
                        )}
                      </button>
                    )}
                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => void handleCancel(subscription.id)}
                        disabled={cancelingId === subscription.id || skippingId === subscription.id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {cancelingId === subscription.id ? (
                          <>
                            <RefreshCw size={15} className="animate-spin" />
                            İptal ediliyor...
                          </>
                        ) : (
                          <>
                            <XCircle size={16} />
                            Aboneliği İptal Et
                          </>
                        )}
                      </button>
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
        <div className="rounded-3xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <Repeat size={30} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-gray-900">
            Henüz aboneliğiniz yok
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Düzenli teslimat için bir mağazadan abonelik oluşturabilir,
            teslimat gününüzü ve ürünlerinizi belirleyebilirsiniz.
          </p>

          <button
            type="button"
            onClick={() => navigate("/customer/businesses")}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-700"
          >
            Mağazaları Keşfet
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
