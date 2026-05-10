/**
 * In-memory attendance store. Keyed by `${classId}:${dateISO}` →
 * `Map<studentId, AttendanceStatus>`. Persists for the dev server lifetime.
 *
 * Real implementation: Prisma `attendance.upsert` per student, or
 * `createMany({ skipDuplicates: true })` for the initial mark + an updateMany
 * for changes. Wrap in withTenant(schoolId, …) and you're done.
 */
import { listStudents } from "./mock-store";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY";

export interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  markedAt: string;
  markedById?: string | null;
}

export interface AttendanceSnapshot {
  classId: string;
  date: string; // YYYY-MM-DD
  records: AttendanceRecord[];
  markedById?: string | null;
  markedAt?: string | null;
  /** True when the snapshot has been saved at least once for this class+date. */
  locked: boolean;
}

const store = new Map<string, AttendanceSnapshot>();
/** Static daily roll-up so page renders consistently between requests. Cleared
 *  on saveAttendance so the dashboard reflects fresh marks. */
const DAILY_CACHE = new Map<string, { schoolPct: number; perClass: Map<string, number> }>();

const k = (classId: string, dateISO: string) => `${classId}:${dateISO}`;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Deterministic 0..1 hash so synthetic attendance is identical on SSR and client.
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Validates dateISO is YYYY-MM-DD, an actual calendar date, and not in
 * the future. Returns the same string for chaining; throws with a
 * caller-actionable message otherwise.
 */
