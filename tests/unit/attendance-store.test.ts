import { describe, it, expect, beforeEach } from "vitest";
import {
  assertAttendanceDate,
  classDailySummary,
  getAttendance,
  saveAttendance,
  todayISO,
} from "@/lib/attendance-store";
import { listClasses, listStudents } from "@/lib/mock-store";

describe("assertAttendanceDate", () => {
  it("accepts a valid past or today date", () => {
    expect(() => assertAttendanceDate(todayISO())).not.toThrow();
    expect(() => assertAttendanceDate("2025-12-25")).not.toThrow();
  });

  it("rejects bad shapes with a friendly message", () => {
    expect(() => assertAttendanceDate("banana")).toThrow(/YYYY-MM-DD/);
    expect(() => assertAttendanceDate("2026/05/10")).toThrow(/YYYY-MM-DD/);
    expect(() => assertAttendanceDate("2026-13-01")).toThrow();
  });

  it("blocks future dates", () => {
    const future = new Date();
    future.setFullYear(future.getFullYear() + 1);
    const iso = future.toISOString().slice(0, 10);
    expect(() => assertAttendanceDate(iso)).toThrow(/future date/i);
  });
});

describe("saveAttendance idempotency + scope", () => {
  let classId: string;
  let studentIds: string[];

  beforeEach(() => {
    const klass = listClasses()[0]!;
    classId = klass.id;
    studentIds = listStudents({ classId, pageSize: 50 }).rows.map((s) => s.id);
    if (studentIds.length === 0) throw new Error("Demo seed missing students for the first class.");
  });

  it("drops records for students outside allowedStudentIds", () => {
    const date = todayISO();
    const allowed = studentIds.slice(0, 2);
    const fake = "not-a-student-id";
    const result = saveAttendance({
      classId,
      dateISO: date,
      records: [
        { studentId: allowed[0]!, status: "PRESENT", markedAt: "" },
        { studentId: fake, status: "PRESENT", markedAt: "" },
      ],
      allowedStudentIds: allowed,
    });
    expect(result.snapshot.records.find((r) => r.studentId === fake)).toBeUndefined();
    expect(result.rejected).toContain(fake);
  });

  it("de-dupes within a single payload (last write wins by skip-on-seen)", () => {
    const date = todayISO();
    const result = saveAttendance({
      classId,
      dateISO: date,
      records: [
        { studentId: studentIds[0]!, status: "PRESENT", markedAt: "" },
        { studentId: studentIds[0]!, status: "ABSENT", markedAt: "" },
      ],
    });
    expect(result.snapshot.records.filter((r) => r.studentId === studentIds[0]).length).toBe(1);
  });

  it("only flags newly-absent students for WhatsApp on re-save", () => {
    const date = todayISO();
    // First save: student[0] absent
    const first = saveAttendance({
      classId,
      dateISO: date,
      records: [{ studentId: studentIds[0]!, status: "ABSENT", markedAt: "" }],
    });
    expect(first.newlyAbsent).toEqual([studentIds[0]]);

    // Re-save with same student still absent → newlyAbsent is empty
    const second = saveAttendance({
      classId,
      dateISO: date,
      records: [{ studentId: studentIds[0]!, status: "ABSENT", markedAt: "" }],
    });
    expect(second.newlyAbsent).toEqual([]);

    // Add a different student newly absent → only the new one fires
    const third = saveAttendance({
      classId,
      dateISO: date,
      records: [
        { studentId: studentIds[0]!, status: "ABSENT", markedAt: "" },
        { studentId: studentIds[1]!, status: "ABSENT", markedAt: "" },
      ],
    });
    expect(third.newlyAbsent).toEqual([studentIds[1]]);
  });

  it("getAttendance reflects the saved snapshot", () => {
    const date = "2024-01-15"; // past date so it doesn't collide with other tests
    saveAttendance({
      classId,
      dateISO: date,
      records: [{ studentId: studentIds[0]!, status: "LATE", markedAt: "" }],
    });
    const snap = getAttendance(classId, date);
    expect(snap.locked).toBe(true);
    expect(snap.records[0]?.status).toBe("LATE");
  });

  it("getAttendance throws on bad date format", () => {
    expect(() => getAttendance(classId, "garbage")).toThrow(/YYYY-MM-DD/);
  });
});

describe("classDailySummary", () => {
  it("returns zeroed totals when no marks recorded", () => {
    const klass = listClasses()[0]!;
    const summary = classDailySummary(klass.id, "2024-02-29");
    expect(summary.total).toBe(0);
    expect(summary.pct).toBe(0);
  });

  it("computes percentage only on saved records", () => {
    const klass = listClasses()[0]!;
    const studentIds = listStudents({ classId: klass.id, pageSize: 50 }).rows.map((s) => s.id);
    saveAttendance({
      classId: klass.id,
      dateISO: "2024-03-01",
      records: [
        { studentId: studentIds[0]!, status: "PRESENT", markedAt: "" },
        { studentId: studentIds[1]!, status: "PRESENT", markedAt: "" },
        { studentId: studentIds[2]!, status: "ABSENT", markedAt: "" },
        { studentId: studentIds[3]!, status: "PRESENT", markedAt: "" },
      ],
    });
    const summary = classDailySummary(klass.id, "2024-03-01");
    expect(summary.total).toBe(4);
    expect(summary.present).toBe(3);
    expect(summary.absent).toBe(1);
    expect(summary.pct).toBe(75);
    expect(summary.marked).toBe(true);
  });
});
