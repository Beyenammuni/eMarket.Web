import type { LucideIcon } from "lucide-react";

export interface StatCardProps {
  label: string;
  value: string;
  /** Secondary line under the value. */
  hint?: string;
  icon: LucideIcon;
  tone?: "pine" | "warn" | "danger" | "info" | "sand";
}

const TONE_CLASSES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  pine: "bg-pine-50 text-pine-700",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  sand: "bg-sand-50 text-sand-600",
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "pine",
}: StatCardProps) {
  return (
    <article className="rounded-2xl border border-line bg-paper p-5 shadow-soft transition-shadow duration-150 hover:shadow-raised">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate text-[13px] font-medium text-ink-muted">{label}</span>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${TONE_CLASSES[tone]}`}
        >
          <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3.5 text-[1.55rem] font-extrabold leading-tight tracking-tight text-ink tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>}
    </article>
  );
}
