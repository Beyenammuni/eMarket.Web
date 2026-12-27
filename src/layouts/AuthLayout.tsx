import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import PazoraLogo from "../components/brand/PazoraLogo";

export interface AuthLayoutProps {
  /** Hero-side eyebrow chip. */
  chip?: string;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** Extra content under the form card (e.g. links). */
  footer?: ReactNode;
}

export default function AuthLayout({
  chip = "PAZORA PLATFORM",
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-mist">
      {/* Ambient decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-72 top-[8%] -z-10 h-130 w-130 rounded-full border border-pine-200/50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-96 bottom-[-14rem] -z-10 h-155 w-155 rounded-full border border-pine-200/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-[-8rem] -z-10 h-100 w-100 rounded-full bg-pine-100/60 blur-3xl"
      />

      {/* Brand bar */}
      <header className="mx-auto flex h-20 w-full max-w-360 items-center px-5 sm:px-8">
        <Link to="/login" aria-label="Pazora" className="inline-flex items-center">
          <PazoraLogo />
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-360 flex-1 items-center gap-14 px-5 pb-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24">
        {/* Value proposition */}
        <section className="hidden flex-col gap-7 py-10 lg:flex">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-pine-200 bg-paper/80 px-4 py-2 text-[11px] font-bold tracking-[0.14em] text-pine-700 shadow-soft">
            {chip}
          </span>
          <h1 className="max-w-xl text-[2.9rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-ink">
            {title}
          </h1>
          {description && (
            <p className="max-w-lg text-[15px] leading-8 text-ink-muted">{description}</p>
          )}
        </section>

        {/* Form card */}
        <section className="mx-auto w-full max-w-md">
          <div className="rounded-[22px] border border-line bg-paper/95 p-7 shadow-raised backdrop-blur-sm sm:p-9">
            <h2 className="text-[26px] font-extrabold tracking-[-0.035em] text-ink lg:hidden">
              {title}
            </h2>
            {children}
          </div>
          {footer && <div className="mt-5 text-center text-sm text-ink-muted">{footer}</div>}
        </section>
      </main>
    </div>
  );
}
