import type { StatusView } from "../lib/status";
import { statusToneClass } from "../lib/status";

export interface StatusPillProps {
  view: StatusView;
  className?: string;
  /** Hide the icon for dense tables. */
  hideIcon?: boolean;
}

export default function StatusPill({ view, className = "", hideIcon = false }: StatusPillProps) {
  const Icon = view.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${statusToneClass(
        view.tone,
      )} ${className}`}
    >
      {!hideIcon && <Icon size={13} strokeWidth={2.2} aria-hidden="true" />}
      {view.label}
    </span>
  );
}
