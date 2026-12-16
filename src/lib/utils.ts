import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes cleanly without conflicting utility overrides.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats currency values using the tenant's configured ISO currency code (defaults to INR).
 */
export function formatCurrency(amount: number, currency = "INR", locale = "en-IN"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats distance values with tenant distance unit ("km" | "mi").
 */
export function formatDistance(value: number, unit: "km" | "mi" = "km"): string {
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 1 })} ${unit}`;
}
