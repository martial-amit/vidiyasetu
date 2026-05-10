/**
 * In-memory fees store. Mirrors what the Prisma layer will look like:
 *   FeeStructure → FeePayment (PENDING/PARTIAL/PAID/OVERDUE) → Receipt
 *
 * All amounts are paise (integers) — no floats.
 */
import { listClasses, listStudents } from "./mock-store";

export type FeeFrequency = "MONTHLY" | "QUARTERLY" | "ANNUAL" | "ONE_TIME";

export type PaymentMethod = "CASH" | "UPI" | "CARD" | "RAZORPAY" | "CHEQUE" | "NETBANKING";

export type PaymentStatus = "PENDING" | "PAID" | "PARTIAL" | "OVERDUE" | "FAILED";

export interface FeeStructureDTO {
  id: string;
  name: string;
  amount: number; // paise
  frequency: FeeFrequency;
  classIds: string[];
  classes: { id: string; name: string }[];
  dueDate?: string | null;
  /** For monthly recurring: 1..28 (UI restricted) */
  dueDayOfMonth?: number | null;
  lateFee?: { amount: number; graceDays: number } | null;
  description?: string | null;
  /** Number of FeePayment rows already generated from this structure */
  appliedToCount: number;
  createdAt: string;
}

export interface FeePaymentDTO {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string | null;
  classId: string | null;
  className: string | null;
  feeStructureId: string;
  feeName: string;
  amount: number; // total due
  paidAmount: number; // sum collected so far
  status: PaymentStatus;
  dueDate: string;
  paidAt: string | null;
  method: PaymentMethod | null;
  txnId: string | null;
  reference: string | null;
  notes: string | null;
  receiptId: string | null;
  createdAt: string;
}

export interface ReceiptDTO {
  id: string;
  receiptNo: string;
  paymentIds: string[];
  studentId: string;
  studentName: string;
  className: string | null;
  amount: number; // paise
  method: PaymentMethod;
  reference: string | null;
  notes: string | null;
  collectedAt: string;
  collectedBy: string;
  schoolName: string;
  schoolAddress: string;
  parentName: string | null;
  items: { name: string; period: string; amount: number }[];
}

// Deterministic IDs so server (server actions) and client (React Query cache)
// produce identical payment/receipt IDs after module bootstrap. Math.random()
// here would diverge between the two bundles and break server actions that
// look payments up by ID.
let _idCounter = 0;
const id = (p: string) => `${p}_${(++_idCounter).toString(36).padStart(6, "0")}`;

const inrToPaise = (rupees: number) => Math.round(rupees * 100);

// ----- Seed data ---------------------------------------------------------

const STRUCTURES: FeeStructureDTO[] = [
  {
    id: "fs_tuition",
    name: "Tuition Fee · Q3 2025-26",
    amount: inrToPaise(4500),
    frequency: "QUARTERLY",
    classIds: [],
    classes: [],
    dueDate: addDaysISO(7),
    lateFee: { amount: inrToPaise(50), graceDays: 5 },
    description: "Quarterly tuition for all classes",
    appliedToCount: 0,
    createdAt: addDaysISO(-25),
  },
  {
    id: "fs_transport",
    name: "Transport · Q3 2025-26",
    amount: inrToPaise(1200),
    frequency: "QUARTERLY",
    classIds: [],
    classes: [],
    dueDate: addDaysISO(14),
    lateFee: null,
    description: null,
    appliedToCount: 0,
    createdAt: addDaysISO(-25),
  },
  {
    id: "fs_annual",
    name: "Annual Charges 2025-26",
    amount: inrToPaise(15000),
    frequency: "ANNUAL",
    classIds: [],
    classes: [],
    dueDate: addDaysISO(45),
    lateFee: { amount: inrToPaise(200), graceDays: 10 },
    description: "Books, stationery, examination, lab fee",
    appliedToCount: 0,
    createdAt: addDaysISO(-60),
  },
];

const PAYMENTS: FeePaymentDTO[] = [];
const RECEIPTS: ReceiptDTO[] = [];

function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

