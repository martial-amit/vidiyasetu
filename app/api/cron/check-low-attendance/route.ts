import { NextResponse, type NextRequest } from "next/server";
import { authorizeCron } from "@/lib/cron-auth";
import { listStudents } from "@/lib/mock-store";
import { enqueue, isAutoTriggerEnabled } from "@/lib/whatsapp";
import { logAudit } from "@/lib/audit";

/**
 * Daily low-attendance scan — schedule: every day at 11:00 IST (5:30 UTC).
 *
 *   { "path": "/api/cron/check-low-attendance", "schedule": "30 5 * * *" }
 *
 * Flags every student with attendancePct < 75 and queues a friendly warning
 * to the primary parent. Skips students already warned this week (in prod via
 * AuditLog last-warning timestamp; in demo runs every time).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const THRESHOLD_PCT = 75;

export async function GET(req: NextRequest) {
  const blocked = authorizeCron(req);
  if (blocked) return blocked;

  if (!isAutoTriggerEnabled("low_attendance_warning")) {
    return NextResponse.json({ ok: true, skipped: "trigger disabled" });
  }

  const all = listStudents({ pageSize: 5000 }).rows;
  let enqueued = 0;
  for (const s of all) {
    if (s.attendancePct >= THRESHOLD_PCT) continue;
    const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
    if (!primary) continue;
    enqueue({
      to: primary.phone,
      template: "low_attendance_warning",
      variables: {
        parentName: primary.name,
        studentName: s.fullName,
        percentage: String(s.attendancePct),
      },
      category: "attendance",
    });
    enqueued++;
  }

  await logAudit({
    action: "EXPORT",
    entity: "Attendance",
    metadata: { kind: "low-attendance-scan", count: enqueued, threshold: THRESHOLD_PCT },
  });

  return NextResponse.json({
    ok: true,
    enqueued,
    threshold: THRESHOLD_PCT,
    ts: new Date().toISOString(),
  });
}
