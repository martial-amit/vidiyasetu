import { NextResponse, type NextRequest } from "next/server";
import { authorizeCron } from "@/lib/cron-auth";
import { getTodayWishes, getWishesSettings } from "@/lib/wishes-store";
import { listStudents, listTeachers } from "@/lib/mock-store";
import { enqueue } from "@/lib/whatsapp";
import { logAudit } from "@/lib/audit";

/**
 * Daily auto-wishes cron — schedule: every morning at 7:00 IST (1:30 UTC).
 *
 *   { "path": "/api/cron/auto-wishes", "schedule": "30 1 * * *" }
 *
 * Pulls today's birthdays, work anniversaries, and festivals; enqueues a
 * personalised WhatsApp message via the configured provider. Honours the
 * per-school settings (parents only / staff only / festivals on-off).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const blocked = authorizeCron(req);
  if (blocked) return blocked;

  const settings = getWishesSettings();
  if (!settings.enabled) {
    return NextResponse.json({ ok: true, skipped: "auto-wishes disabled" });
  }

  const wishes = getTodayWishes();
  const students = listStudents({ pageSize: 5000 }).rows;
  const teachers = listTeachers();
  let enqueued = 0;
  let skipped = 0;

  for (const w of wishes) {
    if (w.kind === "BIRTHDAY") {
      if (!settings.birthdaysToParents) {
        skipped++;
        continue;
      }
      const student = students.find((s) => s.fullName === w.name);
      const primary = student?.parents.find((p) => p.isPrimary) ?? student?.parents[0];
      if (!primary) {
        skipped++;
        continue;
      }
      enqueue({
        to: primary.phone,
        template: "birthday_wish",
        variables: {
          parentName: primary.name,
          studentName: w.name,
          message: w.message,
        },
        category: "birthday",
      });
      enqueued++;
    } else if (w.kind === "ANNIVERSARY") {
      if (!settings.anniversariesToStaff) {
        skipped++;
        continue;
      }
      const teacher = teachers.find((t) => t.fullName === w.name);
      if (!teacher?.phone) {
        skipped++;
        continue;
      }
      enqueue({
        to: teacher.phone,
        template: "anniversary_wish",
        variables: {
          name: teacher.fullName,
          message: w.message,
        },
        category: "anniversary",
      });
      enqueued++;
    } else if (w.kind === "FESTIVAL") {
      if (!settings.festivalsToParents) {
        skipped++;
        continue;
      }
      // Broadcast to one parent per family (the primary)
      for (const s of students) {
        const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
        if (!primary) continue;
        enqueue({
          to: primary.phone,
          template: "festival_wish",
          variables: {
            parentName: primary.name,
            festival: w.name,
            message: w.message,
          },
          category: "festival",
        });
        enqueued++;
      }
    }
  }

  await logAudit({
    action: "EXPORT",
    entity: "User",
    metadata: { kind: "auto-wishes", enqueued, skipped, types: wishes.map((w) => w.kind) },
  });

  return NextResponse.json({
    ok: true,
    enqueued,
    skipped,
    wishesProcessed: wishes.length,
    ts: new Date().toISOString(),
  });
}
