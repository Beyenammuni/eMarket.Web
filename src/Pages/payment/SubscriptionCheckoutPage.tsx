import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  createSubscriptionPayment,
  getSubscriptionCheckoutResult,
  getSubscriptionById,
  type SubscriptionDetails,
} from "../../api/subscriptions.api";
import { CheckCircle, ArrowRight } from "lucide-react";
import {
  getProducts,
  type Product,
} from "../../api/products.api";
export default function SubscriptionCheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
const token = searchParams.get("token");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutHtml, setCheckoutHtml] = useState("");
const [subscription, setSubscription] =
  useState<SubscriptionDetails | null>(null);
const [products, setProducts] = useState<Product[]>([]);
const iyzicoContainerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    async function loadCheckout() {
      try {
        const subscriptionId =
          sessionStorage.getItem("subscriptionId");
    if (subscriptionId) {
  const subscriptionData =
    await getSubscriptionById(subscriptionId);

  setSubscription(subscriptionData);

  const productsResponse = await getProducts(
    subscriptionData.businessId,
    1,
    100
  );

  setProducts(productsResponse.items);
}
if (token) {
  try {
    const result =
      await getSubscriptionCheckoutResult(token);

    console.log(
      "Subscription checkout result:",
      result
    );

    if (!result.isSuccess) {
      setError(
        result.error ??
          "Ödeme sonucu alınamadı."
      );
    } else if (
      result.subscriptionStatus === "ACTIVE"
    ) {
      setError(null);
    } else {
      setError(
        `Abonelik durumu: ${result.subscriptionStatus ?? "Bilinmiyor"}`
      );
    }
  } catch (err) {
    console.error(err);
    setError("Ödeme sonucu alınamadı.");
  } finally {
    setLoading(false);
  }

  return; // 🔴 önemli
}
        if (!subscriptionId) {
          setError("Subscription ID bulunamadı.");
          return;
        }

        const returnUrl =
  "https://localhost:7172/api/payments/subscriptions/checkout-callback";

        const result = await createSubscriptionPayment(
          subscriptionId,
          returnUrl
        );

        console.log("Iyzico checkout response:", result);
        setCheckoutHtml(result.paymentUrl);
      } catch (err) {
        console.error(err);
        setError("Ödeme formu yüklenemedi.");
      } finally {
        setLoading(false);
      }
    }

    loadCheckout();
  }, []);

useEffect(() => {
  if (!checkoutHtml) return;

  const parser = new DOMParser();
  const doc = parser.parseFromString(
    checkoutHtml,
    "text/html"
  );

  const scripts = Array.from(
    doc.querySelectorAll("script")
  );

  scripts.forEach((script) => {
    const newScript = document.createElement("script");

    Array.from(script.attributes).forEach((attribute) => {
      newScript.setAttribute(
        attribute.name,
        attribute.value
      );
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
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">
          Ödeme formu yükleniyor...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-xl bg-white p-6 shadow">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

 return (
  <div className="min-h-screen bg-gray-50">
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Abonelik Ödemesi
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Aboneliğinizi başlatmak için güvenli ödeme işlemini tamamlayın.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Payment */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Ödeme Bilgileri
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Kart bilgileriniz iyzico tarafından güvenli şekilde işlenir.
              </p>
            </div>
         {!loading && !error && token && (
  <div className="flex flex-col items-center justify-center py-10 text-center">
    <CheckCircle className="h-16 w-16 text-green-500" />

    <h1 className="mt-5 text-2xl font-bold text-gray-900">
      Ödeme Başarılı
    </h1>

    <p className="mt-2 max-w-md text-gray-500">
      Aboneliğiniz başarıyla aktifleştirildi ve ödemeniz alındı.
    </p>

    <button
      type="button"
      onClick={() => navigate("/customer/businesses")}
      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
    >
      Aboneliklerime Git
      <ArrowRight className="h-4 w-4" />
    </button>
  </div>
)}
            {!token && (
  <div
    id="iyzipay-checkout-form"
    ref={iyzicoContainerRef}
    className="min-h-125 w-full overflow-hidden rounded-xl border border-gray-100 bg-white p-4"
  />
)}
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-semibold text-gray-900">
              Abonelik Özeti
            </h2>
{subscription?.items && subscription.items.length > 0 && (
  <div className="mt-6 border-t border-gray-100 pt-6">
    <h3 className="text-sm font-semibold text-gray-900">
      Abonelik Ürünleri
    </h3>

    <div className="mt-4 space-y-3">
      {subscription.items.map((item) => {
        const product = products.find(
          (p) => p.id === item.productId
        );

        return (
          <div
            key={item.productId}
            className="flex items-center justify-between rounded-xl bg-gray-50 p-3"
          >
            <div>
              <p className="text-sm font-medium text-gray-900">
                {product?.name ?? "Ürün"}
              </p>

              <p className="mt-1 text-xs text-gray-500">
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
    <span className="text-gray-500">
      Ürünler
    </span>

    <span className="font-medium text-gray-900">
      {subscription?.weeklyProductAmount?.toFixed(2) ?? "0.00"} ₺ / hafta
    </span>
  </div>

  <div className="flex items-center justify-between text-sm">
    <span className="text-gray-500">
      Teslimat
    </span>

    <span className="font-medium text-gray-900">
      {subscription?.weeklyShippingAmount?.toFixed(2) ?? "0.00"} ₺ / hafta
    </span>
  </div>

  <div className="border-t border-gray-100 pt-4">
    <div className="flex items-center justify-between text-sm">
      <span className="font-medium text-gray-700">
        Haftalık Toplam
      </span>

      <span className="font-semibold text-gray-900">
        {subscription?.weeklyTotalAmount?.toFixed(2) ?? "0.00"} ₺
      </span>
    </div>
  </div>

  <div className="border-t border-gray-100 pt-4">
    <div className="flex items-center justify-between">
      <span className="font-semibold text-gray-900">
        Aylık Ödeme
      </span>

      <span className="text-xl font-bold text-green-600">
        {subscription?.monthlyAmount?.toFixed(2) ?? "0.00"} ₺
      </span>
    </div>

    <p className="mt-1 text-right text-xs text-gray-400">
      Haftalık toplam × 52 ÷ 12
    </p>
  </div>
</div>

            <div className="mt-6 rounded-xl bg-green-50 p-4">
              <div className="flex gap-3">
                <div className="mt-0.5 text-green-600">
                  🔒
                </div>

                <div>
                  <p className="text-sm font-semibold text-green-800">
                    Güvenli Ödeme
                  </p>

                  <p className="mt-1 text-xs leading-5 text-green-700">
                    Ödeme bilgileriniz güvenli şekilde iyzico altyapısı
                    üzerinden işlenmektedir.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  </div>
);
}
