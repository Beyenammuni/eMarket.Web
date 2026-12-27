import type { ReactNode } from "react";
import { Crown, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "./Button";

export interface ProGateProps {
  /** Whether the current plan unlocks the feature. */
  enabled: boolean;
  /** Still resolving the plan — shows a quiet placeholder. */
  loading?: boolean;
  title: ReactNode;
  description: ReactNode;
  /** Shown instead of the gate card when enabled (the real feature UI). */
  children?: ReactNode;
  /** CTA label for the upgrade card. */
  ctaLabel?: string;
  /** Route of the upgrade page. */
  ctaTo?: string;
  className?: string;
}

/**
 * Unified "PRO öelliği" gate used across seller pages (Products, Orders,
 * Inventory, Staff, Reports, Merchant AI). When enabled it renders its
 * children; otherwise an upgrade banner.
 */
export default function ProGate({
  enabled,
  loading = false,
  title,
  description,
  children,
  ctaLabel = "PRO planını incele",
  ctaTo = "/seller-plans",
  className = "",
}: ProGateProps) {
  if (enabled) return <>{children}</>;

  if (loading) {
    return (
      <div className={`rounded-2xl border border-line bg-paper p-5 shadow-soft ${className}`}>
        <div className="h-5 w-56 animate-pulse rounded bg-mist-deep" />
        <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-mist-deep" />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col gap-4 rounded-2xl border border-pine-200 bg-gradient-to-br from-paper to-pine-50/60 p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-pine-100 text-pine-700">
          <LockKeyhole size={19} aria-hidden="true" />
        </span>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-ink">{title}</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-sand-600">
              <Crown size={11} aria-hidden="true" /> Pro
            </span>
          </div>
          <p className="mt-1 max-w-xl text-sm leading-6 text-ink-muted">{description}</p>
        </div>
      </div>

      <Link to={ctaTo} className="inline-flex shrink-0">
        <Button>{ctaLabel}</Button>
      </Link>
    </div>
  );
}
