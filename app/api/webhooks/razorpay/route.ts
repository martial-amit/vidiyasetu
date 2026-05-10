import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay/verify";
import { features } from "@/lib/config";
import { markRazorpayPaid } from "@/lib/fees-store";

/**
 * Razorpay webhook receiver.
 *
 * Production checklist:
 *   1. Verify signature with X-Razorpay-Signature against the raw body.
 *   2. Check idempotency: webhook events can be retried — store event id.
 *   3. On payment.captured: mark FeePayment PAID, generate receipt,
 *      enqueue WhatsApp confirmation. We rely on the order's notes field
 *      (`paymentIds=...`) to know which rows to update.
 *   4. On payment.failed: log + (optionally) page admin via WhatsApp.
 *
 * Demo mode (no RAZORPAY_WEBHOOK_SECRET): respond 200 quickly and short-
 * circuit — used so external services configured against this env don't
 * fail health checks.
 */

const PROCESSED = new Set<string>(); // simple in-memory idempotency cache

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  if (!features.razorpay) {
    return NextResponse.json(
      { ok: true, demo: true, message: "Razorpay keys not configured" },
      { status: 200 }
    );
  }

  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ ok: false, error: "invalid signature" }, { status: 400 });
  }

  let payload: {
    event: string;
    payload: {
      payment: { entity: { id: string; order_id: string; status: string; notes?: { paymentIds?: string } } };
    };
    id?: string;
  };
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }

  // Idempotency
  const eventId = payload.id ?? `${payload.event}:${payload.payload?.payment?.entity?.id}`;
  if (PROCESSED.has(eventId)) {
    return NextResponse.json({ ok: true, idempotent: true });
  }
  PROCESSED.add(eventId);

  if (payload.event === "payment.captured") {
    const p = payload.payload.payment.entity;
    const paymentIds = (p.notes?.paymentIds ?? "").split(",").filter(Boolean);
    markRazorpayPaid(p.order_id, {
      paymentIds,
      razorpayPaymentId: p.id,
    });
    return NextResponse.json({ ok: true, processed: paymentIds.length });
  }

  if (payload.event === "payment.failed") {
    // TODO(prod): enqueue WhatsApp alert to admin + log to AuditLog
    console.error("[razorpay] payment.failed", payload.payload.payment.entity);
    return NextResponse.json({ ok: true, logged: true });
  }

  return NextResponse.json({ ok: true, ignored: payload.event });
}
