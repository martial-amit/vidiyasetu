"use client";

import {
  createRazorpayOrderForPayments,
  confirmRazorpayPayment,
} from "@/app/actions/fees";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: "INR";
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler?: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: { ondismiss?: () => void; escape?: boolean };
}

const SDK_URL = "https://checkout.razorpay.com/v1/checkout.js";

function loadSdk(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector(`script[src="${SDK_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(!!window.Razorpay));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const s = document.createElement("script");
    s.src = SDK_URL;
    s.async = true;
    s.onload = () => resolve(!!window.Razorpay);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

export interface RazorpayCheckoutInput {
  studentId: string;
  studentName: string;
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
  paymentIds: string[];
  amountPaise: number;
  schoolName: string;
  primaryColor?: string;
}

export type RazorpayCheckoutResult =
  | { status: "success"; receiptId: string; orderId: string; paymentId: string }
  | { status: "dismissed" }
  | { status: "failed"; reason: string };

/**
 * Triggers a Razorpay checkout. In demo mode (no keys), simulates a successful
 * 2-second flow so the UX can be tested end-to-end.
 *
 * Usage: `const result = await openRazorpayCheckout({...})`
 */
export async function openRazorpayCheckout(input: RazorpayCheckoutInput): Promise<RazorpayCheckoutResult> {
  const order = await createRazorpayOrderForPayments({
    paymentIds: input.paymentIds,
    studentId: input.studentId,
    amountPaise: input.amountPaise,
  });

  // ----- Demo path -----
  if (order.demo) {
    await new Promise((r) => setTimeout(r, 1900));
    const fakePaymentId = `pay_demo_${Math.random().toString(36).slice(2, 12)}`;
    const confirm = await confirmRazorpayPayment({
      orderId: order.orderId,
      razorpayPaymentId: fakePaymentId,
      paymentIds: input.paymentIds,
    });
    if (!confirm) return { status: "failed", reason: "Demo confirm failed" };
    return {
      status: "success",
      receiptId: confirm.receipt.id,
      orderId: order.orderId,
      paymentId: fakePaymentId,
    };
  }

  // ----- Real Razorpay -----
  const ready = await loadSdk();
  if (!ready) return { status: "failed", reason: "Razorpay SDK could not load" };

  return new Promise<RazorpayCheckoutResult>((resolve) => {
    const rzp = new window.Razorpay!({
      key: order.keyId,
      amount: order.amountPaise,
      currency: order.currency,
      name: input.schoolName,
      description: `Fees · ${input.studentName}`,
      order_id: order.orderId,
      prefill: {
        name: input.parentName ?? input.studentName,
        email: input.parentEmail,
        contact: input.parentPhone,
      },
      notes: {
        paymentIds: input.paymentIds.join(","),
        studentId: input.studentId,
      },
      theme: { color: input.primaryColor ?? "#2563EB" },
      handler: async (resp) => {
        const confirm = await confirmRazorpayPayment({
          orderId: resp.razorpay_order_id,
          razorpayPaymentId: resp.razorpay_payment_id,
          paymentIds: input.paymentIds,
        });
        if (!confirm) {
          resolve({ status: "failed", reason: "Payment captured but reconciliation failed — check webhook logs" });
          return;
        }
        resolve({
          status: "success",
          receiptId: confirm.receipt.id,
          orderId: resp.razorpay_order_id,
          paymentId: resp.razorpay_payment_id,
        });
      },
      modal: {
        ondismiss: () => resolve({ status: "dismissed" }),
      },
    });
    rzp.open();
  });
}