export function assertAttendanceDate(dateISO: string): string {
  if (!DATE_RE.test(dateISO)) {
    throw new Error(`Invalid date format: "${dateISO}". Expected YYYY-MM-DD.`);
  }
  const parsed = new Date(`${dateISO}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== dateISO) {
    throw new Error(`Not a real calendar date: "${dateISO}".`);
  }
  if (dateISO > todayISO()) {
    throw new Error("Attendance can't be marked for a future date.");
  }
  return dateISO;
}

export function getAttendance(classId: string, dateISO: string): AttendanceSnapshot {
  if (!classId) throw new Error("classId is required.");
  if (!DATE_RE.test(dateISO)) {
    throw new Error(`Invalid date format: "${dateISO}". Expected YYYY-MM-DD.`);
  }
  const key = k(classId, dateISO);
  if (store.has(key)) return store.get(key)!;
  return { classId, date: dateISO, records: [], locked: false };
}

export interface SaveAttendanceResult {
  snapshot: AttendanceSnapshot;
  /** studentIds whose status flipped to ABSENT this save (used for
   *  idempotent absent-alerts so we don't WhatsApp the parent twice). */
  newlyAbsent: string[];
  /** studentIds we received but couldn't save (not in class, etc.) */
  rejected: string[];
}

export function saveAttendance(opts: {
  classId: string;
  dateISO: string;
  records: AttendanceRecord[];
  markedById?: string | null;
  /** When provided, records with studentIds outside this list are dropped */
  allowedStudentIds?: ReadonlyArray<string>;
}): SaveAttendanceResult {
  if (!opts.classId) throw new Error("classId is required.");
  assertAttendanceDate(opts.dateISO);

  const allowedSet = opts.allowedStudentIds ? new Set(opts.allowedStudentIds) : null;
  const validRecords: AttendanceRecord[] = [];
  const rejected: string[] = [];
  const seenStudent = new Set<string>();
  for (const r of opts.records) {
    if (seenStudent.has(r.studentId)) continue; // de-dupe within a single payload
    seenStudent.add(r.studentId);
    if (allowedSet && !allowedSet.has(r.studentId)) {
      rejected.push(r.studentId);
      continue;
    }
    validRecords.push({ ...r, markedAt: r.markedAt ?? new Date().toISOString() });
  }

  const prior = store.get(k(opts.classId, opts.dateISO));
  const priorAbsent = new Set(
    (prior?.records ?? []).filter((r) => r.status === "ABSENT").map((r) => r.studentId)
  );
  const newlyAbsent = validRecords
    .filter((r) => r.status === "ABSENT" && !priorAbsent.has(r.studentId))
    .map((r) => r.studentId);

  const snapshot: AttendanceSnapshot = {
    classId: opts.classId,
    date: opts.dateISO,
    records: validRecords,
    markedById: opts.markedById ?? null,
    markedAt: new Date().toISOString(),
    locked: true,
  };
  store.set(k(opts.classId, opts.dateISO), snapshot);

  // Invalidate the school-wide daily cache so the dashboard reflects this save.
  DAILY_CACHE.delete(opts.dateISO);

  return { snapshot, newlyAbsent, rejected };
}

// ----- Aggregate views (admin / parent) ----------------------------------

export function classDailySummary(classId: string, dateISO: string) {
  const snap = getAttendance(classId, dateISO);
  const totals = snap.records.reduce(
    (acc, r) => {
      acc.total++;
      if (r.status === "PRESENT") acc.present++;
      else if (r.status === "ABSENT") acc.absent++;
      else if (r.status === "LATE") acc.late++;
      else if (r.status === "HALF_DAY") acc.halfDay++;
      return acc;
    },
    { total: 0, present: 0, absent: 0, late: 0, halfDay: 0 }
  );
  const pct = totals.total ? Math.round((totals.present / totals.total) * 100) : 0;
  return { ...totals, pct, marked: snap.locked };
}

export function schoolDailySummary(dateISO: string) {
  // Compute across all classes by reading the mock-store student roster.
  const allStudents = listStudents({ pageSize: 5000 }).rows;
  const byClass = new Map<string, { total: number; present: number; absent: number; late: number }>();
  let totalStudents = 0;
  let totalPresent = 0;
  for (const s of allStudents) {
    if (!s.classId) continue;
    totalStudents++;
    if (!byClass.has(s.classId)) byClass.set(s.classId, { total: 0, present: 0, absent: 0, late: 0 });
    const b = byClass.get(s.classId)!;
    b.total++;
    const snap = store.get(k(s.classId, dateISO));
    const rec = snap?.records.find((r) => r.studentId === s.id);
    // Default to attendancePct-derived synthetic marks if not yet marked.
    // Deterministic seed so SSR and client agree (avoids hydration mismatch).
    const seed = hashSeed(`${dateISO}|${s.id}`);
    const status = rec?.status ?? (seed < s.attendancePct / 100 ? "PRESENT" : "ABSENT");
    if (status === "PRESENT") {
      totalPresent++;
      b.present++;
    } else if (status === "ABSENT") b.absent++;
    else if (status === "LATE") b.late++;
  }
  const pct = totalStudents ? Math.round((totalPresent / totalStudents) * 100) : 0;
  return { totalStudents, totalPresent, pct, byClass };
}

export function stableSchoolDaily(dateISO: string) {
  if (DAILY_CACHE.has(dateISO)) return DAILY_CACHE.get(dateISO)!;
  const v = schoolDailySummary(dateISO);
  const perClass = new Map<string, number>();
  v.byClass.forEach((b, classId) => {
    perClass.set(classId, b.total ? Math.round((b.present / b.total) * 100) : 0);
  });
  const cached = { schoolPct: v.pct, perClass };
  DAILY_CACHE.set(dateISO, cached);
  return cached;
}

export function trendingSchoolPct(days = 7): { date: string; pct: number }[] {
  const out: { date: string; pct: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    out.push({ date: iso, pct: stableSchoolDaily(iso).schoolPct });
  }
  return out;
}

export function classesNotMarkedToday(): string[] {
  const dateISO = todayISO();
  const allStudents = listStudents({ pageSize: 5000 }).rows;
  const classIds = Array.from(new Set(allStudents.map((s) => s.classId).filter(Boolean) as string[]));
  return classIds.filter((cid) => !store.has(k(cid, dateISO)));
}

// ----- Student attendance month grid (parent view) -----------------------

export type ParentDayStatus = "P" | "A" | "L" | "H" | "S" | "U"; // U = unrecorded
export interface ParentMonthDay {
  date: string;
  status: ParentDayStatus;
  isFuture: boolean;
}

export function studentMonth(studentId: string, year: number, month0: number): ParentMonthDay[] {
  const days: ParentMonthDay[] = [];
  const date = new Date(year, month0, 1);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Deterministic pseudo-random per student based on id char codes
  const seed = studentId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  let rs = seed;
  const rng = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);

  while (date.getMonth() === month0) {
    const cur = new Date(date);
    cur.setHours(0, 0, 0, 0);
    const isFuture = cur.getTime() > today.getTime();
    const isSunday = date.getDay() === 0;
    let status: ParentDayStatus;
    if (isFuture) status = "U";
    else if (isSunday) status = "S";
    else {
      const r = rng();
      status = r < 0.92 ? "P" : r < 0.97 ? "A" : "L";
    }
    days.push({ date: date.toISOString().slice(0, 10), status, isFuture });
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export function studentMonthSummary(days: ParentMonthDay[]) {
  const totals = days.reduce(
    (acc, d) => {
      if (d.status === "P") acc.P++;
      else if (d.status === "A") acc.A++;
      else if (d.status === "L") acc.L++;
      else if (d.status === "S" || d.status === "H") acc.off++;
      return acc;
    },
    { P: 0, A: 0, L: 0, off: 0 }
  );
  const working = totals.P + totals.A + totals.L;
  const pct = working ? Math.round((totals.P / working) * 100) : 0;
  return { ...totals, pct, working };
}
