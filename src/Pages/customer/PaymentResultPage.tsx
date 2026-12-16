import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, Loader2, ArrowRight } from "lucide-react";
import { getOrderPaymentStatus } from "../../api/orders.api";
import { useCart } from "../../context/CartContext";

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const orderId = searchParams.get("orderId");
  const paymentId = searchParams.get("paymentId");

  const [status, setStatus] = useState<
    "loading" | "success" | "failed"
  >("loading");

  useEffect(() => {
    let active = true;

    async function verifyPayment() {
      if (!orderId) {
        setStatus("failed");
        return;
      }

      try {
        const result = await getOrderPaymentStatus(orderId);

        if (!active) return;

        if (result.paymentStatus === "Succeeded") {
          setStatus("success");
          clearCart();
        } else if (result.paymentStatus === "Failed") {
          setStatus("failed");
        } else {
          setStatus("loading");
        }
      } catch {
        if (active) setStatus("failed");
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [orderId, clearCart]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm border border-gray-200">

        {status === "loading" ? (
          <>
            <Loader2 className="mx-auto h-16 w-16 text-green-600 animate-spin" />
            <h1 className="mt-5 text-2xl font-bold text-gray-900">
              Ödeme Kontrol Ediliyor
            </h1>
            <p className="mt-2 text-gray-500">
              Lütfen bekleyin, ödeme durumunuz doğrulanıyor.
            </p>
          </>
        ) : status === "success" ? (
          <>
            <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            <h1 className="mt-5 text-2xl font-bold text-gray-900">
              Ödeme Başarılı
            </h1>
            <p className="mt-2 text-gray-500">
              Siparişiniz başarıyla oluşturuldu ve ödemeniz alındı.
            </p>
          </>
        ) : (
          <>
            <XCircle className="mx-auto h-16 w-16 text-red-500" />
            <h1 className="mt-5 text-2xl font-bold text-gray-900">
              Ödeme Doğrulanamadı
            </h1>
            <p className="mt-2 text-gray-500">
              Ödeme durumu doğrulanamadı veya ödeme tamamlanmadı.
            </p>
          </>
        )}

        {paymentId && (
          <p className="mt-4 text-xs text-gray-400 break-all">
            Ödeme No: {paymentId}
          </p>
        )}

        <button
          type="button"
          disabled={status === "loading"}
          onClick={() => navigate("/customer")}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
        >
          Alışverişe Devam Et
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}