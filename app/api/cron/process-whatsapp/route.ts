import { NextResponse, type NextRequest } from "next/server";
import { processQueue } from "@/lib/whatsapp";

/**
 * WhatsApp queue processor — invoke every minute via Vercel cron.
 *
 * Add to `vercel.json`:
 *   { "crons": [{ "path": "/api/cron/process-whatsapp", "schedule": "* * * * *" }] }
 *
 * Authenticate via `CRON_SECRET` header (set in Vercel project settings).
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }
  const result = await processQueue();
  return NextResponse.json({ ok: true, ...result, ts: new Date().toISOString() });
}
