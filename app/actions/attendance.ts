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

function tinyDelay(ms = 280) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 220));
}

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
      isNew: days <= 7,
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
  };
}

export async function saveAttendance(input: {
  classId: string;
  dateISO: string;
  records: { studentId: string; status: AttendanceStatus }[];
  markedById?: string | null;
}): Promise<{ saved: number; absentParents: { studentId: string; messageId: string }[] }> {
  await tinyDelay(360);
  if (!features.database) {
    const records: AttendanceRecord[] = input.records.map((r) => ({
      studentId: r.studentId,
      status: r.status,
      markedAt: new Date().toISOString(),
      markedById: input.markedById,
    }));
    saveAttendanceMock({
      classId: input.classId,
      dateISO: input.dateISO,
      records,
      markedById: input.markedById,
    });

    // Queue WhatsApp messages for absent students (don't send yet)
    const absentMessages: { studentId: string; messageId: string }[] = [];
    for (const r of input.records) {
      if (r.status !== "ABSENT") continue;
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
    return { saved: records.length, absentParents: absentMessages };
  }
  throw new Error("DB path not implemented yet");
}

export async function sendAbsentMessages(
  messageIds: string[]
): Promise<{ ok: number; failed: number; messages: WhatsAppMessage[] }> {
  await tinyDelay(220);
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
