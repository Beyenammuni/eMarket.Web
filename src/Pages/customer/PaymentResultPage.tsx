import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowRight, CircleCheck, LoaderCircle, XCircle } from "lucide-react";
import { getOrderPaymentStatus } from "../../api/orders.api";
import { useCart } from "../../context/CartContext";
import Button from "../../shared/ui/Button";

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const orderId = searchParams.get("orderId");
  const paymentId = searchParams.get("paymentId");

  const [status, setStatus] = useState<"loading" | "success" | "failed" | "pending">("loading");

  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    const maxAttempts = 10;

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
          try {
            await clearCart();
          } catch (error) {
            console.error("Payment succeeded but cart cleanup failed:", error);
          }
          return;
        }

        if (result.paymentStatus === "Failed") {
          setStatus("failed");
          return;
        }
      } catch (error) {
        console.warn("Payment status check failed; retrying:", error);
      }

      if (!active) return;
      if (attempts >= maxAttempts) {
        setStatus("pending");
        return;
      }

      attempts += 1;
      timeout = setTimeout(() => void verifyPayment(), 2000);
    }

    void verifyPayment();

    return () => {
      active = false;
      if (timeout) clearTimeout(timeout);
    };
  }, [orderId, clearCart]);

  const view =
    status === "loading"
      ? {
          icon: <LoaderCircle className="animate-spin" size={52} strokeWidth={1.6} />,
          iconClass: "bg-mist text-pine-600",
          title: "Ödeme Kontrol Ediliyor",
          description: "Ödeme sağlayıcısından ve sunucumuzdan onay bekleniyor.",
        }
      : status === "success"
        ? {
            icon: <CircleCheck size={52} strokeWidth={1.5} />,
            iconClass: "bg-ok-soft text-ok",
            title: "Ödeme Başarılı",
            description: "Siparişiniz başarıyla oluşturuldu ve ödemeniz alındı.",
          }
        : status === "pending"
          ? {
              icon: <LoaderCircle size={52} strokeWidth={1.6} />,
              iconClass: "bg-mist text-pine-600",
              title: "Ödeme Onayı Bekleniyor",
              description: "Ödeme sağlayıcısının yanıtı henüz ulaşmadı. Siparişlerim sayfasından durumunuzu tekrar kontrol edebilirsiniz.",
            }
          : {
              icon: <XCircle size={52} strokeWidth={1.5} />,
              iconClass: "bg-danger-soft text-danger",
              title: "Ödeme Başarısız",
              description: "Ödeme sağlayıcısı işlemin başarısız olduğunu bildirdi. Siparişinizi yeniden deneyebilirsiniz.",
            };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-[20px] border border-line bg-paper p-8 text-center shadow-soft">
        <span
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-[22px] ${view.iconClass}`}
        >
          {view.icon}
        </span>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-ink">{view.title}</h1>
        <p className="mt-2.5 text-sm leading-6 text-ink-muted">{view.description}</p>

        {paymentId && (
          <p className="mt-4 break-all text-xs text-ink-faint">Ödeme No: {paymentId}</p>
        )}

        <Button
          size="lg"
          className="mt-7"
          disabled={status === "loading"}
          onClick={() => navigate(status === "pending" ? "/customer/orders" : "/customer")}
          iconRight={<ArrowRight size={16} />}
        >
          {status === "pending" ? "Siparişlerimi Gör" : "Alışverişe Devam Et"}
        </Button>
      </div>
    </div>
  );
}
