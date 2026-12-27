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

  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");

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

  const view =
    status === "loading"
      ? {
          icon: <LoaderCircle className="animate-spin" size={52} strokeWidth={1.6} />,
          iconClass: "bg-mist text-pine-600",
          title: "Ödeme Kontrol Ediliyor",
          description: "Lütfen bekleyin, ödeme durumunuz doğrulanıyor.",
        }
      : status === "success"
        ? {
            icon: <CircleCheck size={52} strokeWidth={1.5} />,
            iconClass: "bg-ok-soft text-ok",
            title: "Ödeme Başarılı",
            description: "Siparişiniz başarıyla oluşturuldu ve ödemeniz alındı.",
          }
        : {
            icon: <XCircle size={52} strokeWidth={1.5} />,
            iconClass: "bg-danger-soft text-danger",
            title: "Ödeme Doğrulanamadı",
            description: "Ödeme durumu doğrulanamadı veya ödeme tamamlanmadı.",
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
          onClick={() => navigate("/customer")}
          iconRight={<ArrowRight size={16} />}
        >
          Alışverişe Devam Et
        </Button>
      </div>
    </div>
  );
}
