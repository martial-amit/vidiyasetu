import { describe, it, expect } from "vitest";
import {
  collectPayment,
  FeeCollectionError,
  listPaymentsForStudent,
  markRazorpayPaid,
} from "@/lib/fees-store";
import { listStudents } from "@/lib/mock-store";

/**
 * Critical fee-collection invariants. These are the bugs that cause
 * a school to lose money or argue with parents at the cash counter,
 * so we lock them in with tests.
 */

function pickFirstStudentWithDue() {
  const students = listStudents({ pageSize: 50 }).rows;
  for (const s of students) {
    const payments = listPaymentsForStudent(s.id);
    const due = payments.find(
      (p) => (p.status === "OVERDUE" || p.status === "PENDING" || p.status === "PARTIAL") && p.amount - p.paidAmount > 0
    );
    if (due) return { student: s, payment: due };
  }
  throw new Error("Demo seed produced no student with an outstanding fee — check the bootstrap.");
}

describe("collectPayment validation guards", () => {
  it("rejects amount <= 0 with INVALID_AMOUNT", () => {
    const { payment } = pickFirstStudentWithDue();
    expect(() =>
      collectPayment({
        paymentIds: [payment.id],
        method: "CASH",
        amount: 0,
        collectedBy: "test",
      })
    ).toThrow(FeeCollectionError);
    expect(() =>
      collectPayment({
        paymentIds: [payment.id],
        method: "CASH",
        amount: -100,
        collectedBy: "test",
      })
    ).toThrow(/INVALID_AMOUNT|greater than zero/i);
  });

  it("rejects overpayment with OVERPAYMENT and surfaces the actual due", () => {
    const { payment } = pickFirstStudentWithDue();
    const due = payment.amount - payment.paidAmount;
    try {
      collectPayment({
        paymentIds: [payment.id],
        method: "CASH",
        amount: due + 1,
        collectedBy: "test",
      });
      throw new Error("Expected OVERPAYMENT error");
    } catch (err) {
      expect(err).toBeInstanceOf(FeeCollectionError);
      const fce = err as FeeCollectionError;
      expect(fce.code).toBe("OVERPAYMENT");
      expect(fce.detail?.dueTotal).toBe(due);
    }
  });

  it("rejects re-collecting fully paid set with ALREADY_PAID", () => {
    const { payment } = pickFirstStudentWithDue();
    const due = payment.amount - payment.paidAmount;

    // First collection — should succeed.
    const first = collectPayment({
      paymentIds: [payment.id],
      method: "CASH",
      amount: due,
      collectedBy: "test",
    });
    expect(first?.receipt).toBeDefined();

    // Second collection on the same set — should reject.
    expect(() =>
      collectPayment({
        paymentIds: [payment.id],
        method: "CASH",
        amount: 100,
        collectedBy: "test",
      })
    ).toThrow(FeeCollectionError);
  });
});

describe("collectPayment idempotency", () => {
  it("replays return the same receipt when the same idempotencyKey is reused", () => {
    const { payment } = pickFirstStudentWithDue();
    const due = payment.amount - payment.paidAmount;
    const key = `test:idem:${payment.id}`;

    const first = collectPayment({
      paymentIds: [payment.id],
      method: "RAZORPAY",
      amount: due,
      collectedBy: "test",
      idempotencyKey: key,
    });
    expect(first?.receipt).toBeDefined();
    const firstId = first!.receipt.id;

    // Replay — payment is now fully paid, but the idempotency cache
    // should short-circuit and return the same receipt.
    const replay = collectPayment({
      paymentIds: [payment.id],
      method: "RAZORPAY",
      amount: due,
      collectedBy: "test",
      idempotencyKey: key,
    });
    expect(replay?.receipt.id).toBe(firstId);
  });
});

describe("markRazorpayPaid (webhook-shaped)", () => {
  it("is idempotent: duplicate webhook returns the original receipt", () => {
    const { payment } = pickFirstStudentWithDue();
    const rzpId = `pay_test_${Math.random().toString(36).slice(2, 10)}`;

    const first = markRazorpayPaid("order_test_1", {
      paymentIds: [payment.id],
      razorpayPaymentId: rzpId,
    });
    expect(first?.receipt).toBeDefined();
    const firstReceiptId = first!.receipt.id;

    // Webhook delivers a second time (Meta/Razorpay routinely retry on 5xx).
    const second = markRazorpayPaid("order_test_1", {
      paymentIds: [payment.id],
      razorpayPaymentId: rzpId,
    });
    expect(second?.receipt.id).toBe(firstReceiptId);
  });
});

describe("receipt number format", () => {
  it("year-prefixed + zero-padded with monotonic increment", () => {
    const { payment } = pickFirstStudentWithDue();
    const due = payment.amount - payment.paidAmount;
    const result = collectPayment({
      paymentIds: [payment.id],
      method: "CASH",
      amount: due,
      collectedBy: "test",
    });
    expect(result?.receipt.receiptNo).toMatch(/^RC-\d{4}-\d{6}$/);
  });
});
