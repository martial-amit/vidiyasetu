/**
 * India-specific formatters and date helpers. The single import every
 * surface should reach for instead of `Intl.NumberFormat("en-US")` etc.
 *
 * Why a dedicated module:
 *   - Indian comma system (1,00,000 — not 100,000) is non-trivial.
 *   - "₹5L" / "₹1.2Cr" reads naturally to schools; "$500K" does not.
 *   - DD/MM/YYYY is the parent-facing default — switching MM/DD by
 *     accident would silently corrupt every receipt.
 *   - Academic year runs Apr–Mar (CBSE / ICSE / state boards). Q1 of
 *     "this year" depends on whether you mean fiscal or academic.
 */

// ---------- currency ----------

const inrIntl = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrIntlPaise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numIntlIN = new Intl.NumberFormat("en-IN");

/**
 * Format rupees (NOT paise) using the Indian comma system.
 * 100000 → "₹1,00,000".
 */
export function rupees(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  return inrIntl.format(Math.round(amount));
}

/**
 * Format paise as rupees with exactly 2 decimal places. Pass paise; we
 * divide by 100 and format. 12500 paise → "₹125.00".
 */
export function paiseToRupees(paise: number): string {
  if (!Number.isFinite(paise)) return "₹0.00";
  return inrIntlPaise.format(paise / 100);
}

/**
 * Compact rupees with native lakh/crore vocabulary — what schools
 * actually use in conversation. Negative numbers preserve sign.
 *
 * 999          → "₹999"
 * 99_999       → "₹99,999"
 * 100_000      → "₹1L"
 * 250_000      → "₹2.5L"
 * 1_50_00_000  → "₹1.5Cr"
 */
export function rupeesCompact(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (abs >= 10_000_000) {
    const crore = abs / 10_000_000;
    return `${sign}₹${trimZero(crore.toFixed(2))}Cr`;
  }
  if (abs >= 100_000) {
    const lakh = abs / 100_000;
    return `${sign}₹${trimZero(lakh.toFixed(2))}L`;
  }
  return `${sign}${inrIntl.format(Math.round(abs))}`;
}

/** Same as rupeesCompact but takes paise (the unit we store everywhere). */
export function paiseCompact(paise: number): string {
  return rupeesCompact(paise / 100);
}

function trimZero(s: string): string {
  // "2.50" → "2.5", "2.00" → "2"
  if (!s.includes(".")) return s;
  return s.replace(/\.?0+$/, "");
}

/** Indian numeric formatter (no currency). 100000 → "1,00,000". */
export function inrNumber(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return numIntlIN.format(n);
}

// ---------- numbers in words ----------

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function under1000(n: number): string {
  if (n < 20) return ONES[n]!;
  if (n < 100) {
    const t = TENS[Math.floor(n / 10)]!;
    const o = n % 10 ? ` ${ONES[n % 10]}` : "";
    return `${t}${o}`;
  }
  const h = `${ONES[Math.floor(n / 100)]} Hundred`;
  const r = n % 100 ? ` ${under1000(n % 100)}` : "";
  return `${h}${r}`;
}

function intInWords(n: number): string {
  if (n === 0) return "Zero";
  if (n < 0) return `Minus ${intInWords(-n)}`;
  const crore = Math.floor(n / 10_000_000);
  const lakh = Math.floor((n / 100_000) % 100);
  const thousand = Math.floor((n / 1_000) % 100);
  const remainder = n % 1_000;
  const parts: string[] = [];
  if (crore) parts.push(`${under1000(crore)} Crore`);
  if (lakh) parts.push(`${under1000(lakh)} Lakh`);
  if (thousand) parts.push(`${under1000(thousand)} Thousand`);
  if (remainder) parts.push(under1000(remainder));
  return parts.join(" ");
}

/**
 * Convert a paise amount to "Rupees ... and ... Paise Only" — the
 * legal convention required on tax invoices, fee receipts, and any
 * official school document.
 *
 * 2_550_00 paise (₹2,550) → "Rupees Two Thousand Five Hundred Fifty Only"
 * 2_550_50 paise          → "Rupees Two Thousand Five Hundred Fifty and Fifty Paise Only"
 */
export function paiseInWords(paise: number): string {
  if (!Number.isFinite(paise)) return "Zero Rupees Only";
  const negative = paise < 0;
  const abs = Math.abs(Math.round(paise));
  const r = Math.floor(abs / 100);
  const p = abs % 100;
  const rupeeText = `Rupees ${intInWords(r)}`;
  const paiseText = p > 0 ? ` and ${intInWords(p)} Paise` : "";
  return `${negative ? "Minus " : ""}${rupeeText}${paiseText} Only`;
}

/** Same shape but takes whole-rupee input. */
export function rupeesInWords(amount: number): string {
  return paiseInWords(amount * 100);
}

// ---------- dates ----------

const MONTH_SHORT_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Default Indian display date: "10 May 2026". Compact "10 May" when
 * `compact: true`. Numeric DD/MM/YYYY when `numeric: true`.
 */
