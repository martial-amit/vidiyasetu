/**
 * In-memory timetable store. Period-grid model:
 *   slot = (classId × dayOfWeek × periodIndex) → { subjectId, teacherId } | null
 *
 * Conflicts:
 *   - Same teacher in two slots at the same (day, period) across any class
 *   - Same class with two different subjects in the same (day, period)
 *
 * Storage shape mirrors what a future Prisma migration would look like:
 *   model TimetableSlot {
 *     id, classId, dayOfWeek, periodIndex, subjectId, teacherId
 *     @@unique([classId, dayOfWeek, periodIndex])
 *   }
 */
import { listClasses, listSubjects, listTeachers } from "./mock-store";

export type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT";

export const DAYS: { code: DayOfWeek; label: string }[] = [
  { code: "MON", label: "Mon" },
  { code: "TUE", label: "Tue" },
  { code: "WED", label: "Wed" },
  { code: "THU", label: "Thu" },
  { code: "FRI", label: "Fri" },
  { code: "SAT", label: "Sat" },
];

export interface PeriodMeta {
  index: number;
  /** "08:30" */
  start: string;
  /** "09:15" */
  end: string;
  label: string;
  /** Break period — no subject can be assigned. */
  isBreak?: boolean;
}

export const PERIODS: PeriodMeta[] = [
  { index: 0, start: "08:00", end: "08:30", label: "Assembly", isBreak: true },
  { index: 1, start: "08:30", end: "09:15", label: "P1" },
  { index: 2, start: "09:15", end: "10:00", label: "P2" },
  { index: 3, start: "10:00", end: "10:45", label: "P3" },
  { index: 4, start: "10:45", end: "11:00", label: "Break", isBreak: true },
  { index: 5, start: "11:00", end: "11:45", label: "P4" },
  { index: 6, start: "11:45", end: "12:30", label: "P5" },
  { index: 7, start: "12:30", end: "13:15", label: "Lunch", isBreak: true },
  { index: 8, start: "13:15", end: "14:00", label: "P6" },
  { index: 9, start: "14:00", end: "14:45", label: "P7" },
];

export interface TimetableSlot {
  classId: string;
  dayOfWeek: DayOfWeek;
  periodIndex: number;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  /** Marker that this slot was substituted (someone covering for absent teacher). */
  substitutedBy?: string | null;
}

export interface ConflictInfo {
  type: "TEACHER_DOUBLE_BOOKED" | "CLASS_DOUBLE_BOOKED";
  message: string;
  conflictingSlots: TimetableSlot[];
}

const STORE: Map<string, TimetableSlot> = new Map();

function key(classId: string, day: DayOfWeek, periodIndex: number) {
  return `${classId}:${day}:${periodIndex}`;
}

// Bootstrap: realistic timetable for every class
(function bootstrap() {
  const classes = listClasses();
  const subjects = listSubjects();
  const teachers = listTeachers();

  // Subject rotation per grade — like real Indian school period schedules
  const lower = ["MATH", "ENG", "HIN", "SCI", "SST", "CS", "PE"];
  const higher = ["MATH", "ENG", "PHY", "CHEM", "BIO", "CS", "PE"];

  for (const cls of classes) {
    const codes = cls.grade <= 9 ? lower : higher;
    let i = 0;
    for (const day of DAYS) {
      for (const period of PERIODS) {
        if (period.isBreak) continue;
        const subjCode = codes[i % codes.length]!;
        const subj = subjects.find((s) => s.code === subjCode);
        if (!subj) {
          i++;
          continue;
        }
        const teacher = teachers.find((t) => t.subjects.some((s) => s.code === subjCode));
        if (!teacher) {
          i++;
          continue;
        }
        STORE.set(key(cls.id, day.code, period.index), {
          classId: cls.id,
          dayOfWeek: day.code,
          periodIndex: period.index,
          subjectId: subj.id,
          subjectCode: subj.code,
          subjectName: subj.name,
          teacherId: teacher.id,
          teacherName: teacher.fullName,
        });
        i++;
      }
    }
  }
})();

// ----- Selectors --------------------------------------------------------

export function getClassTimetable(classId: string): TimetableSlot[] {
  const out: TimetableSlot[] = [];
  for (const v of STORE.values()) if (v.classId === classId) out.push(v);
  return out;
}

export function getTeacherTimetable(teacherId: string): TimetableSlot[] {
  const out: TimetableSlot[] = [];
  for (const v of STORE.values()) if (v.teacherId === teacherId) out.push(v);
  return out;
}

export function getSlot(
  classId: string,
  day: DayOfWeek,
  periodIndex: number
): TimetableSlot | null {
  return STORE.get(key(classId, day, periodIndex)) ?? null;
}