// Bootstrap: tag structures with all current classes, then seed PAYMENTS for every student.
(function bootstrap() {
  const classes = listClasses();
  for (const fs of STRUCTURES) {
    fs.classIds = classes.map((c) => c.id);
    fs.classes = classes.map((c) => ({ id: c.id, name: c.name }));
  }
  const students = listStudents({ pageSize: 5000 }).rows;
  let receiptCounter = 25001;
  let rng = 42;
  const next = () => ((rng = (rng * 9301 + 49297) % 233280) / 233280);

  for (const s of students) {
    if (!s.classId) continue;
    for (const fs of STRUCTURES) {
      if (!fs.classIds.includes(s.classId)) continue;
      const r = next();
      // 60% paid, 25% pending, 8% partial, 7% overdue
      let status: PaymentStatus = "PENDING";
      let paidAmount = 0;
      let paidAt: string | null = null;
      let method: PaymentMethod | null = null;
      let txnId: string | null = null;
      const receiptId: string | null = null;
      const reference: string | null = null;

      if (r < 0.6) {
        status = "PAID";
        paidAmount = fs.amount;
        paidAt = addDaysISO(-Math.floor(next() * 25));
        method = (["CASH", "UPI", "RAZORPAY", "CARD"] as PaymentMethod[])[Math.floor(next() * 4)]!;
        txnId = "pay_" + Math.floor(next() * 1e10).toString(36);
      } else if (r < 0.85) {
        status = "PENDING";
      } else if (r < 0.93) {
        status = "PARTIAL";
        paidAmount = Math.round(fs.amount * 0.5);
        method = "CASH";
      } else {
        status = "OVERDUE";
      }

      const pmt: FeePaymentDTO = {
        id: id("pay"),
        studentId: s.id,
        studentName: s.fullName,
        studentAvatar: s.avatarUrl,
        classId: s.classId,
        className: s.className,
        feeStructureId: fs.id,
        feeName: fs.name,
        amount: fs.amount,
        paidAmount,
        status,
        dueDate: fs.dueDate ?? addDaysISO(14),
        paidAt,
        method,
        txnId,
        reference,
        notes: null,
        receiptId,
        createdAt: addDaysISO(-Math.floor(next() * 30)),
      };
      PAYMENTS.push(pmt);
      fs.appliedToCount++;

      if (status === "PAID") {
        const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
        const rcpt: ReceiptDTO = {
          id: id("rcpt"),
          receiptNo: `RC${receiptCounter++}`,
          paymentIds: [pmt.id],
          studentId: s.id,
          studentName: s.fullName,
          className: s.className,
          amount: pmt.paidAmount,
          method: method!,
          reference: txnId,
          notes: null,
          collectedAt: paidAt!,
          collectedBy: "Harpreet Singh",
          schoolName: "DAV Public School, Ludhiana",
          schoolAddress: "Pakhowal Road, Ludhiana, Punjab 141008",
          parentName: primary?.name ?? null,
          items: [{ name: fs.name, period: "Q3 2025-26", amount: pmt.paidAmount }],
        };
        RECEIPTS.push(rcpt);
        pmt.receiptId = rcpt.id;
      }
    }
  }
})();

// ----- Selectors --------------------------------------------------------

export function listStructures(): FeeStructureDTO[] {
  return STRUCTURES.slice();
}

export function getStructure(idArg: string): FeeStructureDTO | null {
  return STRUCTURES.find((s) => s.id === idArg) ?? null;
}

export interface ListPaymentsOpts {
  classId?: string | "all";
  status?: PaymentStatus | "all";
  query?: string;
  studentId?: string;
  page?: number;
  pageSize?: number;
  fromDate?: string; // ISO
  toDate?: string;
}

