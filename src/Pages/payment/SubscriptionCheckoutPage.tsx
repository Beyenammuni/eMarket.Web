import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, CircleCheck, ShieldCheck } from "lucide-react";
import {
  createSubscriptionPayment,
  getSubscriptionCheckoutResult,
  getSubscriptionById,
  type SubscriptionDetails,
} from "../../api/subscriptions.api";
import { getProducts, type Product } from "../../api/products.api";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import { ErrorState, LoadingState } from "../../shared/ui/States";
import { formatMoney } from "../../shared/lib/format";

export default function SubscriptionCheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutHtml, setCheckoutHtml] = useState("");
  const [subscription, setSubscription] = useState<SubscriptionDetails | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const iyzicoContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCheckout() {
      try {
        const subscriptionId = sessionStorage.getItem("subscriptionId");

        if (subscriptionId) {
          const subscriptionData = await getSubscriptionById(subscriptionId);
          if (!active) return;
          setSubscription(subscriptionData);

          const productsResponse = await getProducts(subscriptionData.businessId, 1, 100);
          if (active) setProducts(productsResponse.items);
        }

        if (token) {
          try {
            const result = await getSubscriptionCheckoutResult(token);
            if (!active) return;

            console.debug("Subscription checkout result:", result);

            if (!result.isSuccess) {
              setError(result.error ?? "Ödeme sonucu alınamadı.");
            } else if (result.subscriptionStatus === "ACTIVE") {
              setError(null);
            } else {
              setError(`Abonelik durumu: ${result.subscriptionStatus ?? "Bilinmiyor"}`);
            }
          } catch (resultError) {
            console.error(resultError);
            setError("Ödeme sonucu alınamadı.");
          } finally {
            if (active) setLoading(false);
          }
          return;
        }

        if (!subscriptionId) {
          if (active) setError("Subscription ID bulunamadı.");
          return;
        }

        const returnUrl =
          "https://localhost:7172/api/payments/subscriptions/checkout-callback";

        const result = await createSubscriptionPayment(subscriptionId, returnUrl);
        if (active) setCheckoutHtml(result.paymentUrl);
      } catch (caught) {
        console.error(caught);
        if (active) setError("Ödeme formu yüklenemedi.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCheckout();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mount the iyzico checkout form scripts
  useEffect(() => {
    if (!checkoutHtml) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(checkoutHtml, "text/html");
    const scripts = Array.from(doc.querySelectorAll("script"));

    scripts.forEach((script) => {
      const newScript = document.createElement("script");
      Array.from(script.attributes).forEach((attribute) => {
        newScript.setAttribute(attribute.name, attribute.value);
      });
      newScript.textContent = script.textContent;
      document.body.appendChild(newScript);
    });

    return () => {
      scripts.forEach((script) => {
        const src = script.getAttribute("src");
        if (src) {
          document
            .querySelectorAll(`script[src="${src}"]`)
            .forEach((element) => element.remove());
        }
      });
    };
  }, [checkoutHtml]);

  if (loading) {
    return <LoadingState label="Ödeme formu yükleniyor..." />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <ErrorState message={error} />
        <Button variant="secondary" onClick={() => navigate("/customer/subscriptions")}>
          Aboneliklerime dön
        </Button>
      </div>
    );
  }

  return (
    <PageMotion className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Abonelik Ödemesi
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Aboneliğinizi başlatmak için güvenli ödeme işlemini tamamlayın.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Payment */}
        <div className="lg:col-span-2">
          <div className="rounded-[18px] border border-line bg-paper p-6 shadow-soft">
            <div className="mb-6">
              <h2 className="text-lg font-bold tracking-tight text-ink">Ödeme Bilgileri</h2>
              <p className="mt-1 text-[13px] text-ink-muted">
                Kart bilgileriniz iyzico tarafından güvenli şekilde işlenir.
              </p>
            </div>

            {token && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ok-soft text-ok">
                  <CircleCheck size={34} strokeWidth={1.5} />
                </span>
                <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
                  Ödeme Başarılı
                </h1>
                <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">
                  Aboneliğiniz başarıyla aktifleştirildi ve ödemeniz alındı.
                </p>
                <Button
                  className="mt-6"
                  iconRight={<ArrowRight size={16} />}
                  onClick={() => navigate("/customer/businesses")}
                >
                  Aboneliklerime Git
                </Button>
              </div>
            )}

            {!token && (
              <div
                id="iyzipay-checkout-form"
                ref={iyzicoContainerRef}
                className="min-h-125 w-full overflow-hidden rounded-[12px] border border-line bg-paper p-4"
              />
            )}
          </div>
        </div>

        {/* Summary */}
        <aside>
          <div className="rounded-[18px] border border-line bg-paper p-6 shadow-soft">
            <h2 className="text-lg font-bold tracking-tight text-ink">Abonelik Özeti</h2>

            {subscription?.items && subscription.items.length > 0 && (
              <div className="mt-6 border-t border-line pt-6">
                <h3 className="text-sm font-semibold text-ink">Abonelik Ürünleri</h3>
                <div className="mt-4 space-y-3">
                  {subscription.items.map((item) => {
                    const product = products.find((p) => p.id === item.productId);
                    return (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between rounded-[12px] bg-mist/60 p-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {product?.name ?? "Ürün"}
                          </p>
                          <p className="mt-1 text-xs text-ink-muted tabular-nums">
                            Miktar: {item.quantity}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-muted">Ürünler</span>
                <span className="font-medium text-ink tabular-nums">
                  {formatMoney(subscription?.weeklyProductAmount ?? 0)} / hafta
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-muted">Teslimat</span>
                <span className="font-medium text-ink tabular-nums">
                  {formatMoney(subscription?.weeklyShippingAmount ?? 0)} / hafta
                </span>
              </div>

              <div className="border-t border-line pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-ink-soft">Haftalık Toplam</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatMoney(subscription?.weeklyTotalAmount ?? 0)}
                  </span>
                </div>
              </div>

              <div className="border-t border-line pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink">Aylık Ödeme</span>
                  <span className="text-xl font-extrabold text-pine-700 tabular-nums">
                    {formatMoney(subscription?.monthlyAmount ?? 0)}
                  </span>
                </div>
                <p className="mt-1 text-right text-xs text-ink-faint">
                  Haftalık toplam × 52 ÷ 12
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[14px] bg-pine-50 p-4">
              <div className="flex gap-3">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-pine-600" />
                <div>
                  <p className="text-sm font-semibold text-pine-900">Güvenli Ödeme</p>
                  <p className="mt-1 text-xs leading-5 text-pine-800/80">
                    Ödeme bilgileriniz güvenli şekilde iyzico altyapısı üzerinden işlenmektedir.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </PageMotion>
  );
}
