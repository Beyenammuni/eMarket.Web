const currencyFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 2,
});

const currencyCompactFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("tr-TR");

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const shortDateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "2-digit",
  month: "short",
});

/** "1.234,56 ₺" */
export function formatMoney(value: number | null | undefined): string {
  return currencyFormatter.format(value ?? 0);
}

/** "1.235 ₺" — for KPI cards and chart axes */
export function formatMoneyCompact(value: number | null | undefined): string {
  return currencyCompactFormatter.format(value ?? 0);
}

/** "12.345" */
export function formatCount(value: number | null | undefined): string {
  return numberFormatter.format(value ?? 0);
}

/** "21 Aralık 2026" */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

/** "21 Ara, 14:30" */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

/** "21 Ara" — for chart labels */
export function formatShortDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return shortDateFormatter.format(date);
}

/** "#A1B2C3D4" from a GUID */
export function formatShortId(value: string | null | undefined): string {
  if (!value) return "—";
  return `#${value.slice(0, 8).toUpperCase()}`;
}

/** Percentage discount between two prices */
export function discountPercent(
  originalPrice: number,
  discountedPrice: number,
): number {
  if (originalPrice <= 0 || discountedPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
}

/** UTC yyyy-MM-dd for API date-range params */
export function toUtcIsoString(date: Date): string {
  return date.toISOString();
}

/** yyyy-MM-dd (local) for <input type="date"> */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Days-ago helper for period pickers */
export function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}