export function listPayments(opts: ListPaymentsOpts = {}) {
  let rows = PAYMENTS.slice();

  // Roll up to one row per (student) for the "fee status" view: if any pending, show pending
  // For the main collection screen we group by studentId.

  // Compute up-to-date status (overdue if past dueDate and not paid)
  const today = new Date();
  rows = rows.map((p) => {
    if (p.status === "PAID") return p;
    const due = new Date(p.dueDate);
    if (due < today && p.status !== "PARTIAL") return { ...p, status: "OVERDUE" as PaymentStatus };
    return p;
  });

  if (opts.classId && opts.classId !== "all") rows = rows.filter((p) => p.classId === opts.classId);
  if (opts.status && opts.status !== "all") rows = rows.filter((p) => p.status === opts.status);
  if (opts.studentId) rows = rows.filter((p) => p.studentId === opts.studentId);
  if (opts.fromDate) rows = rows.filter((p) => (p.paidAt ?? p.createdAt) >= opts.fromDate!);
  if (opts.toDate) rows = rows.filter((p) => (p.paidAt ?? p.createdAt) <= opts.toDate!);

  if (opts.query) {
    const q = opts.query.toLowerCase();
    rows = rows.filter(
      (p) =>
        p.studentName.toLowerCase().includes(q) ||
        (p.className ?? "").toLowerCase().includes(q) ||
        p.feeName.toLowerCase().includes(q) ||
        (p.txnId ?? "").toLowerCase().includes(q)
    );
  }

  rows.sort((a, b) => {
    // Pending/overdue first, then by due date
    const order = (s: PaymentStatus) =>
      s === "OVERDUE" ? 0 : s === "PENDING" ? 1 : s === "PARTIAL" ? 2 : 3;
    if (order(a.status) !== order(b.status)) return order(a.status) - order(b.status);
    return a.dueDate.localeCompare(b.dueDate);
  });

  const total = rows.length;
  if (opts.pageSize) {
    const page = opts.page ?? 1;
    rows = rows.slice((page - 1) * opts.pageSize, page * opts.pageSize);
  }
  return { rows, total };
}

export function listPaymentsForStudent(studentId: string): FeePaymentDTO[] {
  const today = new Date();
  return PAYMENTS.filter((p) => p.studentId === studentId).map((p) => {
    if (p.status === "PAID" || p.status === "PARTIAL") return p;
    if (new Date(p.dueDate) < today) return { ...p, status: "OVERDUE" as PaymentStatus };
    return p;
  });
}

export function getPayment(idArg: string): FeePaymentDTO | null {
  return PAYMENTS.find((p) => p.id === idArg) ?? null;
}

export function getReceipt(idArg: string): ReceiptDTO | null {
  return RECEIPTS.find((r) => r.id === idArg) ?? null;
}

export function listReceipts(): ReceiptDTO[] {
  return RECEIPTS.slice();
}

// ----- Refunds ----------------------------------------------------------

export interface RefundDTO {
  id: string;
  receiptId: string;
  receiptNo: string;
  studentId: string;
  studentName: string;
  className: string | null;
  amount: number; // paise
  reason: string;
  method: PaymentMethod;
  reference: string | null;
  refundedAt: string;
  refundedBy: string;
  /** If true, the underlying payment was reverted to PENDING — money is owed again. */
  revertPayment: boolean;
}

const REFUNDS: RefundDTO[] = [];

export class RefundError extends Error {
  constructor(public code: "RECEIPT_NOT_FOUND" | "AMOUNT_INVALID" | "ALREADY_REFUNDED", message: string) {
    super(message);
    this.name = "RefundError";
  }
}

export function processRefund(input: {
  receiptId: string;
  amount: number; // paise
  reason: string;
  method: PaymentMethod;
  reference?: string | null;
  refundedBy: string;
  revertPayment?: boolean;
}): RefundDTO {
  const receipt = RECEIPTS.find((r) => r.id === input.receiptId);
  if (!receipt) throw new RefundError("RECEIPT_NOT_FOUND", "Receipt not found");

  // Sum prior refunds against this receipt
  const refundedSoFar = REFUNDS.filter((r) => r.receiptId === receipt.id).reduce((s, r) => s + r.amount, 0);
  const remaining = receipt.amount - refundedSoFar;
  if (input.amount <= 0 || input.amount > remaining) {
    throw new RefundError(
      "AMOUNT_INVALID",
      `Refund amount must be between ₹1 and ₹${remaining / 100} (already refunded ₹${refundedSoFar / 100})`
    );
  }

  const refund: RefundDTO = {
    id: id("refund"),
    receiptId: receipt.id,
    receiptNo: receipt.receiptNo,
    studentId: receipt.studentId,
    studentName: receipt.studentName,
    className: receipt.className,
    amount: input.amount,
    reason: input.reason,
    method: input.method,
    reference: input.reference ?? null,
    refundedAt: new Date().toISOString(),
    refundedBy: input.refundedBy,
    revertPayment: !!input.revertPayment,
  };
  REFUNDS.push(refund);

  // Optionally revert the underlying payment(s) so the dues come back.
  if (input.revertPayment) {
    let toRevert = input.amount;
    for (const pmtId of receipt.paymentIds) {
      if (toRevert <= 0) break;
      const pmt = PAYMENTS.find((p) => p.id === pmtId);
      if (!pmt) continue;
      const refundForThis = Math.min(pmt.paidAmount, toRevert);
      pmt.paidAmount -= refundForThis;
      toRevert -= refundForThis;
      if (pmt.paidAmount <= 0) {
        pmt.status = "PENDING";
        pmt.paidAt = null;
        pmt.method = null;
        pmt.txnId = null;
        pmt.receiptId = null;
      } else {
        pmt.status = "PARTIAL";
      }
    }
  }
  return refund;
}

