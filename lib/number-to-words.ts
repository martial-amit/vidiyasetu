/**
 * Convert a number of rupees to Indian-style words.
 *   25000 → "Twenty Five Thousand"
 *   100000 → "One Lakh"
 *   1234567 → "Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven"
 *
 * Returns the words; callers can wrap with "Rupees ... Only".
 */
const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = [
  "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
];

function under100(n: number): string {
  if (n < 20) return ONES[n] ?? "";
  const t = Math.floor(n / 10);
  const o = n % 10;
  return TENS[t]! + (o ? " " + ONES[o] : "");
}

function under1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const parts: string[] = [];
  if (h) parts.push(ONES[h]! + " Hundred");
  if (r) parts.push(under100(r));
  return parts.join(" ");
}

export function rupeesToWords(rupees: number): string {
  if (!Number.isFinite(rupees) || rupees < 0) return "";
  const n = Math.floor(rupees);
  if (n === 0) return "Zero";

  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  const parts: string[] = [];
  if (crore) parts.push(under100(crore) + " Crore");
  if (lakh) parts.push(under100(lakh) + " Lakh");
  if (thousand) parts.push(under100(thousand) + " Thousand");
  if (rest) parts.push(under1000(rest));

  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function rupeesToWordsLine(rupees: number): string {
  const w = rupeesToWords(rupees);
  return `Rupees ${w} Only`;
}
