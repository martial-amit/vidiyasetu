import { NextResponse, type NextRequest } from "next/server";

/**
 * Auth helper for cron endpoints. In production, Vercel cron sends a Bearer
 * token (`CRON_SECRET`). In dev we let unauthenticated calls through so you
 * can hit the endpoint with curl.
 */
export function authorizeCron(req: NextRequest): NextResponse | null {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ ok: false, error: "CRON_SECRET not configured" }, { status: 500 });
    }
    return null; // dev: allow anonymous
  }
  const auth = req.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return null;
  return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
}