export function listRefunds(opts?: { studentId?: string }): RefundDTO[] {
  let rows = REFUNDS.slice();
  if (opts?.studentId) rows = rows.filter((r) => r.studentId === opts.studentId);
  return rows.sort((a, b) => b.refundedAt.localeCompare(a.refundedAt));
}

export function refundedAmountForReceipt(receiptId: string): number {
  return REFUNDS.filter((r) => r.receiptId === receiptId).reduce((s, r) => s + r.amount, 0);
}

// ----- Aggregations -----------------------------------------------------

export function todaysCollection(dateISO: string): {
  total: number;
  count: number;
  byMethod: Record<PaymentMethod, number>;
} {
  const day = dateISO.slice(0, 10);
  let total = 0;
  let count = 0;
  const byMethod: Record<PaymentMethod, number> = {
    CASH: 0, UPI: 0, CARD: 0, RAZORPAY: 0, CHEQUE: 0, NETBANKING: 0,
  };
  for (const p of PAYMENTS) {
    if (p.status !== "PAID") continue;
    if ((p.paidAt ?? "").slice(0, 10) !== day) continue;
    total += p.paidAmount;
    count++;
    if (p.method) byMethod[p.method] += p.paidAmount;
  }
  return { total, count, byMethod };
}

export function thisMonthCollection(): { total: number; count: number } {
  const now = new Date();
  const ymPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  let total = 0;
  let count = 0;
  for (const p of PAYMENTS) {
    if (p.status !== "PAID") continue;
    if (!(p.paidAt ?? "").startsWith(ymPrefix)) continue;
    total += p.paidAmount;
    count++;
  }
  return { total, count };
}

export function pendingTotals(): { total: number; defaulters: number } {
  const today = new Date();
  let total = 0;
  const defaulterStudents = new Set<string>();
  for (const p of PAYMENTS) {
    if (p.status === "PAID") continue;
    const remaining = p.amount - p.paidAmount;
    total += remaining;
    if (new Date(p.dueDate) < today) defaulterStudents.add(p.studentId);
  }
  return { total, defaulters: defaulterStudents.size };
}

export function studentsWithBalance(): {
  studentId: string;
  studentName: string;
  studentAvatar: string | null;
  className: string | null;
  totalDue: number;
  paidAmount: number;
  pendingAmount: number;
  worstStatus: PaymentStatus;
  lastPaidAt: string | null;
  hasOverdue: boolean;
}[] {
  const today = new Date();
  const map = new Map<
    string,
    {
      studentId: string;
      studentName: string;
      studentAvatar: string | null;
      className: string | null;
      totalDue: number;
      paidAmount: number;
      pendingAmount: number;
      worstStatus: PaymentStatus;
      lastPaidAt: string | null;
      hasOverdue: boolean;
    }
  >();
  for (const p of PAYMENTS) {
    if (!map.has(p.studentId)) {
      map.set(p.studentId, {
        studentId: p.studentId,
        studentName: p.studentName,
        studentAvatar: p.studentAvatar,
        className: p.className,
        totalDue: 0,
        paidAmount: 0,
        pendingAmount: 0,
        worstStatus: "PAID",
        lastPaidAt: null,
        hasOverdue: false,
      });
    }
    const agg = map.get(p.studentId)!;
    agg.totalDue += p.amount;
    agg.paidAmount += p.paidAmount;
    agg.pendingAmount += p.amount - p.paidAmount;
    const isOverdue = p.status !== "PAID" && new Date(p.dueDate) < today;
    if (isOverdue) {
      agg.worstStatus = "OVERDUE";
      agg.hasOverdue = true;
    } else if (p.status === "PARTIAL" && agg.worstStatus !== "OVERDUE") agg.worstStatus = "PARTIAL";
    else if (p.status === "PENDING" && (agg.worstStatus === "PAID" || agg.worstStatus === "PARTIAL")) {
      agg.worstStatus = "PENDING";
    }
    if (p.status === "PAID" && p.paidAt && (!agg.lastPaidAt || p.paidAt > agg.lastPaidAt)) {
      agg.lastPaidAt = p.paidAt;
    }
  }
  return Array.from(map.values());
}