export function indianDate(input: Date | string | number, opts?: { compact?: boolean; numeric?: boolean }): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  if (opts?.numeric) {
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
  }
  const day = d.getDate();
  const month = MONTH_SHORT_EN[d.getMonth()];
  return opts?.compact ? `${day} ${month}` : `${day} ${month} ${d.getFullYear()}`;
}

/** "Today" / "Yesterday" / "Tomorrow" / formatted date for everywhere
 *  the UI wants to show a relative day to a non-technical user. */
export function indianRelativeDate(input: Date | string | number): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === -1) return "Yesterday";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays > 1 && diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < -1 && diffDays > -7) return `${Math.abs(diffDays)} days ago`;
  return indianDate(d);
}

// ---------- academic year + quarter / term ----------

/**
 * Indian academic year runs April → March. April 2026 onwards is "2026-27";
 * January / February / March 2026 is still "2025-26".
 */
export function academicYearOf(input: Date = new Date()): string {
  const month = input.getMonth(); // 0-11
  const year = input.getFullYear();
  const startYear = month >= 3 ? year : year - 1; // April = 3
  const endYY = String((startYear + 1) % 100).padStart(2, "0");
  return `${startYear}-${endYY}`;
}

export type AcademicQuarter = "Q1" | "Q2" | "Q3" | "Q4";

/**
 * Q1 = Apr-Jun, Q2 = Jul-Sep, Q3 = Oct-Dec, Q4 = Jan-Mar.
 * Used in fee structures and exam schedules across most boards.
 */
export function academicQuarter(input: Date = new Date()): { code: AcademicQuarter; label: string; range: string; year: string } {
  const month = input.getMonth();
  const year = input.getFullYear();
  const yr = academicYearOf(input);
  if (month >= 3 && month <= 5) return { code: "Q1", label: "Quarter 1", range: `Apr-Jun ${year}`, year: yr };
  if (month >= 6 && month <= 8) return { code: "Q2", label: "Quarter 2", range: `Jul-Sep ${year}`, year: yr };
  if (month >= 9 && month <= 11) return { code: "Q3", label: "Quarter 3", range: `Oct-Dec ${year}`, year: yr };
  return { code: "Q4", label: "Quarter 4", range: `Jan-Mar ${year}`, year: yr };
}

export type AcademicTerm = "TERM_1" | "TERM_2";

/** Most schools split the year into Term 1 (Apr-Sep) and Term 2 (Oct-Mar). */
export function academicTerm(input: Date = new Date()): { code: AcademicTerm; label: string; range: string; year: string } {
  const month = input.getMonth();
  const yr = academicYearOf(input);
  if (month >= 3 && month <= 8) return { code: "TERM_1", label: "Term 1", range: "Apr-Sep", year: yr };
  return { code: "TERM_2", label: "Term 2", range: "Oct-Mar", year: yr };
}

/** Range bounds in ISO strings — handy for filtering invoices, results,
 *  attendance, etc. by academic year. */
export function academicYearRange(input: Date = new Date()): { startISO: string; endISO: string; label: string } {
  const month = input.getMonth();
  const year = input.getFullYear();
  const startYear = month >= 3 ? year : year - 1;
  return {
    startISO: new Date(startYear, 3, 1).toISOString(),
    endISO: new Date(startYear + 1, 3, 0, 23, 59, 59).toISOString(),
    label: academicYearOf(input),
  };
}

// ---------- phone ----------

const VALID_INDIAN_MOBILE = /^[6-9]\d{9}$/;

/** Extract a 10-digit Indian mobile from any common input shape, or null. */
export function normaliseIndianPhone(raw: string | null | undefined): string | null {
  if (raw == null) return null;
  const digits = String(raw).replace(/\D/g, "");
  let ten = digits;
  if (digits.length === 12 && digits.startsWith("91")) ten = digits.slice(2);
  else if (digits.length === 13 && digits.startsWith("091")) ten = digits.slice(3);
  else if (digits.length === 11 && digits.startsWith("0")) ten = digits.slice(1);
  if (ten.length !== 10) return null;
  if (!VALID_INDIAN_MOBILE.test(ten)) return null;
  return ten;
}

/** True if the input is a real Indian mobile. */
export function isValidIndianPhone(raw: string | null | undefined): boolean {
  return normaliseIndianPhone(raw) !== null;
}

/** "9876543210" → "+91 98765 43210". Returns the input untouched on bad input. */
export function formatIndianPhone(raw: string | null | undefined): string {
  if (!raw) return "";
  const ten = normaliseIndianPhone(raw);
  if (!ten) return String(raw);
  return `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;
}

/** Build links for click-to-call and click-to-WhatsApp. */
export function phoneLinks(raw: string): { tel: string | null; whatsapp: string | null } {
  const ten = normaliseIndianPhone(raw);
  if (!ten) return { tel: null, whatsapp: null };
  return { tel: `tel:+91${ten}`, whatsapp: `https://wa.me/91${ten}` };
}

// ---------- pincode ----------

const PINCODE_RE = /^[1-9][0-9]{5}$/;

export function isValidIndianPincode(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = String(raw).trim();
  return PINCODE_RE.test(trimmed);
}
