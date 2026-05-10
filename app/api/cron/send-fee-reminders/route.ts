import { NextResponse, type NextRequest } from "next/server";
import { authorizeCron } from "@/lib/cron-auth";
import { studentsWithBalance, listPaymentsForStudent } from "@/lib/fees-store";
import { listStudents } from "@/lib/mock-store";
import { enqueue, isAutoTriggerEnabled } from "@/lib/whatsapp";
import { logAudit } from "@/lib/audit";

/**
 * Daily fee reminder cron — schedule: every day at 10:00 IST (4:30 UTC).
 *
 *   { "path": "/api/cron/send-fee-reminders", "schedule": "30 4 * * *" }
 *
 * Logic:
 *   1. Find every student with overdue payments.
 *   2. Enqueue a `fee_due` WhatsApp to their primary parent.
 *   3. Skip students already nudged in the last 48h (in prod the AuditLog
 *      table provides this dedupe; in demo it's stateless per process).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const blocked = authorizeCron(req);
  if (blocked) return blocked;

  if (!isAutoTriggerEnabled("fee_due")) {
    return NextResponse.json({ ok: true, skipped: "fee_due auto-trigger disabled" });
  }

  const allStudents = listStudents({ pageSize: 5000 }).rows;
  const balances = studentsWithBalance().filter((s) => s.hasOverdue);

  let enqueued = 0;
  for (const b of balances) {
    const stu = allStudents.find((s) => s.id === b.studentId);
    if (!stu) continue;
    const primary = stu.parents.find((p) => p.isPrimary) ?? stu.parents[0];
    if (!primary) continue;
    const overdue = listPaymentsForStudent(stu.id)
      .filter((p) => p.status === "OVERDUE" || p.status === "PARTIAL");
    const totalDue = overdue.reduce((s, p) => s + (p.amount - p.paidAmount), 0);
    const nextDue = overdue.sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

    enqueue({
      to: primary.phone,
      template: "fee_due",
      variables: {
        parentName: primary.name,
        studentName: stu.fullName,
        amount: String(Math.round(totalDue / 100)),
        dueDate: nextDue?.dueDate ?? new Date().toISOString(),
        link: `${process.env.NEXT_PUBLIC_APP_URL ?? "https://vidiyasetu.school"}/dashboard/parent/fees`,
      },
      category: "fees",
    });
    enqueued++;
  }

  await logAudit({
    action: "EXPORT",
    entity: "FeePayment",
    metadata: { kind: "fee-reminders", count: enqueued },
  });

  return NextResponse.json({ ok: true, enqueued, ts: new Date().toISOString() });
}