export function findTeacherDoubleBookings(teacherId: string): TimetableSlot[][] {
  const groups = new Map<string, TimetableSlot[]>();
  for (const v of STORE.values()) {
    if (v.teacherId !== teacherId) continue;
    const k = `${v.dayOfWeek}:${v.periodIndex}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(v);
  }
  return Array.from(groups.values()).filter((g) => g.length > 1);
}

export interface TeacherWorkload {
  teacherId: string;
  teacherName: string;
  totalPeriods: number;
  byDay: Record<DayOfWeek, number>;
}

export function listTeacherWorkloads(): TeacherWorkload[] {
  const map = new Map<string, TeacherWorkload>();
  for (const t of listTeachers()) {
    map.set(t.id, {
      teacherId: t.id,
      teacherName: t.fullName,
      totalPeriods: 0,
      byDay: { MON: 0, TUE: 0, WED: 0, THU: 0, FRI: 0, SAT: 0 },
    });
  }
  for (const slot of STORE.values()) {
    const w = map.get(slot.teacherId);
    if (!w) continue;
    w.totalPeriods++;
    w.byDay[slot.dayOfWeek]++;
  }
  return Array.from(map.values()).sort((a, b) => b.totalPeriods - a.totalPeriods);
}

/** Returns teachers free at a given (day, period). */
export function findFreeTeachers(day: DayOfWeek, periodIndex: number, subjectCode?: string) {
  const busy = new Set<string>();
  for (const slot of STORE.values()) {
    if (slot.dayOfWeek === day && slot.periodIndex === periodIndex) busy.add(slot.teacherId);
  }
  return listTeachers().filter((t) => {
    if (busy.has(t.id)) return false;
    if (subjectCode && !t.subjects.some((s) => s.code === subjectCode)) return false;
    return true;
  });
}

// ----- Mutations --------------------------------------------------------

export interface SetSlotInput {
  classId: string;
  dayOfWeek: DayOfWeek;
  periodIndex: number;
  subjectId: string;
  teacherId: string;
}

export interface SetSlotResult {
  ok: boolean;
  slot?: TimetableSlot;
  conflict?: ConflictInfo;
}

export function setSlot(input: SetSlotInput): SetSlotResult {
  const period = PERIODS.find((p) => p.index === input.periodIndex);
  if (period?.isBreak) {
    return {
      ok: false,
      conflict: {
        type: "CLASS_DOUBLE_BOOKED",
        message: `${period.label} is a break — can't assign a subject`,
        conflictingSlots: [],
      },
    };
  }

  const subject = listSubjects().find((s) => s.id === input.subjectId);
  const teacher = listTeachers().find((t) => t.id === input.teacherId);
  if (!subject || !teacher) return { ok: false };

  // Check for teacher conflict (same teacher in another class at the same time)
  const conflicting = Array.from(STORE.values()).filter(
    (s) =>
      s.dayOfWeek === input.dayOfWeek &&
      s.periodIndex === input.periodIndex &&
      s.teacherId === input.teacherId &&
      s.classId !== input.classId
  );
  if (conflicting.length > 0) {
    return {
      ok: false,
      conflict: {
        type: "TEACHER_DOUBLE_BOOKED",
        message: `${teacher.fullName} is already teaching ${conflicting[0]!.subjectCode} in another class at this time`,
        conflictingSlots: conflicting,
      },
    };
  }

  const slot: TimetableSlot = {
    classId: input.classId,
    dayOfWeek: input.dayOfWeek,
    periodIndex: input.periodIndex,
    subjectId: subject.id,
    subjectCode: subject.code,
    subjectName: subject.name,
    teacherId: teacher.id,
    teacherName: teacher.fullName,
  };
  STORE.set(key(input.classId, input.dayOfWeek, input.periodIndex), slot);
  return { ok: true, slot };
}

export function clearSlot(classId: string, day: DayOfWeek, periodIndex: number): boolean {
  return STORE.delete(key(classId, day, periodIndex));
}

export function copyTimetable(fromClassId: string, toClassId: string): { copied: number } {
  let copied = 0;
  // Wipe target first
  for (const k of Array.from(STORE.keys())) {
    if (k.startsWith(toClassId + ":")) STORE.delete(k);
  }
  for (const slot of STORE.values()) {
    if (slot.classId !== fromClassId) continue;
    // Skip if the source teacher would conflict in the target class
    const teacherConflict = Array.from(STORE.values()).some(
      (s) =>
        s.classId !== toClassId &&
        s.classId !== fromClassId &&
        s.dayOfWeek === slot.dayOfWeek &&
        s.periodIndex === slot.periodIndex &&
        s.teacherId === slot.teacherId
    );
    if (teacherConflict) continue;
    STORE.set(key(toClassId, slot.dayOfWeek, slot.periodIndex), {
      ...slot,
      classId: toClassId,
    });
    copied++;
  }
  return { copied };
}