export function monthlyRevenueTrend(months = 12): { month: string; amount: number; count: number }[] {
  const now = new Date();
  const out: { month: string; amount: number; count: number }[] = [];
  for (let m = months - 1; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    let amt = 0;
    let cnt = 0;
    for (const p of PAYMENTS) {
      if (p.status !== "PAID") continue;
      if (!(p.paidAt ?? "").startsWith(ym)) continue;
      amt += p.paidAmount;
      cnt++;
    }
    out.push({
      month: d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      amount: amt,
      count: cnt,
    });
  }
  // Make trend look natural by injecting deterministic synthetic data for past months
  // (since seed data only has paidAt within the last ~25 days)
  let inject = 320000;
  for (let i = 0; i < out.length - 1; i++) {
    inject += Math.round(Math.sin(i) * 15000) + 12000;
    out[i]!.amount = inject * 100;
    out[i]!.count = 80 + Math.floor(Math.sin(i * 0.7) * 12) + 25;
  }
  return out;
}

export function classWiseCollection(): { classId: string; className: string; total: number; collected: number; pct: number }[] {
  const map = new Map<string, { classId: string; className: string; total: number; collected: number; pct: number }>();
  for (const p of PAYMENTS) {
    if (!p.classId) continue;
    if (!map.has(p.classId)) map.set(p.classId, { classId: p.classId, className: p.className ?? p.classId, total: 0, collected: 0, pct: 0 });
    const agg = map.get(p.classId)!;
    agg.total += p.amount;
    agg.collected += p.paidAmount;
  }
  for (const v of map.values()) v.pct = v.total ? Math.round((v.collected / v.total) * 100) : 0;
  return Array.from(map.values()).sort((a, b) => b.pct - a.pct);
}

export function agingReport(): { bucket: string; count: number; amount: number }[] {
  const today = new Date();
  const buckets = [
    { bucket: "0-30 days", min: 0, max: 30 },
    { bucket: "31-60 days", min: 31, max: 60 },
    { bucket: "61-90 days", min: 61, max: 90 },
    { bucket: "90+ days", min: 91, max: Number.POSITIVE_INFINITY },
  ];
  return buckets.map((b) => {
    let count = 0;
    let amount = 0;
    for (const p of PAYMENTS) {
      if (p.status === "PAID") continue;
      const due = new Date(p.dueDate);
      const days = Math.floor((today.getTime() - due.getTime()) / 86400000);
      if (days < b.min || days > b.max) continue;
      count++;
      amount += p.amount - p.paidAmount;
    }
    return { bucket: b.bucket, count, amount };
  });
}

// ----- Mutations --------------------------------------------------------

export interface CreateStructureInput {
  name: string;
  amount: number; // paise
  frequency: FeeFrequency;
  classIds: string[];
  dueDate?: string | null;
  dueDayOfMonth?: number | null;
  lateFee?: { amount: number; graceDays: number } | null;
  description?: string | null;
}

export function createStructure(input: CreateStructureInput): FeeStructureDTO {
  const classes = listClasses().filter((c) => input.classIds.includes(c.id));
  const fs: FeeStructureDTO = {
    id: id("fs"),
    name: input.name,
    amount: input.amount,
    frequency: input.frequency,
    classIds: input.classIds,
    classes: classes.map((c) => ({ id: c.id, name: c.name })),
    dueDate: input.dueDate ?? null,
    dueDayOfMonth: input.dueDayOfMonth ?? null,
    lateFee: input.lateFee ?? null,
    description: input.description ?? null,
    appliedToCount: 0,
    createdAt: new Date().toISOString(),
  };
  STRUCTURES.unshift(fs);
  return fs;
}

