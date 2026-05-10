/**
 * Vidiya Setu billing store. Models plan tiers, school subscriptions, trial
 * + grace handling, GST invoices, and dunning state.
 *
 * Money is in paise. Per-student-per-month pricing means the monthly
 * line equals (active students × ratePerStudentPaise). Annual billing
 * applies the 20% discount and locks the price for 12 months.
 *
 * Lifecycle:
 *   trial (30d) -> active (paid) -> grace (7d post-expiry, read-only
 *   for non-essential routes) -> suspended.
 *
 * Each transition records an entry in `lifecycleHistory` so the
 * super-admin can audit how a school got to its current state.
 */
import { type PlanTier } from "./feature-flags";

export type BillingCycle = "MONTHLY" | "ANNUAL";

export interface PlanDefinition {
  tier: PlanTier;
  label: string;
  tagline: string;
  ratePerStudentPaisePerMonth: number;
  /** Free students included before per-seat pricing kicks in */
  baseStudentsIncluded: number;
  /** Hard cap on students; null = unlimited */
  studentsCap: number | null;
  storageGb: number;
  whatsappPerMonth: number;
  highlightFeatures: string[];
  /** 0..100 scale used in the marketing comparison table */
  popularityRank: number;
}

export const PLANS: Record<PlanTier, PlanDefinition> = {
  free: {
    tier: "free",
    label: "Starter",
    tagline: "Try Vidiya Setu with up to 100 students.",
    ratePerStudentPaisePerMonth: 0,
    baseStudentsIncluded: 100,
    studentsCap: 100,
    storageGb: 1,
    whatsappPerMonth: 500,
    highlightFeatures: [
      "Students, fees, attendance, homework, exams",
      "Branded receipt PDFs",
      "Basic notices",
      "Email support",
    ],
    popularityRank: 1,
  },
  pro: {
    tier: "pro",
    label: "Pro",
    tagline: "For growing schools serious about parent communication.",
    ratePerStudentPaisePerMonth: 1500, // ₹15 / student / month
    baseStudentsIncluded: 0,
    studentsCap: 1500,
    storageGb: 25,
    whatsappPerMonth: 30000,
    highlightFeatures: [
      "Everything in Starter",
      "Timetable, transport, ID cards",
      "Online admissions + Razorpay app fee",
      "Events, library, staff & payroll",
      "Principal Dashboard, auto-wishes",
      "WhatsApp business templates",
      "Priority email + chat support",
    ],
    popularityRank: 3,
  },
  enterprise: {
    tier: "enterprise",
    label: "Enterprise",
    tagline: "For school groups, premium experiences, and AI workflows.",
    ratePerStudentPaisePerMonth: 2500, // ₹25 / student / month
    baseStudentsIncluded: 0,
    studentsCap: null,
    storageGb: 250,
    whatsappPerMonth: 200000,
    highlightFeatures: [
      "Everything in Pro",
      "WhatsApp Bot for parents",
      "AI Teacher Assistant (Claude)",
      "Predictive insights + at-risk alerts",
      "Student Wellbeing module",
      "Custom integrations (Tally, biometric, DigiLocker)",
      "Dedicated success manager",
      "99.9% uptime SLA, phone support",
    ],
    popularityRank: 2,
  },
};

export type SubscriptionStatus =
  | "TRIAL"
  | "ACTIVE"
  | "PAST_DUE"
  | "GRACE"
  | "SUSPENDED"
  | "CANCELLED";

export interface SubscriptionDTO {
  schoolId: string;
  plan: PlanTier;
  cycle: BillingCycle;
  status: SubscriptionStatus;
  /** Day count before per-seat billing engages (only meaningful for free trials) */
  trialDaysRemaining: number;
  startedAt: string;
  /** Period currently being billed for */
  currentPeriodStart: string;
  currentPeriodEnd: string;
  /** Day the school can be moved to suspended after non-payment */
  graceUntil?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  /** Razorpay subscription id when one exists */
  razorpaySubscriptionId?: string;
  studentSeats: number;
  amountThisCyclePaise: number;
  autoRenew: boolean;
  lifecycleHistory: { at: string; from: SubscriptionStatus | null; to: SubscriptionStatus; note?: string }[];
}

