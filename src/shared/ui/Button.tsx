import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-ghost"
  | "sand";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-pine-700 text-white hover:bg-pine-800 active:bg-pine-900 disabled:bg-pine-300 shadow-[0_1px_2px_rgba(22,36,30,.08)]",
  secondary:
    "border border-line-strong bg-paper text-ink-soft hover:border-pine-400 hover:text-pine-700 disabled:text-ink-faint",
  ghost:
    "text-ink-soft hover:bg-pine-50 hover:text-pine-700 disabled:text-ink-faint",
  danger:
    "bg-danger text-white hover:brightness-95 disabled:opacity-50 shadow-[0_1px_2px_rgba(22,36,30,.08)]",
  "danger-ghost":
    "text-danger hover:bg-danger-soft disabled:opacity-50",
  sand:
    "bg-sand-500 text-white hover:bg-sand-600 disabled:opacity-50 shadow-[0_1px_2px_rgba(22,36,30,.08)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 px-3 text-[13px]",
  md: "h-10.5 gap-2 px-4 text-sm",
  lg: "h-12 gap-2.5 px-5 text-[15px]",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  block?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    icon,
    iconRight,
    block = false,
    className = "",
    children,
    disabled,
    type = "button",
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex select-none items-center justify-center rounded-[10px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine-500 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${block ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {loading ? (
        <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        icon
      )}
      {children}
      {iconRight}
    </button>
  );
});

export default Button;
