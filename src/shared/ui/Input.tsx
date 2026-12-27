import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

const FIELD_BASE =
  "w-full rounded-[10px] border border-line bg-paper text-sm text-ink placeholder:text-ink-faint transition-colors duration-150 focus:border-pine-500 focus:outline-none focus:ring-4 focus:ring-pine-500/10 disabled:cursor-not-allowed disabled:bg-mist disabled:text-ink-faint";

/* ---------------------------------- Input --------------------------------- */

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Icon rendered inside the field on the left. */
  leadingIcon?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leadingIcon, containerClassName = "", className = "", id, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={fieldId} className="text-[13px] font-semibold text-ink-soft">
          {label}
        </label>
      )}
      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint">
            {leadingIcon}
          </span>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          className={`${FIELD_BASE} h-10.5 ${leadingIcon ? "pl-10" : ""} ${
            error ? "border-danger focus:border-danger focus:ring-danger/10" : ""
          } ${className}`}
          {...rest}
        />
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
});

/* --------------------------------- Select --------------------------------- */

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Icon rendered inside the field on the left. */
  leadingIcon?: ReactNode;
  containerClassName?: string;
  /** Options can be passed as children or via this prop. */
  options?: Array<{ value: string | number; label: string }>;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    label,
    hint,
    error,
    leadingIcon,
    options,
    containerClassName = "",
    className = "",
    id,
    children,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={fieldId} className="text-[13px] font-semibold text-ink-soft">
          {label}
        </label>
      )}
      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint">
            {leadingIcon}
          </span>
        )}
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          className={`${FIELD_BASE} h-10.5 appearance-none pr-9 ${
            leadingIcon ? "pl-10" : "pl-3.5"
          } ${
            error ? "border-danger focus:border-danger focus:ring-danger/10" : ""
          } ${className}`}
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%235c6b63' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 12px center",
          }}
          {...rest}
        >
          {options
            ? options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))
            : children}
        </select>
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
});

/* -------------------------------- Textarea -------------------------------- */

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, containerClassName = "", className = "", id, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={fieldId} className="text-[13px] font-semibold text-ink-soft">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        className={`${FIELD_BASE} min-h-24 px-3.5 py-2.5 ${
          error ? "border-danger focus:border-danger focus:ring-danger/10" : ""
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
});

/* -------------------------------- Checkbox -------------------------------- */

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, containerClassName = "", className = "", id, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <label
      htmlFor={fieldId}
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] border border-line bg-mist/60 px-3.5 py-2.5 transition-colors duration-150 hover:border-pine-300 has-[:checked]:border-pine-400 has-[:checked]:bg-pine-50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 ${containerClassName}`}
    >
      <input
        ref={ref}
        id={fieldId}
        type="checkbox"
        className={`h-4.5 w-4.5 shrink-0 accent-pine-700 ${className}`}
        {...rest}
      />
      <span className="text-[13px] font-medium text-ink-soft">{label}</span>
    </label>
  );
});