export function deleteStructure(idArg: string): boolean {
  const i = STRUCTURES.findIndex((s) => s.id === idArg);
  if (i === -1) return false;
  STRUCTURES.splice(i, 1);
  // Don't cascade-delete payments — they're historical records.
  return true;
}

export function applyStructureToStudents(structureId: string): { created: number } {
  const fs = getStructure(structureId);
  if (!fs) return { created: 0 };
  const students = listStudents({ pageSize: 5000 }).rows;
  let created = 0;
  for (const s of students) {
    if (!s.classId || !fs.classIds.includes(s.classId)) continue;
    const exists = PAYMENTS.find((p) => p.studentId === s.id && p.feeStructureId === fs.id);
    if (exists) continue;
    PAYMENTS.push({
      id: id("pay"),
      studentId: s.id,
      studentName: s.fullName,
      studentAvatar: s.avatarUrl,
      classId: s.classId,
      className: s.className,
      feeStructureId: fs.id,
      feeName: fs.name,
      amount: fs.amount,
      paidAmount: 0,
      status: "PENDING",
      dueDate: fs.dueDate ?? addDaysISO(14),
      paidAt: null,
      method: null,
      txnId: null,
      reference: null,
      notes: null,
      receiptId: null,
      createdAt: new Date().toISOString(),
    });
    created++;
  }
  fs.appliedToCount += created;
  return { created };
}

export interface CollectInput {
  paymentIds: string[];
  method: PaymentMethod;
  amount: number; // paise
  reference?: string | null;
  notes?: string | null;
  collectedBy: string;
  /** Idempotency token. When two collect calls arrive with the same key
   *  (e.g. duplicate Razorpay webhook), the second returns the receipt
   *  from the first instead of creating a new one. */
  idempotencyKey?: string;
}

/** Typed errors so callers can show a friendly UI message. */
export class FeeCollectionError extends Error {
  constructor(
    public code:
      | "NO_PAYMENTS"
      | "INVALID_AMOUNT"
      | "OVERPAYMENT"
      | "ALREADY_PAID",
    message: string,
    public detail?: { dueTotal?: number; receivedAmount?: number }
  ) {
    super(message);
    this.name = "FeeCollectionError";
  }
}

let RECEIPT_COUNTER = 25500;
const IDEMPOTENCY_INDEX = new Map<string, string>(); // key → receiptId

function makeReceiptNumber(): string {
  const y = new Date().getFullYear();
  return `RC-${y}-${String(++RECEIPT_COUNTER).padStart(6, "0")}`;
}