export type InvoiceStatus = "DRAFT" | "ISSUED" | "PAID" | "OVERDUE" | "VOID" | "REFUNDED";

export interface InvoiceLine {
  description: string;
  quantity: number;
  unitPricePaise: number;
  amountPaise: number;
}

export interface InvoiceDTO {
  id: string;
  number: string; // e.g. SAA-2026-04-0042
  schoolId: string;
  schoolName: string;
  schoolGstin?: string;
  /** GST: 18% on SaaS, split into CGST 9% + SGST 9% intra-state, IGST 18% inter-state */
  intraState: boolean;
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  status: InvoiceStatus;
  cycle: BillingCycle;
  periodStart: string;
  periodEnd: string;
  lines: InvoiceLine[];
  subtotalPaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalPaise: number;
  razorpayPaymentId?: string;
}

export interface SchoolBillingProfileDTO {
  schoolId: string;
  schoolName: string;
  city: string;
  state: string;
  /** GSTIN if registered */
  gstin?: string;
  /** Whether school's state matches Vidiya Setu's HQ state (Punjab) — drives CGST/SGST vs IGST */
  intraState: boolean;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  studentCount: number;
  signedUpAt: string;
}

export interface DunningEntry {
  invoiceId: string;
  attemptNo: number;
  channel: "EMAIL" | "WHATSAPP" | "CALL";
  sentAt: string;
  outcome: "RETRY_QUEUED" | "PAID" | "NO_RESPONSE" | "DEFERRED";
}

// ---------- in-memory store ----------

const VIDIYA_SETU_STATE = "Punjab"; // for intra-state GST split

const subscriptions = new Map<string, SubscriptionDTO>();
const invoices: InvoiceDTO[] = [];
const profiles = new Map<string, SchoolBillingProfileDTO>();
const dunning: DunningEntry[] = [];

const now = () => new Date().toISOString();
const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

function applyAnnualDiscount(monthlyPaise: number): number {
  // 20% off when paid annually
  return Math.round(monthlyPaise * 12 * 0.8);
}

function periodEndAfter(startISO: string, cycle: BillingCycle): string {
  const d = new Date(startISO);
  if (cycle === "MONTHLY") d.setMonth(d.getMonth() + 1);
  else d.setFullYear(d.getFullYear() + 1);
  return d.toISOString();
}

// ---------- bootstrap (50 schools) ----------

