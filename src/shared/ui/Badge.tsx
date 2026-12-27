import type { ReactNode } from "react";
import { statusToneClass, type StatusTone } from "../lib/status";

export type BadgeTone = StatusTone;

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
  /** Dot indicator before the label. */
  dot?: boolean;
}

export default function Badge({
  tone = "neutral",
  children,
  className = "",
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${statusToneClass(
        tone,
      )} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
