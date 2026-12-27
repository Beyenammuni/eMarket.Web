import { useId, type ReactNode } from "react";

export interface TabItem<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
}

export interface TabsProps<T extends string> {
  items: Array<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

export default function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className = "",
}: TabsProps<T>) {
  const groupId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`scroll-slim -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 ${className}`}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 py-2 text-[13px] font-semibold transition-colors duration-150 ${
              active
                ? "bg-pine-700 text-white shadow-[0_1px_2px_rgba(22,36,30,.10)]"
                : "text-ink-muted hover:bg-mist hover:text-ink"
            }`}
          >
            {item.icon}
            {item.label}
            {item.badge != null && (
              <span
                className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? "bg-white/20 text-white" : "bg-mist-deep text-ink-muted"
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
      <span hidden aria-hidden="false" data-tabs-group={groupId} />
    </div>
  );
}
