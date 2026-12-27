import {
  Ban,
  CircleCheck,
  CircleDashed,
  Clock3,
  PackageCheck,
  Truck,
  Wallet,
  XCircle,
  PauseCircle,
  RefreshCcw,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export type StatusTone = "ok" | "warn" | "danger" | "info" | "neutral" | "pine";

export interface StatusView {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-mist-deep text-ink-muted",
  pine: "bg-pine-50 text-pine-700",
};

export function statusToneClass(tone: StatusTone): string {
  return TONE_CLASSES[tone];
}

function normalize(status: string): string {
  return status.toLowerCase().replace(/[\s_-]/g, "");
}

/** Shared order-status presentation for seller + customer surfaces. */
export function getOrderStatusView(status: string): StatusView {
  const value = normalize(status);

  if (value.includes("cancell") || value.includes("iptal")) {
    return { label: "İptal edildi", tone: "danger", icon: XCircle };
  }
  if (value.includes("refund") || value.includes("iade")) {
    return { label: "İade edildi", tone: "warn", icon: RefreshCcw };
  }
  if (value.includes("deliver") || value.includes("teslim") || value.includes("complete")) {
    return { label: "Teslim edildi", tone: "ok", icon: CircleCheck };
  }
  if (value.includes("ship") || value.includes("karg") || value.includes("transit")) {
    return { label: "Kargoda", tone: "info", icon: Truck };
  }
  if (value.includes("process") || value.includes("hazırl")) {
    return { label: "Hazırlanıyor", tone: "pine", icon: PackageCheck };
  }
  if (value.includes("paid") || value.includes("ödend")) {
    return { label: "Ödendi", tone: "ok", icon: Wallet };
  }
  if (value.includes("pending") || value.includes("bekl")) {
    return { label: "Bekliyor", tone: "warn", icon: Clock3 };
  }
  if (value.includes("draft")) {
    return { label: "Taslak", tone: "neutral", icon: CircleDashed };
  }
  return { label: status, tone: "neutral", icon: CircleDashed };
}

/** Business / store status. */
export function getBusinessStatusView(status: string): StatusView {
  const value = normalize(status);

  if (value === "active" || value.includes("approved")) {
    return { label: "Aktif", tone: "ok", icon: ShieldCheck };
  }
  if (value.includes("pending")) {
    return { label: "Onay bekliyor", tone: "warn", icon: Clock3 };
  }
  if (value.includes("suspend")) {
    return { label: "Askıda", tone: "danger", icon: Ban };
  }
  if (value.includes("closed")) {
    return { label: "Kapalı", tone: "neutral", icon: Ban };
  }
  return { label: status, tone: "neutral", icon: CircleDashed };
}

/** Promotion / campaign status. */
export function getPromotionStatusView(status: string): StatusView {
  const value = normalize(status);

  if (value.includes("active")) {
    return { label: "Aktif", tone: "ok", icon: CircleCheck };
  }
  if (value.includes("scheduled")) {
    return { label: "Planlandı", tone: "info", icon: Clock3 };
  }
  if (value.includes("paused")) {
    return { label: "Duraklatıldı", tone: "warn", icon: PauseCircle };
  }
  if (value.includes("completed")) {
    return { label: "Tamamlandı", tone: "neutral", icon: CircleCheck };
  }
  if (value.includes("cancelled")) {
    return { label: "İptal edildi", tone: "danger", icon: XCircle };
  }
  if (value.includes("draft")) {
    return { label: "Taslak", tone: "neutral", icon: CircleDashed };
  }
  return { label: status, tone: "neutral", icon: CircleDashed };
}

/** Subscription status. */
export function getSubscriptionStatusView(status: string): StatusView {
  const value = normalize(status);

  if (value.includes("active")) {
    return { label: "Aktif", tone: "ok", icon: CircleCheck };
  }
  if (value.includes("cancel")) {
    return { label: "İptal edildi", tone: "danger", icon: XCircle };
  }
  if (value.includes("paused") || value.includes("skipped")) {
    return { label: "Duraklatıldı", tone: "warn", icon: PauseCircle };
  }
  if (value.includes("pending")) {
    return { label: "Bekliyor", tone: "warn", icon: Clock3 };
  }
  return { label: status, tone: "neutral", icon: CircleDashed };
}

/** Payment status (iyzico pipeline). */
export function getPaymentStatusView(status: string): StatusView {
  const value = normalize(status);

  if (value.includes("succeed")) {
    return { label: "Başarılı", tone: "ok", icon: CircleCheck };
  }
  if (value.includes("fail")) {
    return { label: "Başarısız", tone: "danger", icon: XCircle };
  }
  if (value.includes("pending") || value.includes("processing")) {
    return { label: "İşlemde", tone: "warn", icon: Clock3 };
  }
  return { label: status, tone: "neutral", icon: CircleDashed };
}
