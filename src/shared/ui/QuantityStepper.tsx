import { Minus, Plus } from "lucide-react";

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
  ariaLabel?: string;
}

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  disabled = false,
  size = "md",
  ariaLabel = "Miktar",
}: QuantityStepperProps) {
  const buttonSize = size === "sm" ? "h-7.5 w-7.5" : "h-9 w-9";
  const iconSize = size === "sm" ? 13 : 15;

  const decrement = () => {
    if (disabled) return;
    if (value > min) onChange(value - 1);
  };

  const increment = () => {
    if (disabled) return;
    if (value < max) onChange(value + 1);
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center overflow-hidden rounded-[10px] border border-line bg-paper"
    >
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || value <= min}
        aria-label="Azalt"
        className={`flex ${buttonSize} items-center justify-center text-ink-muted transition-colors hover:bg-mist hover:text-ink disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Minus size={iconSize} strokeWidth={2.2} />
      </button>
      <span
        className={`flex min-w-9 items-center justify-center px-1 text-center text-[13px] font-bold text-ink tabular-nums ${
          size === "sm" ? "min-w-7" : ""
        }`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={increment}
        disabled={disabled || value >= max}
        aria-label="Artır"
        className={`flex ${buttonSize} items-center justify-center text-ink-muted transition-colors hover:bg-mist hover:text-ink disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Plus size={iconSize} strokeWidth={2.2} />
      </button>
    </div>
  );
}