/** Same teacher, same day/period — typically called for substitute auto-suggest. */
export function suggestSubstitute(slot: TimetableSlot): { id: string; name: string }[] {
  const free = findFreeTeachers(slot.dayOfWeek, slot.periodIndex, slot.subjectCode);
  return free
    .filter((t) => t.id !== slot.teacherId)
    .map((t) => ({ id: t.id, name: t.fullName }));
}

// ----- Substitution planner ---------------------------------------------

export interface SubstitutionPlanRow {
  classId: string;
  className: string;
  dayOfWeek: DayOfWeek;
  periodIndex: number;
  periodLabel: string;
  startTime: string;
  endTime: string;
  subjectCode: string;
  subjectName: string;
  /** Existing substitute (already applied) or null if not yet covered. */
  appliedSubstitute: { id: string; name: string } | null;
  candidates: { id: string; name: string; sameSubject: boolean }[];
}

/**
 * Build a per-period plan for an absent teacher on a given day:
 * every class they were teaching, with substitute suggestions.
 * Same-subject teachers ranked first.
 */
export function buildSubstitutionPlan(teacherId: string, day: DayOfWeek): SubstitutionPlanRow[] {
  const classes = listClasses();
  const teachers = listTeachers();
  const periodMeta = new Map(PERIODS.map((p) => [p.index, p]));

  const slots = Array.from(STORE.values())
    .filter((s) => s.teacherId === teacherId && s.dayOfWeek === day)
    .sort((a, b) => a.periodIndex - b.periodIndex);

  return slots.map((slot) => {
    const meta = periodMeta.get(slot.periodIndex);
    const classRow = classes.find((c) => c.id === slot.classId);

    const busy = new Set<string>();
    for (const s of STORE.values()) {
      if (s.dayOfWeek === slot.dayOfWeek && s.periodIndex === slot.periodIndex) busy.add(s.teacherId);
    }
    const candidates = teachers
      .filter((t) => t.id !== teacherId && !busy.has(t.id))
      .map((t) => ({
        id: t.id,
        name: t.fullName,
        sameSubject: t.subjects.some((s) => s.code === slot.subjectCode),
      }))
      .sort((a, b) => Number(b.sameSubject) - Number(a.sameSubject));

    return {
      classId: slot.classId,
      className: classRow?.name ?? slot.classId,
      dayOfWeek: slot.dayOfWeek,
      periodIndex: slot.periodIndex,
      periodLabel: meta?.label ?? `P${slot.periodIndex}`,
      startTime: meta?.start ?? "",
      endTime: meta?.end ?? "",
      subjectCode: slot.subjectCode,
      subjectName: slot.subjectName,
      appliedSubstitute: slot.substitutedBy
        ? { id: slot.substitutedBy, name: teachers.find((t) => t.id === slot.substitutedBy)?.fullName ?? "—" }
        : null,
      candidates,
    };
  });
}

export function applySubstitution(input: {
  classId: string;
  dayOfWeek: DayOfWeek;
  periodIndex: number;
  substituteTeacherId: string;
}): { ok: boolean; reason?: string } {
  const slot = STORE.get(key(input.classId, input.dayOfWeek, input.periodIndex));
  if (!slot) return { ok: false, reason: "Slot not found" };
  if (input.substituteTeacherId === slot.teacherId) {
    return { ok: false, reason: "Substitute is the same as the assigned teacher" };
  }
  // Verify the substitute is actually free at that time.
  for (const s of STORE.values()) {
    if (
      s.dayOfWeek === input.dayOfWeek &&
      s.periodIndex === input.periodIndex &&
      s.teacherId === input.substituteTeacherId &&
      !(s.classId === input.classId && s.substitutedBy === input.substituteTeacherId)
    ) {
      return { ok: false, reason: "Substitute already busy at this time" };
    }
  }
  STORE.set(key(input.classId, input.dayOfWeek, input.periodIndex), {
    ...slot,
    substitutedBy: input.substituteTeacherId,
  });
  return { ok: true };
}

export function clearSubstitution(classId: string, day: DayOfWeek, periodIndex: number): boolean {
  const slot = STORE.get(key(classId, day, periodIndex));
  if (!slot) return false;
  STORE.set(key(classId, day, periodIndex), { ...slot, substitutedBy: null });
  return true;
}