const SCHOOL_NAMES = [
  ["DAV Public School", "Ludhiana", "Punjab", true],
  ["Sunrise Public School", "Pune", "Maharashtra", false],
  ["Bal Bharti Public School", "Delhi", "Delhi", false],
  ["Modern Senior Secondary", "Patiala", "Punjab", true],
  ["Springdales Academy", "Jaipur", "Rajasthan", false],
  ["Vidya Mandir International", "Mumbai", "Maharashtra", false],
  ["Chinmaya Vidyalaya", "Coimbatore", "Tamil Nadu", false],
  ["Delhi Public School", "Bhopal", "Madhya Pradesh", false],
  ["Kendriya Vidyalaya", "Lucknow", "Uttar Pradesh", false],
  ["Ryan International", "Surat", "Gujarat", false],
  ["Sat Paul Mittal", "Ludhiana", "Punjab", true],
  ["Apeejay School", "Amritsar", "Punjab", true],
  ["BCM Arya Model", "Ludhiana", "Punjab", true],
  ["Saupin's Smart", "Chandigarh", "Chandigarh", false],
  ["Carmel Convent", "Bhopal", "Madhya Pradesh", false],
  ["Sacred Heart School", "Kanpur", "Uttar Pradesh", false],
  ["The Heritage School", "Gurgaon", "Haryana", false],
  ["Gyan Bharati School", "Delhi", "Delhi", false],
  ["Lawrence School", "Sanawar", "Himachal Pradesh", false],
  ["Greenfield Public School", "Faridabad", "Haryana", false],
  ["St Xavier's Senior", "Jaipur", "Rajasthan", false],
  ["Cathedral Vidya School", "Lonavla", "Maharashtra", false],
  ["Doon Global School", "Dehradun", "Uttarakhand", false],
  ["Welham Boys School", "Dehradun", "Uttarakhand", false],
  ["Mayo College", "Ajmer", "Rajasthan", false],
  ["Bishop Cotton", "Bangalore", "Karnataka", false],
  ["Inventure Academy", "Bangalore", "Karnataka", false],
  ["NPS Indiranagar", "Bangalore", "Karnataka", false],
  ["Greenwood High", "Bangalore", "Karnataka", false],
  ["Vibgyor Rise", "Bangalore", "Karnataka", false],
  ["The Riverside School", "Ahmedabad", "Gujarat", false],
  ["DPS East", "Bangalore", "Karnataka", false],
  ["Akshara International", "Pune", "Maharashtra", false],
  ["The Shri Ram School", "Gurgaon", "Haryana", false],
  ["Heritage Xperiential", "Gurgaon", "Haryana", false],
  ["Pathways World School", "Gurgaon", "Haryana", false],
  ["Vasant Valley", "Delhi", "Delhi", false],
  ["Sanskriti School", "Delhi", "Delhi", false],
  ["Step by Step", "Noida", "Uttar Pradesh", false],
  ["Amity International", "Noida", "Uttar Pradesh", false],
  ["DLDAV Model", "Pitampura", "Delhi", false],
  ["Mira Model", "Janakpuri", "Delhi", false],
  ["Tagore International", "Vasant Vihar", "Delhi", false],
  ["Bal Bharati Public", "Pitampura", "Delhi", false],
  ["Springdales Pusa Road", "Delhi", "Delhi", false],
  ["The Shri Ram School Aravali", "Gurgaon", "Haryana", false],
  ["Pathways Noida", "Noida", "Uttar Pradesh", false],
  ["Gurgaon Public", "Gurgaon", "Haryana", false],
  ["JBM Global", "Noida", "Uttar Pradesh", false],
  ["Genesis Global", "Noida", "Uttar Pradesh", false],
] as const;

function deterministicHash(s: string, mod: number): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % mod);
}

