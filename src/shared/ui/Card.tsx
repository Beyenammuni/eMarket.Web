import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Renders a header slot with consistent padding + border. */
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** "panel" = larger radius for page-level panels; default "card". */
  scale?: "card" | "panel";
  /** Removes the resting shadow for nested surfaces. */
  flat?: boolean;
}

export default function Card({
  title,
  description,
  actions,
  scale = "card",
  flat = false,
  className = "",
  children,
  ...rest
}: CardProps) {
  const hasHeader = Boolean(title || description || actions);

  return (
    <section
      className={`flex flex-col border border-line bg-paper ${
        scale === "panel" ? "rounded-[20px]" : "rounded-2xl"
      } ${flat ? "" : "shadow-soft"} ${className}`}
      {...rest}
    >
      {hasHeader && (
        <header className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="min-w-0">
            {title && (
              <h2 className="truncate text-[15px] font-bold tracking-tight text-ink">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-[13px] leading-5 text-ink-muted">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
