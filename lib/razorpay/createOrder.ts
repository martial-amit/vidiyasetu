/**
 * Razorpay createOrder server helper.
 *
 * - When RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET are set: hits the real /v1/orders
 *   API and returns the Razorpay order_id + key for client checkout.
 * - When keys are missing (demo mode): returns a deterministic mock order id
 *   prefixed `order_demo_` and the placeholder key — the client component
 *   short-circuits with a simulated 2-second success flow.
 */
import "server-only";
import { features } from "@/lib/config";

export interface CreateOrderInput {
  amountPaise: number;
  receiptId: string;
  studentId: string;
  notes?: Record<string, string>;
}

export interface CreateOrderResult {
  orderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string;
  demo: boolean;
}

export async function createRazorpayOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  if (!features.razorpay) {
    return {
      orderId: `order_demo_${Math.random().toString(36).slice(2, 14)}`,
      amountPaise: input.amountPaise,
      currency: "INR",
      keyId: "rzp_test_demo",
      demo: true,
    };
  }

  const keyId = process.env.RAZORPAY_KEY_ID!;
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receiptId,
      notes: { studentId: input.studentId, ...(input.notes ?? {}) },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Razorpay order create failed: ${res.status} ${text}`);
  }
  const body = (await res.json()) as { id: string; amount: number; currency: "INR" };

  return {
    orderId: body.id,
    amountPaise: body.amount,
    currency: body.currency,
    keyId,
    demo: false,
  };
}
