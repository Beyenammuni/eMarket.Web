import type { ReactNode } from "react";
import { AlertTriangle, Inbox, LoaderCircle, RefreshCw } from "lucide-react";
import Button from "./Button";

/* -------------------------------- Loading --------------------------------- */

export interface LoadingStateProps {
  label?: string;
  className?: string;
  /** Minimal inline variant for tight spots. */
  inline?: boolean;
}

export function LoadingState({
  label = "Yükleniyor...",
  className = "",
  inline = false,
}: LoadingStateProps) {
  if (inline) {
    return (
      <span className={`inline-flex items-center gap-2 text-sm text-ink-muted ${className}`}>
        <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
        {label}
      </span>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-6 py-16 text-center ${className}`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle size={28} className="animate-spin text-pine-500" aria-hidden="true" />
      <p className="text-sm font-medium text-ink-muted">{label}</p>
    </div>
  );
}

/* --------------------------------- Error ---------------------------------- */

export interface ErrorStateProps {
  message: ReactNode;
  /** Optional retry callback — renders a retry button when provided. */
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export function ErrorState({ message, onRetry, retrying = false, className = "" }: ErrorStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-6 py-12 text-center ${className}`}
      role="alert"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle size={20} aria-hidden="true" />
      </span>
      <p className="max-w-sm text-sm leading-6 text-ink-soft">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" loading={retrying} onClick={onRetry}>
          {!retrying && <RefreshCw size={14} />}
          Tekrar dene
        </Button>
      )}
    </div>
  );
}

/* --------------------------------- Empty ---------------------------------- */

export interface EmptyStateProps {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-pine-50 text-pine-600">
        {icon ?? <Inbox size={22} aria-hidden="true" />}
      </span>
      <h3 className="mt-4 text-[15px] font-bold tracking-tight text-ink">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-[13px] leading-6 text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ------------------------------ Inline banner ------------------------------ */

export type BannerTone = "ok" | "warn" | "danger" | "info" | "pine";

const BANNER_CLASSES: Record<BannerTone, string> = {
  ok: "border-ok/25 bg-ok-soft text-ok",
  warn: "border-warn/25 bg-warn-soft text-warn",
  danger: "border-danger/25 bg-danger-soft text-danger",
  info: "border-info/25 bg-info-soft text-info",
  pine: "border-pine-300 bg-pine-50 text-pine-800",
};

export interface BannerProps {
  tone?: BannerTone;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function Banner({ tone = "pine", children, action, className = "" }: BannerProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex flex-col gap-2.5 rounded-[12px] border px-4 py-3 text-[13px] font-medium leading-5 sm:flex-row sm:items-center sm:justify-between ${BANNER_CLASSES[tone]} ${className}`}
    >
      <div className="min-w-0">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ------------------------------- Skeletons -------------------------------- */

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-[10px] bg-mist-deep ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonRows({ rows = 5, className = "" }: { rows?: number; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 px-5 py-5 sm:px-6 ${className}`} aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
