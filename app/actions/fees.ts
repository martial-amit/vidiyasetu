"use server";

import { revalidatePath } from "next/cache";
import {
  applyStructureToStudents as applyStructureMock,
  collectPayment as collectPaymentMock,
  createStructure as createStructureMock,
  deleteStructure as deleteStructureMock,
  FeeCollectionError,
  getReceipt,
  listRefunds as listRefundsMock,
  markRazorpayPaid,
  processRefund as processRefundMock,
  RefundError,
  type CollectInput,
  type CreateStructureInput,
  type FeePaymentDTO,
  type FeeStructureDTO,
  type PaymentMethod,
  type ReceiptDTO,
  type RefundDTO,
} from "@/lib/fees-store";
import { listStudents } from "@/lib/mock-store";
import { enqueue } from "@/lib/whatsapp/service";
import { createRazorpayOrder, type CreateOrderResult } from "@/lib/razorpay/createOrder";

// ------------ Structure -------------------------------------------------

export async function createFeeStructure(input: CreateStructureInput): Promise<FeeStructureDTO> {
  const fs = createStructureMock(input);

  // Notify parents of impacted classes
  const students = listStudents({ pageSize: 5000 }).rows;
  for (const s of students) {
    if (!s.classId || !fs.classIds.includes(s.classId)) continue;
    const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
    if (!primary) continue;
    enqueue({
      to: primary.phone,
      template: "fee_structure_announcement",
      variables: {
        parentName: primary.name,
        studentName: s.fullName,
        feeName: fs.name,
        amount: (fs.amount / 100).toString(),
        dueDate: fs.dueDate ?? "",
      },
    });
  }

  revalidatePath("/dashboard/admin/fees/structure");
  revalidatePath("/dashboard/admin/fees/collection");
  return fs;
}

export async function applyFeeStructure(structureId: string) {
  const r = applyStructureMock(structureId);
  revalidatePath("/dashboard/admin/fees");
  return r;
}

export async function deleteFeeStructure(structureId: string) {
  const ok = deleteStructureMock(structureId);
  revalidatePath("/dashboard/admin/fees/structure");
  return { ok };
}

// ------------ Collection -------------------------------------------------

export type CollectFeeResult =
  | { ok: true; receipt: ReceiptDTO; payments: FeePaymentDTO[] }
  | { ok: false; code: FeeCollectionError["code"]; message: string; dueTotal?: number };

export async function collectFee(input: CollectInput): Promise<CollectFeeResult> {
  let result;
  try {
    result = collectPaymentMock(input);
  } catch (err) {
    if (err instanceof FeeCollectionError) {
      return { ok: false, code: err.code, message: err.message, dueTotal: err.detail?.dueTotal };
    }
    throw err;
  }
  if (!result) return { ok: false, code: "NO_PAYMENTS", message: "No matching fee payments found." };

  // Trigger WhatsApp confirmation to parent
  const stu = listStudents({ pageSize: 5000 }).rows.find((s) => s.id === result.receipt.studentId);
  const primary = stu?.parents.find((p) => p.isPrimary) ?? stu?.parents[0];
  if (primary) {
    enqueue({
      to: primary.phone,
      template: "fee_paid_confirmation",
      variables: {
        parentName: primary.name,
        studentName: result.receipt.studentName,
        amount: (result.receipt.amount / 100).toString(),
        receiptNo: result.receipt.receiptNo,
        receiptUrl: `/dashboard/admin/fees/receipt/${result.receipt.id}`,
      },
    });
  }

  revalidatePath("/dashboard/admin/fees/collection");
  revalidatePath("/dashboard/parent/fees");
  return { ok: true, receipt: result.receipt, payments: result.payments };
}

export async function fetchReceipt(receiptId: string): Promise<ReceiptDTO | null> {
  return getReceipt(receiptId);
}

// ------------ Razorpay (Online) ------------------------------------------

export async function createRazorpayOrderForPayments(input: {
  paymentIds: string[];
  studentId: string;
  amountPaise: number;
}): Promise<CreateOrderResult & { paymentIds: string[]; appUrl: string | null }> {
  const order = await createRazorpayOrder({
    amountPaise: input.amountPaise,
    receiptId: `rcp_${Date.now()}`,
    studentId: input.studentId,
    notes: { paymentIds: input.paymentIds.join(",") },
  });
  return { ...order, paymentIds: input.paymentIds, appUrl: process.env.NEXT_PUBLIC_APP_URL ?? null };
}

