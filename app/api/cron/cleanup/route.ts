import { NextResponse, type NextRequest } from "next/server";
import { authorizeCron } from "@/lib/cron-auth";
import { listQueue } from "@/lib/whatsapp";
import { sweep as sweepRateLimit } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";

/**
 * Daily cleanup cron — schedule: every day at 02:00 IST (20:30 UTC).
 *
 *   { "path": "/api/cron/cleanup", "schedule": "30 20 * * *" }
 *
 * Tasks:
 *   1. Drop FAILED WhatsApp queue items older than 7 days.
 *   2. Sweep expired rate-limit buckets.
 *   3. (TODO prod) Archive AuditLog rows older than 1 year.
 *   4. (TODO prod) Trigger Supabase nightly backup (if not auto).
 *   5. (TODO prod) Delete soft-deleted Student rows whose deletedAt is > 30 days.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const blocked = authorizeCron(req);
  if (blocked) return blocked;

  const sevenDaysAgo = Date.now() - 7 * 86400000;

  // 1. Drop stale FAILED messages (in-memory)
  const allMessages = listQueue({ limit: 10_000 });
  const stale = allMessages.filter(
    (m) => m.status === "FAILED" && new Date(m.createdAt).getTime() < sevenDaysAgo
  );
  // We don't have a removeIds in the public API yet — simulate by marking them.
  for (const m of stale) {
    m.errorMessage = "[archived by cleanup cron]";
  }

  // 2. Rate-limit sweep
  sweepRateLimit();

  // 3-5: production tasks documented for future cron implementations
  const todo = [
    "archive AuditLog > 365 days (Postgres)",
    "trigger Supabase backup snapshot",
    "hard-delete soft-deleted students with deletedAt > 30 days",
  ];

  await logAudit({
    action: "DELETE",
    entity: "User",
    metadata: { kind: "cleanup-cron", staleWhatsAppItems: stale.length },
  });

  return NextResponse.json({
    ok: true,
    archivedWhatsAppFailed: stale.length,
    todoForProduction: todo,
    ts: new Date().toISOString(),
  });
}
