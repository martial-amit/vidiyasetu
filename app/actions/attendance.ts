"use server";

import { revalidatePath } from "next/cache";
import {
  type AttendanceRecord,
  type AttendanceStatus,
  getAttendance,
  saveAttendance as saveAttendanceMock,
  todayISO,
} from "@/lib/attendance-store";
import { getStudent, listStudents } from "@/lib/mock-store";
import { features } from "@/lib/config";
import { enqueue, flushIds, renderAbsentAlert, type WhatsAppMessage } from "@/lib/whatsapp/service";

export interface RosterStudent {
  id: string;
  fullName: string;
  rollNo: string | null;
  avatarUrl: string | null;
  parentName: string | null;
  parentPhone: string | null;
  isNew: boolean;
}

/** Returns the student list + any prior attendance for a class+date. */
export async function loadAttendance(classId: string, dateISO?: string) {
  const date = dateISO ?? todayISO();
  const students = listStudents({ classId, pageSize: 500 }).rows;
  const snap = getAttendance(classId, date);
  const recordMap: Record<string, AttendanceStatus> = {};
  for (const r of snap.records) recordMap[r.studentId] = r.status;

  // Students who were added to the class AFTER attendance was first
  // marked for this date. The teacher UI surfaces these as "needs your
  // attention" so a freshly-admitted student isn't silently uncounted.
  const markedAtMs = snap.markedAt ? new Date(snap.markedAt).getTime() : null;
  const addedSinceLastSave = new Set<string>();
  if (snap.locked && markedAtMs !== null) {
    for (const s of students) {
      const joinedMs = new Date(s.joinedAt).getTime();
      if (joinedMs > markedAtMs && !recordMap[s.id]) addedSinceLastSave.add(s.id);
    }
  }

  const roster: RosterStudent[] = students.map((s) => {
    const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
    const joined = new Date(s.joinedAt);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    joined.setHours(0, 0, 0, 0);
    const days = Math.round((today.getTime() - joined.getTime()) / 86400000);
    return {
      id: s.id,
      fullName: s.fullName,
      rollNo: s.rollNo,
      avatarUrl: s.avatarUrl,
      parentName: primary?.name ?? null,
      parentPhone: primary?.phone ?? null,
      isNew: days <= 7 || addedSinceLastSave.has(s.id),
    };
  });

  return {
    classId,
    date,
    roster,
    existing: recordMap,
    locked: snap.locked,
    markedById: snap.markedById ?? null,
    markedAt: snap.markedAt ?? null,
    addedSinceLastSave: [...addedSinceLastSave],
  };
}

export async function saveAttendance(input: {
  classId: string;
  dateISO: string;
  records: { studentId: string; status: AttendanceStatus }[];
  markedById?: string | null;
}): Promise<{
  saved: number;
  absentParents: { studentId: string; messageId: string }[];
  rejected: string[];
}> {
  if (!features.database) {
    // Scope guard: only accept marks for students currently enrolled in
    // this class. Stops malformed payloads from leaking marks across
    // classes (the "what if I send another class's studentId" case).
    const enrolled = listStudents({ classId: input.classId, pageSize: 5000 }).rows;
    const allowedIds = enrolled.map((s) => s.id);

    const records: AttendanceRecord[] = input.records.map((r) => ({
      studentId: r.studentId,
      status: r.status,
      markedAt: new Date().toISOString(),
      markedById: input.markedById,
    }));

    // saveAttendanceMock validates date format + future-date guard and
    // throws a friendly Error which we let surface to the action's caller.
    const result = saveAttendanceMock({
      classId: input.classId,
      dateISO: input.dateISO,
      records,
      markedById: input.markedById,
      allowedStudentIds: allowedIds,
    });

    // Idempotent WhatsApp absent alerts: only enqueue for students who
    // weren't already marked absent on the prior snapshot for this date.
    // Re-saves that keep the same student absent should NOT spam the parent.
    const newlyAbsentSet = new Set(result.newlyAbsent);
    const absentMessages: { studentId: string; messageId: string }[] = [];
    for (const r of records) {
      if (r.status !== "ABSENT") continue;
      if (!newlyAbsentSet.has(r.studentId)) continue;
      const stu = getStudent(r.studentId);
      if (!stu) continue;
      const primary = stu.parents.find((p) => p.isPrimary) ?? stu.parents[0];
      if (!primary) continue;
      const msg = enqueue({
        to: primary.phone,
        template: "absent_alert",
        variables: {
          parentName: primary.name,
          studentName: stu.fullName,
          date: input.dateISO,
          schoolName: "DAV Public School, Ludhiana",
        },
      });
      absentMessages.push({ studentId: stu.id, messageId: msg.id });
    }

    revalidatePath("/dashboard/teacher/attendance");
    revalidatePath("/dashboard/admin/attendance");
    return {
      saved: result.snapshot.records.length,
      absentParents: absentMessages,
      rejected: result.rejected,
    };
  }
  throw new Error("DB path not implemented yet");
}

export async function sendAbsentMessages(
  messageIds: string[]
): Promise<{ ok: number; failed: number; messages: WhatsAppMessage[] }> {
  return flushIds(messageIds);
}

export async function previewAbsentMessage(studentId: string, dateISO: string): Promise<{
  to: string;
  body: string;
  parentName: string;
} | null> {
  const stu = getStudent(studentId);
  if (!stu) return null;
  const primary = stu.parents.find((p) => p.isPrimary) ?? stu.parents[0];
  if (!primary) return null;
  return {
    to: primary.phone,
    parentName: primary.name,
    body: renderAbsentAlert({
      parentName: primary.name,
      studentName: stu.fullName,
      date: dateISO,
      schoolName: "DAV Public School, Ludhiana",
    }),
  };
}
