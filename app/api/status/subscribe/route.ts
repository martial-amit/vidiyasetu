import { NextResponse, type NextRequest } from "next/server";
import { enforceRateLimit } from "@/lib/quota-middleware";

export const runtime = "nodejs";

/**
 * Status-page subscribe endpoint. In production this writes to a
 * transactional-email list (Resend/SES) and triggers a double-opt-in.
 * In demo mode it logs and 200s.
 */
export async function POST(req: NextRequest) {
  // Public endpoint — rate-limit per IP to block email-list spam.
  const limited = enforceRateLimit(req, { limit: 3, windowMs: 600_000, bucket: "status-subscribe" });
  if (limited) return limited;

  let email: string;
  try {
    const body = (await req.json()) as { email?: string };
    email = String(body.email ?? "").trim();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "invalid email" }, { status: 400 });
  }
  // TODO(prod): push to transactional list + send confirmation email
  console.log("[status:subscribe]", email);
  return NextResponse.json({ ok: true });
}
