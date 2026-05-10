import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrCompact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatINR(amount: number, opts?: { compact?: boolean }) {
  if (Number.isNaN(amount) || amount == null) return "₹0";
  return opts?.compact ? inrCompact.format(amount) : inrFormatter.format(amount);
}

/** Formats an Indian phone to "+91 98765 43210" style. Accepts 10-digit, 91-prefixed, or +91-prefixed input. */
export function formatPhone(raw: string) {
  const digits = String(raw ?? "").replace(/\D+/g, "");
  let ten = digits;
  if (digits.length === 12 && digits.startsWith("91")) ten = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) ten = digits.slice(1);
  if (ten.length !== 10) return raw;
  return `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;
}

const dateLong = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateShort = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
});
export function formatDate(input: Date | string | number, opts?: { short?: boolean }) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  return (opts?.short ? dateShort : dateLong).format(d);
}