export async function sendPaymentLinkWhatsApp(input: {
  studentId: string;
  paymentIds: string[];
  amountPaise: number;
  orderId: string;
}) {
  const stu = listStudents({ pageSize: 5000 }).rows.find((s) => s.id === input.studentId);
  if (!stu) return { ok: false };
  const primary = stu.parents.find((p) => p.isPrimary) ?? stu.parents[0];
  if (!primary) return { ok: false };
  const link = `${process.env.NEXT_PUBLIC_APP_URL ?? "https://app.vidiyasetu.school"}/pay/${input.orderId}`;
  enqueue({
    to: primary.phone,
    template: "payment_link",
    variables: {
      parentName: primary.name,
      studentName: stu.fullName,
      amount: (input.amountPaise / 100).toString(),
      link,
    },
  });
  return { ok: true, link };
}

export async function confirmRazorpayPayment(input: {
  orderId: string;
  razorpayPaymentId: string;
  paymentIds: string[];
}): Promise<{ receipt: ReceiptDTO } | null> {
  // In demo mode skip signature check; webhook handler does the real verify.
  const r = markRazorpayPaid(input.orderId, {
    paymentIds: input.paymentIds,
    razorpayPaymentId: input.razorpayPaymentId,
  });
  if (!r) return null;
  revalidatePath("/dashboard/admin/fees/collection");
  revalidatePath("/dashboard/parent/fees");
  return { receipt: r.receipt };
}

// ------------ Reminders --------------------------------------------------

export async function sendDefaulterReminders(studentIds: string[]) {
  const students = listStudents({ pageSize: 5000 }).rows.filter((s) => studentIds.includes(s.id));
  let queued = 0;
  for (const s of students) {
    const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
    if (!primary) continue;
    enqueue({
      to: primary.phone,
      template: "fee_overdue_reminder",
      variables: {
        parentName: primary.name,
        studentName: s.fullName,
      },
    });
    queued++;
  }
  return { queued };
}

// ------------ Tax certificate -------------------------------------------

export async function generateTaxCertificate(studentId: string, financialYear: string) {
  const stu = listStudents({ pageSize: 5000 }).rows.find((s) => s.id === studentId);
  if (!stu) return null;
  return {
    studentName: stu.fullName,
    fy: financialYear,
    schoolName: "DAV Public School, Ludhiana",
    schoolPan: "AAATD1234E",
    parent: stu.parents.find((p) => p.isPrimary)?.name ?? null,
    /** Real impl: aggregate paid amounts within FY range. Demo uses mock. */
    totalPaid: 4500 * 4 + 1200 * 4 + 15000,
    issuedAt: new Date().toISOString(),
  };
}

// ------------ Refunds ---------------------------------------------------

export interface RefundInput {
  receiptId: string;
  amountRupees: number;
  reason: string;
  method: PaymentMethod;
  reference?: string;
  refundedBy: string;
  revertPayment: boolean;
}

export async function processRefundAction(
  input: RefundInput
): Promise<{ ok: true; refund: RefundDTO } | { ok: false; reason: string }> {
  try {
    const refund = processRefundMock({
      receiptId: input.receiptId,
      amount: Math.round(input.amountRupees * 100),
      reason: input.reason,
      method: input.method,
      reference: input.reference ?? null,
      refundedBy: input.refundedBy,
      revertPayment: input.revertPayment,
    });
    revalidatePath("/dashboard/admin/fees");
    revalidatePath("/dashboard/admin/fees/collection");
    revalidatePath("/dashboard/admin/fees/reports");
    revalidatePath("/dashboard/parent/fees");
    return { ok: true, refund };
  } catch (err) {
    if (err instanceof RefundError) return { ok: false, reason: err.message };
    return { ok: false, reason: "Refund processing failed" };
  }
}

export async function listRefundsAction(opts?: { studentId?: string }): Promise<RefundDTO[]> {
  return listRefundsMock(opts);
}