function bootstrap() {
  if (subscriptions.size > 0) return;

  SCHOOL_NAMES.forEach(([name, city, state], i) => {
    const schoolId = `sch_${String(i + 1).padStart(3, "0")}`;
    const tierBucket = deterministicHash(schoolId, 100);
    const plan: PlanTier = tierBucket < 35 ? "free" : tierBucket < 75 ? "pro" : "enterprise";
    const cycle: BillingCycle = deterministicHash(`${schoolId}c`, 4) === 0 ? "ANNUAL" : "MONTHLY";

    // Realistic distribution: ~6 trials, ~6 grace, ~4 suspended, rest active
    let status: SubscriptionStatus;
    const statusBucket = deterministicHash(`${schoolId}s`, 100);
    if (statusBucket < 12) status = "TRIAL";
    else if (statusBucket < 22) status = "GRACE";
    else if (statusBucket < 30) status = "PAST_DUE";
    else if (statusBucket < 34) status = "SUSPENDED";
    else status = "ACTIVE";

    // School signup spread over ~18 months
    const signupDaysAgo = 30 + deterministicHash(`${schoolId}d`, 540);
    const signedUp = new Date(Date.now() - signupDaysAgo * 86400000);

    const studentCount = plan === "free" ? 40 + deterministicHash(`${schoolId}st`, 50) : plan === "pro" ? 200 + deterministicHash(`${schoolId}st`, 600) : 800 + deterministicHash(`${schoolId}st`, 2000);

    profiles.set(schoolId, {
      schoolId,
      schoolName: name,
      city,
      state,
      gstin: deterministicHash(`${schoolId}g`, 3) !== 0 ? `${10 + (i % 28)}AABCD${1000 + i}A1Z${i % 10}` : undefined,
      intraState: state === VIDIYA_SETU_STATE,
      contactName: ["Mr. Sharma", "Dr. Verma", "Mrs. Mehta", "Mr. Kapoor", "Dr. Singh"][i % 5]!,
      contactEmail: `admin@${name.toLowerCase().replace(/[^a-z]/g, "").slice(0, 18)}.example.in`,
      contactPhone: `98765${String(10000 + i * 137).slice(0, 5)}`,
      studentCount,
      signedUpAt: signedUp.toISOString(),
    });

    const trialEnd = new Date(signedUp.getTime() + 30 * 86400000);
    const periodStart = status === "TRIAL" ? signedUp : new Date(Math.max(trialEnd.getTime(), Date.now() - 25 * 86400000));
    const periodEnd = periodEndAfter(periodStart.toISOString(), cycle);
    const monthly = studentCount * PLANS[plan].ratePerStudentPaisePerMonth;
    const cycleAmount = cycle === "MONTHLY" ? monthly : applyAnnualDiscount(monthly);

    const sub: SubscriptionDTO = {
      schoolId,
      plan,
      cycle,
      status,
      trialDaysRemaining: status === "TRIAL" ? Math.max(0, Math.round((trialEnd.getTime() - Date.now()) / 86400000)) : 0,
      startedAt: signedUp.toISOString(),
      currentPeriodStart: periodStart.toISOString(),
      currentPeriodEnd: periodEnd,
      graceUntil: status === "GRACE" ? new Date(Date.now() + (4 + (i % 4)) * 86400000).toISOString() : undefined,
      studentSeats: studentCount,
      amountThisCyclePaise: cycleAmount,
      autoRenew: status !== "SUSPENDED",
      lifecycleHistory: [
        { at: signedUp.toISOString(), from: null, to: "TRIAL" },
        ...(status !== "TRIAL" ? [{ at: trialEnd.toISOString(), from: "TRIAL" as const, to: "ACTIVE" as const }] : []),
        ...(status === "PAST_DUE" || status === "GRACE" || status === "SUSPENDED"
          ? [{ at: new Date(Date.now() - 8 * 86400000).toISOString(), from: "ACTIVE" as const, to: "PAST_DUE" as const, note: "Auto-renewal payment failed" }]
          : []),
        ...(status === "GRACE" ? [{ at: new Date(Date.now() - 3 * 86400000).toISOString(), from: "PAST_DUE" as const, to: "GRACE" as const }] : []),
        ...(status === "SUSPENDED" ? [{ at: new Date(Date.now() - 2 * 86400000).toISOString(), from: "GRACE" as const, to: "SUSPENDED" as const }] : []),
      ],
    };
    subscriptions.set(schoolId, sub);

    // Seed 1-3 invoices per school
    const invoiceCount = status === "TRIAL" ? 0 : status === "ACTIVE" ? 3 : 2;
    for (let n = invoiceCount - 1; n >= 0; n--) {
      const issued = new Date(Date.now() - (n * 30 + 10) * 86400000);
      const invStatus: InvoiceStatus =
        n === 0 && (status === "PAST_DUE" || status === "GRACE")
          ? "OVERDUE"
          : "PAID";
      generateInvoice(schoolId, issued, cycleAmount, cycle, invStatus, periodStart.toISOString(), periodEnd);
    }

    if (status === "PAST_DUE" || status === "GRACE") {
      dunning.push({
        invoiceId: invoices[invoices.length - 1]!.id,
        attemptNo: 2,
        channel: "EMAIL",
        sentAt: new Date(Date.now() - 86400000).toISOString(),
        outcome: "NO_RESPONSE",
      });
    }
  });
}