export function collectPayment(input: CollectInput): { receipt: ReceiptDTO; payments: FeePaymentDTO[] } | null {
  // Idempotent replay: same key → return the original receipt.
  if (input.idempotencyKey) {
    const priorId = IDEMPOTENCY_INDEX.get(input.idempotencyKey);
    if (priorId) {
      const r = RECEIPTS.find((x) => x.id === priorId);
      if (r) {
        return { receipt: r, payments: PAYMENTS.filter((p) => r.paymentIds.includes(p.id)) };
      }
    }
  }

  const payments = PAYMENTS.filter((p) => input.paymentIds.includes(p.id));
  if (payments.length === 0) {
    throw new FeeCollectionError("NO_PAYMENTS", "Selected fee payments not found.");
  }

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new FeeCollectionError(
      "INVALID_AMOUNT",
      `Amount must be greater than zero. Received ${input.amount}.`,
      { receivedAmount: input.amount }
    );
  }

  const dueTotal = payments.reduce((s, p) => s + Math.max(0, p.amount - p.paidAmount), 0);
  if (dueTotal === 0) {
    throw new FeeCollectionError(
      "ALREADY_PAID",
      "All selected fees are already paid in full.",
      { dueTotal: 0, receivedAmount: input.amount }
    );
  }
  if (input.amount > dueTotal) {
    throw new FeeCollectionError(
      "OVERPAYMENT",
      `Payment of ${input.amount / 100} exceeds total due of ${dueTotal / 100}. Please collect only the outstanding amount.`,
      { dueTotal, receivedAmount: input.amount }
    );
  }

  let remaining = input.amount;
  // Track exactly how much got applied to each payment in this transaction —
  // the receipt items below need this to reflect the actual collection, not
  // the cumulative paid-to-date.
  const appliedById = new Map<string, number>();
  for (const p of payments) {
    const due = p.amount - p.paidAmount;
    const apply = Math.min(due, remaining);
    appliedById.set(p.id, apply);
    p.paidAmount += apply;
    remaining -= apply;
    if (p.paidAmount >= p.amount) {
      p.status = "PAID";
      p.paidAt = new Date().toISOString();
      p.method = input.method;
      p.txnId = "pay_" + Math.random().toString(36).slice(2, 12);
      p.reference = input.reference ?? null;
      p.notes = input.notes ?? null;
    } else if (p.paidAmount > 0) {
      p.status = "PARTIAL";
      p.method = input.method;
      p.notes = input.notes ?? null;
    }
    if (remaining <= 0) break;
  }
  const collected = input.amount - remaining;

  const stu = listStudents({ pageSize: 5000 }).rows.find((s) => s.id === payments[0]!.studentId);
  const primary = stu?.parents.find((p) => p.isPrimary) ?? stu?.parents[0];

  const receipt: ReceiptDTO = {
    id: id("rcpt"),
    receiptNo: makeReceiptNumber(),
    paymentIds: payments.map((p) => p.id),
    studentId: payments[0]!.studentId,
    studentName: payments[0]!.studentName,
    className: payments[0]!.className,
    amount: collected,
    method: input.method,
    reference: input.reference ?? null,
    notes: input.notes ?? null,
    collectedAt: new Date().toISOString(),
    collectedBy: input.collectedBy,
    schoolName: "DAV Public School, Ludhiana",
    schoolAddress: "Pakhowal Road, Ludhiana, Punjab 141008",
    parentName: primary?.name ?? null,
    items: payments.map((p) => ({ name: p.feeName, period: shortPeriod(p.feeName), amount: appliedById.get(p.id) ?? 0 })),
  };
  RECEIPTS.push(receipt);
  for (const p of payments.filter((p) => p.status === "PAID")) p.receiptId = receipt.id;

  if (input.idempotencyKey) {
    IDEMPOTENCY_INDEX.set(input.idempotencyKey, receipt.id);
  }

  return { receipt, payments };
}

function shortPeriod(name: string) {
  const m = /Q\d 20\d{2}-\d{2}/.exec(name) || /20\d{2}-\d{2}/.exec(name);
  return m ? m[0] : "Current";
}

export function markRazorpayPaid(orderRef: string, opts: { paymentIds: string[]; razorpayPaymentId: string; reference?: string | null; collectedBy?: string }) {
  const dueTotal = PAYMENTS
    .filter((p) => opts.paymentIds.includes(p.id))
    .reduce((s, p) => s + Math.max(0, p.amount - p.paidAmount), 0);

  // Idempotency: if Razorpay sends the same webhook twice (or our retry
  // does), the dueTotal will be 0 the second time. Look up an existing
  // receipt for this razorpayPaymentId before throwing ALREADY_PAID.
  if (dueTotal === 0) {
    const existing = RECEIPTS.find(
      (r) => r.reference === opts.razorpayPaymentId && r.method === "RAZORPAY"
    );
    if (existing) {
      return { receipt: existing, payments: PAYMENTS.filter((p) => existing.paymentIds.includes(p.id)) };
    }
    return null;
  }

  const result = collectPayment({
    paymentIds: opts.paymentIds,
    method: "RAZORPAY",
    amount: dueTotal,
    reference: opts.reference ?? opts.razorpayPaymentId,
    collectedBy: opts.collectedBy ?? "Razorpay (online)",
    // The razorpayPaymentId is unique per successful payment — perfect
    // idempotency key for collectPayment's replay short-circuit.
    idempotencyKey: `rzp:${opts.razorpayPaymentId}`,
  });
  // tag rzp orderRef on first payment
  const first = PAYMENTS.find((p) => p.id === opts.paymentIds[0]);
  if (first) first.txnId = orderRef;
  return result;
}