function generateInvoice(
  schoolId: string,
  issued: Date,
  amountPaise: number,
  cycle: BillingCycle,
  status: InvoiceStatus,
  periodStart: string,
  periodEnd: string
): InvoiceDTO {
  const profile = profiles.get(schoolId)!;
  const sub = subscriptions.get(schoolId);
  const intra = profile.intraState;
  const subtotal = amountPaise;
  const cgst = intra ? Math.round(subtotal * 0.09) : 0;
  const sgst = intra ? Math.round(subtotal * 0.09) : 0;
  const igst = intra ? 0 : Math.round(subtotal * 0.18);
  const total = subtotal + cgst + sgst + igst;

  const due = new Date(issued.getTime() + 7 * 86400000);
  const number = `SAA-${issued.getFullYear()}-${String(issued.getMonth() + 1).padStart(2, "0")}-${String(invoices.length + 1).padStart(4, "0")}`;
  const inv: InvoiceDTO = {
    id: id("inv"),
    number,
    schoolId,
    schoolName: profile.schoolName,
    schoolGstin: profile.gstin,
    intraState: intra,
    issueDate: issued.toISOString(),
    dueDate: due.toISOString(),
    paidDate: status === "PAID" ? new Date(issued.getTime() + 2 * 86400000).toISOString() : undefined,
    status,
    cycle,
    periodStart,
    periodEnd,
    lines: [
      {
        description: `Vidiya Setu ${PLANS[sub?.plan ?? "pro"].label} — ${cycle.toLowerCase()} subscription`,
        quantity: profile.studentCount,
        unitPricePaise: PLANS[sub?.plan ?? "pro"].ratePerStudentPaisePerMonth,
        amountPaise: subtotal,
      },
    ],
    subtotalPaise: subtotal,
    cgstPaise: cgst,
    sgstPaise: sgst,
    igstPaise: igst,
    totalPaise: total,
    razorpayPaymentId: status === "PAID" ? `pay_demo_${id("rzp").replace("rzp_", "")}` : undefined,
  };
  invoices.unshift(inv);
  return inv;
}

// ---------- queries ----------

export function listSchoolBillingProfiles(): SchoolBillingProfileDTO[] {
  bootstrap();
  return [...profiles.values()].sort((a, b) => a.schoolName.localeCompare(b.schoolName));
}

export function getSchoolBillingProfile(schoolId: string): SchoolBillingProfileDTO | null {
  bootstrap();
  return profiles.get(schoolId) ?? null;
}

export function getSubscription(schoolId: string): SubscriptionDTO | null {
  bootstrap();
  return subscriptions.get(schoolId) ?? null;
}

export function listSubscriptions(filter?: { status?: SubscriptionStatus | "all"; plan?: PlanTier | "all" }): SubscriptionDTO[] {
  bootstrap();
  let rows = [...subscriptions.values()];
  if (filter?.status && filter.status !== "all") rows = rows.filter((s) => s.status === filter.status);
  if (filter?.plan && filter.plan !== "all") rows = rows.filter((s) => s.plan === filter.plan);
  return rows;
}

export function listInvoices(filter?: { schoolId?: string; status?: InvoiceStatus | "all" }): InvoiceDTO[] {
  bootstrap();
  let rows = invoices.slice();
  if (filter?.schoolId) rows = rows.filter((i) => i.schoolId === filter.schoolId);
  if (filter?.status && filter.status !== "all") rows = rows.filter((i) => i.status === filter.status);
  return rows.sort((a, b) => b.issueDate.localeCompare(a.issueDate));
}

export function getInvoice(invoiceId: string): InvoiceDTO | null {
  bootstrap();
  return invoices.find((i) => i.id === invoiceId) ?? null;
}

// ---------- aggregates for the super-admin ----------

export interface BillingMetrics {
  totalSchools: number;
  trialing: number;
  active: number;
  pastDue: number;
  grace: number;
  suspended: number;
  /** Monthly recurring revenue, in paise */
  mrrPaise: number;
  /** Annual run-rate */
  arrPaise: number;
  /** Outstanding (issued - paid - void) */
  outstandingPaise: number;
  /** Total students under management */
  studentsUnderManagement: number;
  /** Average revenue per paying school per month */
  arpuPaise: number;
}

export function computeBillingMetrics(): BillingMetrics {
  bootstrap();
  const subs = [...subscriptions.values()];
  const trialing = subs.filter((s) => s.status === "TRIAL").length;
  const active = subs.filter((s) => s.status === "ACTIVE").length;
  const pastDue = subs.filter((s) => s.status === "PAST_DUE").length;
  const grace = subs.filter((s) => s.status === "GRACE").length;
  const suspended = subs.filter((s) => s.status === "SUSPENDED").length;

  // MRR: sum of monthly equivalent for all paying schools
  let mrrPaise = 0;
  for (const s of subs) {
    if (s.status !== "ACTIVE" && s.status !== "PAST_DUE" && s.status !== "GRACE") continue;
    const monthlyEq = s.cycle === "MONTHLY" ? s.amountThisCyclePaise : Math.round(s.amountThisCyclePaise / 12);
    mrrPaise += monthlyEq;
  }

  const outstanding = invoices
    .filter((i) => i.status === "ISSUED" || i.status === "OVERDUE")
    .reduce((acc, i) => acc + i.totalPaise, 0);

  const studentsUnderManagement = [...profiles.values()].reduce((s, p) => s + p.studentCount, 0);
  const paying = active + pastDue + grace;
  const arpu = paying ? Math.round(mrrPaise / paying) : 0;

  return {
    totalSchools: subs.length,
    trialing,
    active,
    pastDue,
    grace,
    suspended,
    mrrPaise,
    arrPaise: mrrPaise * 12,
    outstandingPaise: outstanding,
    studentsUnderManagement,
    arpuPaise: arpu,
  };
}

export interface RevenueTrendPoint {
  monthIso: string; // YYYY-MM
  collectedPaise: number;
  invoicesIssued: number;
}

export function revenueTrend(months = 12): RevenueTrendPoint[] {
  bootstrap();
  const out: RevenueTrendPoint[] = [];
  const now = new Date();
  for (let m = months - 1; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const monthInvoices = invoices.filter((i) => {
      const dt = new Date(i.paidDate ?? i.issueDate);
      return dt >= d && dt < next;
    });
    out.push({
      monthIso: key,
      collectedPaise: monthInvoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.totalPaise, 0),
      invoicesIssued: monthInvoices.length,
    });
  }
  return out;
}

// ---------- mutations ----------

export function transitionSubscription(schoolId: string, to: SubscriptionStatus, note?: string): SubscriptionDTO | null {
  bootstrap();
  const sub = subscriptions.get(schoolId);
  if (!sub) return null;
  sub.lifecycleHistory.push({ at: now(), from: sub.status, to, note });
  sub.status = to;
  if (to === "GRACE") {
    sub.graceUntil = new Date(Date.now() + 7 * 86400000).toISOString();
  }
  if (to === "CANCELLED") {
    sub.cancelledAt = now();
    sub.cancellationReason = note;
    sub.autoRenew = false;
  }
  return sub;
}

export function extendTrial(schoolId: string, days: number): SubscriptionDTO | null {
  bootstrap();
  const sub = subscriptions.get(schoolId);
  if (!sub || sub.status !== "TRIAL") return null;
  sub.trialDaysRemaining += days;
  sub.lifecycleHistory.push({ at: now(), from: "TRIAL", to: "TRIAL", note: `Trial extended by ${days} days` });
  return sub;
}

export function changePlan(schoolId: string, newPlan: PlanTier, note?: string): SubscriptionDTO | null {
  bootstrap();
  const sub = subscriptions.get(schoolId);
  const profile = profiles.get(schoolId);
  if (!sub || !profile) return null;
  const monthly = profile.studentCount * PLANS[newPlan].ratePerStudentPaisePerMonth;
  sub.plan = newPlan;
  sub.amountThisCyclePaise = sub.cycle === "MONTHLY" ? monthly : applyAnnualDiscount(monthly);
  sub.lifecycleHistory.push({ at: now(), from: sub.status, to: sub.status, note: note ?? `Plan changed to ${newPlan}` });
  return sub;
}

export function recordDunning(entry: Omit<DunningEntry, "sentAt">): DunningEntry {
  const row: DunningEntry = { ...entry, sentAt: now() };
  dunning.push(row);
  return row;
}

export function listDunning(): DunningEntry[] {
  return dunning.slice().sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}
