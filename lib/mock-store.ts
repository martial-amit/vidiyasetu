/**
 * In-memory mock store — the source of truth for the dashboard while no
 * Postgres is wired up. Mirrors the prisma/seed.ts data so the UI feels real
 * out of the box.
 *
 * Mutations here happen in module-level state, which means data persists for
 * the lifetime of the dev server. When `features.database` flips on, the
 * server actions should branch to Prisma instead of touching this module.
 */
import { cache } from "react";
import type {
  ClassDTO,
  ParentDTO,
  StudentDTO,
  SubjectDTO,
  TeacherDTO,
  StudentInput,
  ClassInput,
  TeacherInput,
} from "./domain";

const dicebear = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

const FIRST_M = ["Aarav", "Vihaan", "Rohan", "Kabir", "Ishaan", "Arjun", "Reyansh", "Yuvraj", "Krishna", "Aditya", "Harsh", "Shaurya"];
const FIRST_F = ["Aanya", "Diya", "Saanvi", "Myra", "Anika", "Ishita", "Riya", "Pari", "Aadhya", "Navya", "Meera", "Tanvi"];
const SUR = ["Sharma", "Verma", "Singh", "Gupta", "Aggarwal", "Kapoor", "Bansal", "Bedi", "Chawla", "Khanna", "Mehra", "Sandhu", "Sahni", "Sethi"];

let SEED = 42;
const rand = () => {
  SEED = (SEED * 9301 + 49297) % 233280;
  return SEED / 233280;
};
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)]!;
// Deterministic IDs: server (server actions / SSR) and client (React Query
// cache) bundle the same module independently, so Math.random() would produce
// different IDs in each runtime, breaking server actions that look records up
// by ID. A counter keeps both runtimes in lockstep.
let _idCounter = 0;
const id = (p: string) => `${p}_${(++_idCounter).toString(36).padStart(6, "0")}`;

// ---------- subjects -----------------------------------------------------

const SUBJECT_DEFS: SubjectDTO[] = [
  { id: "subj_eng", code: "ENG", name: "English" },
  { id: "subj_hin", code: "HIN", name: "Hindi" },
  { id: "subj_math", code: "MATH", name: "Mathematics" },
  { id: "subj_sci", code: "SCI", name: "Science" },
  { id: "subj_sst", code: "SST", name: "Social Studies" },
  { id: "subj_phy", code: "PHY", name: "Physics" },
  { id: "subj_chem", code: "CHEM", name: "Chemistry" },
  { id: "subj_bio", code: "BIO", name: "Biology" },
  { id: "subj_cs", code: "CS", name: "Computer Science" },
  { id: "subj_pe", code: "PE", name: "Physical Education" },
];
const subjectsBySetMap: Record<string, string[]> = {
  lower: ["subj_eng", "subj_hin", "subj_math", "subj_sci", "subj_sst", "subj_cs", "subj_pe"],
  higher: ["subj_eng", "subj_math", "subj_phy", "subj_chem", "subj_bio", "subj_cs", "subj_pe"],
};
const subjectsForGrade = (grade: number) =>
  (grade <= 9 ? subjectsBySetMap.lower : subjectsBySetMap.higher).map((sid) =>
    SUBJECT_DEFS.find((s) => s.id === sid)!
  );

// ---------- teachers (4) ------------------------------------------------

const TEACHER_DEFS = [
  { firstName: "Sunita", lastName: "Sharma", phone: "9876500001", designation: "Senior Teacher", qualification: "M.Sc. Mathematics, B.Ed", subjectCodes: ["MATH", "PHY"] },
  { firstName: "Ramesh", lastName: "Verma", phone: "9876500002", designation: "Teacher", qualification: "M.A., B.Ed", subjectCodes: ["ENG", "HIN"] },
  { firstName: "Anjali", lastName: "Kapoor", phone: "9876500003", designation: "HOD Science", qualification: "M.Sc. Biology, B.Ed", subjectCodes: ["SCI", "BIO", "CHEM"] },
  { firstName: "Vikram", lastName: "Singh", phone: "9876500004", designation: "Teacher", qualification: "MCA, B.Ed", subjectCodes: ["CS", "SST", "PE"] },
];

const teachers: TeacherDTO[] = TEACHER_DEFS.map((t, i) => ({
  id: `tch_${i + 1}`,
  userId: `usr_t_${i + 1}`,
  firstName: t.firstName,
  lastName: t.lastName,
  fullName: `${t.firstName} ${t.lastName}`,
  email: `${t.firstName.toLowerCase()}.${t.lastName.toLowerCase()}@davludhiana.example`,
  phone: t.phone,
  avatarUrl: dicebear(`teacher-${t.firstName}`),
  employeeId: `EMP${String(101 + i).padStart(3, "0")}`,
  designation: t.designation,
  qualification: t.qualification,
  joinedAt: new Date(`${2018 + i}-06-15`).toISOString(),
  subjects: t.subjectCodes
    .map((c) => SUBJECT_DEFS.find((s) => s.code === c)!)
    .filter(Boolean),
  classes: [], // filled below
  homeworkCount: 14 + Math.floor(rand() * 30),
  attendanceMarkedCount: 60 + Math.floor(rand() * 80),
}));

// ---------- classes (5) -------------------------------------------------

const CLASS_DEFS = [
  { name: "Class 8 - A", grade: 8, section: "A", teacherIdx: 0 },
  { name: "Class 9 - A", grade: 9, section: "A", teacherIdx: 1 },
  { name: "Class 10 - A", grade: 10, section: "A", teacherIdx: 2 },
  { name: "Class 10 - B", grade: 10, section: "B", teacherIdx: 3 },
  { name: "Class 11 - A", grade: 11, section: "A", teacherIdx: 0 },
];

const classes: ClassDTO[] = CLASS_DEFS.map((c, i) => {
  const t = teachers[c.teacherIdx]!;
  return {
    id: `cls_${i + 1}`,
    name: c.name,
    grade: c.grade,
    section: c.section,
    classTeacherId: t.id,
    classTeacherName: t.fullName,
    classTeacherAvatar: t.avatarUrl,
    studentCount: 0, // filled later
    subjects: subjectsForGrade(c.grade),
    createdAt: new Date(2025, 3, 1 + i).toISOString(),
  };
});

// Link teachers↔classes
classes.forEach((cls) => {
  if (cls.classTeacherId) {
    const t = teachers.find((tt) => tt.id === cls.classTeacherId)!;
    t.classes.push({ id: cls.id, name: cls.name, isClassTeacher: true });
  }
  // Also assign all teachers whose subjects are taught in this class to teach it
  cls.subjects.forEach((subj) => {
    teachers.forEach((tt) => {
      if (tt.subjects.some((s) => s.id === subj.id) && !tt.classes.some((c) => c.id === cls.id)) {
        tt.classes.push({ id: cls.id, name: cls.name, isClassTeacher: false });
      }
    });
  });
});

// ---------- students (30) ----------------------------------------------

const ADDRESSES = ["Model Town", "Sarabha Nagar", "Civil Lines", "BRS Nagar", "Punjabi Bagh"];

const students: StudentDTO[] = (() => {
  const out: StudentDTO[] = [];
  let admCounter = 1001;
  for (let s = 0; s < 30; s++) {
    const cls = classes[s % classes.length]!;
    const isMale = s % 2 === 0;
    const first = pick(isMale ? FIRST_M : FIRST_F);
    const last = pick(SUR);
    const fullName = `${first} ${last}`;
    const admissionNo = `DAV${admCounter++}`;
    const dob = new Date(2010 + (cls.grade - 8), (s * 17) % 12, ((s * 7) % 28) + 1);
    const father: ParentDTO = {
      id: id("usr_p"),
      name: `${pick(FIRST_M)} ${last}`,
      phone: `98765${String(20000 + s).slice(-5)}`,
      relation: "FATHER",
      isPrimary: true,
    };
    const parents: ParentDTO[] = [father];
    if (s % 2 === 0) {
      parents.push({
        id: id("usr_p"),
        name: `${pick(FIRST_F)} ${last}`,
        phone: `98765${String(30000 + s).slice(-5)}`,
        relation: "MOTHER",
        isPrimary: false,
      });
    }
    out.push({
      id: `stu_${admissionNo}`,
      admissionNo,
      rollNo: String(Math.floor(s / 5) + 1).padStart(2, "0"),
      firstName: first,
      lastName: last,
      fullName,
      classId: cls.id,
      className: cls.name,
      classGrade: cls.grade,
      classSection: cls.section,
      gender: isMale ? "MALE" : "FEMALE",
      dob: dob.toISOString(),
      bloodGroup: pick(["O+", "A+", "B+", "AB+", "O-"]),
      avatarUrl: dicebear(`student-${admissionNo}`),
      phone: null,
      address: `H. No. ${100 + s}, ${pick(ADDRESSES)}, Ludhiana`,
      status: s % 17 === 0 ? "inactive" : "active",
      joinedAt: new Date(2024, 3, 1 + (s % 30)).toISOString(),
      parents,
      attendancePct: Math.max(72, Math.min(100, Math.round(85 + rand() * 15))),
      feeStatus: (() => {
        const r = rand();
        return r < 0.6 ? "paid" : r < 0.85 ? "pending" : r < 0.95 ? "partial" : "overdue";
      })(),
      lastMarksPct: Math.max(50, Math.min(98, Math.round(70 + rand() * 28))),
    });
  }
  return out;
})();

classes.forEach((c) => {
  c.studentCount = students.filter((s) => s.classId === c.id).length;
});

// ---------- selectors ---------------------------------------------------
//
// `cache()` dedupes within a single React server request. If page.tsx and a
// nested Server Component both call `listStudents()`, the work runs once.
// Safe here because the data is mutated only by server actions, which trigger
// `revalidatePath` and start a fresh request anyway.

export const listSubjects = cache((): SubjectDTO[] => {
  return SUBJECT_DEFS.slice();
});

export const listClasses = cache((): ClassDTO[] => {
  return classes
    .slice()
    .sort((a, b) => a.grade - b.grade || a.section.localeCompare(b.section));
});

export function getClass(id: string): ClassDTO | null {
  return classes.find((c) => c.id === id) ?? null;
}

export const listTeachers = cache((): TeacherDTO[] => {
  return teachers.slice().sort((a, b) => a.fullName.localeCompare(b.fullName));
});

export function getTeacher(id: string): TeacherDTO | null {
  return teachers.find((t) => t.id === id) ?? null;
}

export interface ListStudentsOpts {
  query?: string;
  classId?: string | "all";
  status?: Status | "all";
  page?: number;
  pageSize?: number;
  sortKey?: "name" | "admissionNo" | "attendancePct" | "lastMarksPct";
  sortDir?: "asc" | "desc";
}

export type Status = "active" | "inactive";

export function listStudents(opts: ListStudentsOpts = {}): {
  rows: StudentDTO[];
  total: number;
  totalActive: number;
  totalInactive: number;
} {
  const q = opts.query?.trim().toLowerCase() ?? "";
  let rows = students.slice();
  if (q) {
    rows = rows.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        (s.rollNo ?? "").toLowerCase().includes(q) ||
        s.parents.some((p) => p.name.toLowerCase().includes(q) || p.phone.includes(q))
    );
  }
  if (opts.classId && opts.classId !== "all") rows = rows.filter((s) => s.classId === opts.classId);
  if (opts.status && opts.status !== "all") rows = rows.filter((s) => s.status === opts.status);

  const sortKey = opts.sortKey ?? "name";
  const dir = opts.sortDir === "desc" ? -1 : 1;
  rows.sort((a, b) => {
    if (sortKey === "name") return dir * a.fullName.localeCompare(b.fullName);
    if (sortKey === "admissionNo") return dir * a.admissionNo.localeCompare(b.admissionNo);
    if (sortKey === "attendancePct") return dir * (a.attendancePct - b.attendancePct);
    return dir * (a.lastMarksPct - b.lastMarksPct);
  });

  const total = rows.length;
  const totalActive = students.filter((s) => s.status === "active").length;
  const totalInactive = students.length - totalActive;

  if (opts.pageSize) {
    const page = opts.page ?? 1;
    rows = rows.slice((page - 1) * opts.pageSize, page * opts.pageSize);
  }
  return { rows, total, totalActive, totalInactive };
}

export function getStudent(id: string): StudentDTO | null {
  return students.find((s) => s.id === id) ?? null;
}

// ---------- mutations ---------------------------------------------------

export function nextAdmissionNo(): string {
  const max = students
    .map((s) => parseInt(s.admissionNo.replace(/\D/g, ""), 10))
    .filter((n) => !Number.isNaN(n))
    .reduce((m, n) => Math.max(m, n), 1000);
  return `DAV${max + 1}`;
}

/** Strict typed errors so callers can show targeted validation UI. */
export class StudentValidationError extends Error {
  constructor(
    public code:
      | "MISSING_FIRST_NAME"
      | "MISSING_ADMISSION_NO"
      | "DUPLICATE_ADMISSION_NO"
      | "INVALID_PHONE"
      | "MISSING_PARENT",
    message: string,
    public detail?: { admissionNo?: string; phone?: string }
  ) {
    super(message);
    this.name = "StudentValidationError";
  }
}

/**
 * Normalise an Indian phone string to 10 digits. Accepts:
 *   "98765 43210", "+91 98765 43210", "098765-43210", "91-9876543210"
 * Returns null on bad input (caller decides whether to throw).
 */
export function normaliseIndianPhone(raw: string | null | undefined): string | null {
  if (raw == null) return null;
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  if (digits.length === 13 && digits.startsWith("091")) return digits.slice(3);
  return null;
}

function normaliseAdmissionNo(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function createStudent(input: StudentInput): StudentDTO {
  // Trim whitespace pre-validation so " Aarav " and "Aarav" don't both
  // sneak in as different students.
  const firstName = input.firstName?.trim() ?? "";
  const lastName = input.lastName?.trim() ?? "";
  const admissionNo = normaliseAdmissionNo(input.admissionNo ?? "");

  if (!firstName) {
    throw new StudentValidationError("MISSING_FIRST_NAME", "First name is required.");
  }
  if (!admissionNo) {
    throw new StudentValidationError("MISSING_ADMISSION_NO", "Admission number is required.");
  }
  if (students.some((s) => normaliseAdmissionNo(s.admissionNo) === admissionNo)) {
    throw new StudentValidationError(
      "DUPLICATE_ADMISSION_NO",
      `Admission number "${admissionNo}" is already taken.`,
      { admissionNo }
    );
  }
  if (!input.parents || input.parents.length === 0) {
    throw new StudentValidationError("MISSING_PARENT", "At least one parent contact is required.");
  }

  // Normalise + validate every parent phone. We accept blank phones for
  // a non-primary parent (e.g. mother who isn't reachable on a phone),
  // but if a phone is present it must be a real Indian number.
  const normalisedParents = input.parents.map((p) => {
    if (p.phone && p.phone.trim()) {
      const norm = normaliseIndianPhone(p.phone);
      if (!norm) {
        throw new StudentValidationError(
          "INVALID_PHONE",
          `Parent phone "${p.phone}" is not a valid 10-digit Indian number.`,
          { phone: p.phone }
        );
      }
      return { ...p, phone: norm, name: p.name?.trim() ?? "" };
    }
    return { ...p, phone: p.phone?.trim() ?? "", name: p.name?.trim() ?? "" };
  });
  // Guarantee exactly one primary parent — first parent if none flagged.
  const hasPrimary = normalisedParents.some((p) => p.isPrimary);
  if (!hasPrimary) normalisedParents[0]!.isPrimary = true;

  const cls = input.classId ? classes.find((c) => c.id === input.classId) ?? null : null;
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const newStudent: StudentDTO = {
    id: id("stu"),
    admissionNo,
    rollNo: input.rollNo?.trim() || null,
    firstName,
    lastName: lastName || null,
    fullName,
    classId: cls?.id ?? null,
    className: cls?.name ?? null,
    classGrade: cls?.grade ?? null,
    classSection: cls?.section ?? null,
    gender: input.gender ?? null,
    dob: input.dob ?? null,
    bloodGroup: input.bloodGroup ?? null,
    avatarUrl: input.avatarUrl ?? dicebear(`student-${admissionNo}`),
    phone: input.phone ? normaliseIndianPhone(input.phone) ?? null : null,
    address: input.address?.trim() || null,
    status: "active",
    joinedAt: input.joinedAt ?? new Date().toISOString(),
    parents: normalisedParents.map((p) => ({
      id: id("usr_p"),
      name: p.name,
      phone: p.phone,
      relation: p.relation,
      isPrimary: p.isPrimary ?? false,
    })),
    attendancePct: 100,
    feeStatus: "pending",
    lastMarksPct: 0,
  };
  students.unshift(newStudent);
  if (cls) cls.studentCount += 1;
  return newStudent;
}

export function updateStudent(idArg: string, patch: Partial<StudentInput>): StudentDTO | null {
  const idx = students.findIndex((s) => s.id === idArg);
  if (idx === -1) return null;
  const prev = students[idx]!;
  const firstName = patch.firstName?.trim() ?? prev.firstName;
  const lastName = patch.lastName?.trim() ?? prev.lastName ?? "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

  // When classId changes, refresh the denormalised className / classGrade /
  // classSection too — otherwise the student card shows the old class label
  // until the page is refreshed and the cache is invalidated.
  const nextClassId = patch.classId !== undefined ? patch.classId : prev.classId;
  const cls = nextClassId ? classes.find((c) => c.id === nextClassId) ?? null : null;
  if (prev.classId && prev.classId !== nextClassId) {
    const oldCls = classes.find((c) => c.id === prev.classId);
    if (oldCls) oldCls.studentCount = Math.max(0, oldCls.studentCount - 1);
  }
  if (cls && prev.classId !== cls.id) cls.studentCount += 1;

  // Phone is a passthrough until normalised; if patch supplies one we
  // re-normalise to keep the stored value canonical.
  const phoneRaw = patch.phone !== undefined ? patch.phone : prev.phone;
  const phone = phoneRaw ? normaliseIndianPhone(phoneRaw) : null;

  const next: StudentDTO = {
    ...prev,
    firstName,
    lastName: lastName || null,
    fullName,
    rollNo: patch.rollNo?.trim() ?? prev.rollNo,
    classId: cls?.id ?? null,
    className: cls?.name ?? null,
    classGrade: cls?.grade ?? null,
    classSection: cls?.section ?? null,
    gender: patch.gender ?? prev.gender,
    dob: patch.dob ?? prev.dob,
    bloodGroup: patch.bloodGroup ?? prev.bloodGroup,
    avatarUrl: patch.avatarUrl ?? prev.avatarUrl,
    phone,
    address: patch.address?.trim() ?? prev.address,
  };
  students[idx] = next;
  return next;
}

export function setStudentStatus(idArg: string, status: Status): StudentDTO | null {
  const s = students.find((s) => s.id === idArg);
  if (!s) return null;
  s.status = status;
  return s;
}

export function deleteStudent(idArg: string): boolean {
  const i = students.findIndex((s) => s.id === idArg);
  if (i === -1) return false;
  const removed = students[i]!;
  students.splice(i, 1);
  const cls = removed.classId ? classes.find((c) => c.id === removed.classId) : null;
  if (cls) cls.studentCount = Math.max(0, cls.studentCount - 1);
  return true;
}

export function restoreStudent(student: StudentDTO): void {
  if (students.find((s) => s.id === student.id)) return;
  students.unshift(student);
  const cls = student.classId ? classes.find((c) => c.id === student.classId) : null;
  if (cls) cls.studentCount += 1;
}

export interface BulkCreateResult {
  created: StudentDTO[];
  /** Per-row failures so the UI can show "5 imported, 2 had problems".
   *  Index matches the position in the input array. */
  failed: { rowIndex: number; admissionNo: string; reason: string; code: StudentValidationError["code"] | "UNKNOWN" }[];
}

export function bulkCreateStudents(rows: StudentInput[]): BulkCreateResult {
  const created: StudentDTO[] = [];
  const failed: BulkCreateResult["failed"] = [];

  // Detect duplicate admission numbers WITHIN the batch up-front. Two
  // rows pointing to "DAV1234" — only the first wins; the rest fail
  // with a clear reason.
  const seen = new Set<string>();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!;
    const key = (r.admissionNo ?? "").trim().toUpperCase();
    if (seen.has(key)) {
      failed.push({
        rowIndex: i,
        admissionNo: key,
        reason: `Duplicate admission no "${key}" appears earlier in this sheet.`,
        code: "DUPLICATE_ADMISSION_NO",
      });
      continue;
    }
    seen.add(key);

    try {
      created.push(createStudent(r));
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      const code = err instanceof StudentValidationError ? err.code : "UNKNOWN";
      failed.push({ rowIndex: i, admissionNo: key, reason, code });
    }
  }
  return { created, failed };
}

export function createClass(input: ClassInput): ClassDTO {
  const teach = input.classTeacherId ? teachers.find((t) => t.id === input.classTeacherId) ?? null : null;
  const newClass: ClassDTO = {
    id: id("cls"),
    name: input.name,
    grade: input.grade,
    section: input.section,
    classTeacherId: teach?.id ?? null,
    classTeacherName: teach?.fullName ?? null,
    classTeacherAvatar: teach?.avatarUrl ?? null,
    studentCount: 0,
    subjects: SUBJECT_DEFS.filter((s) => input.subjectIds.includes(s.id)),
    createdAt: new Date().toISOString(),
  };
  classes.push(newClass);
  if (teach) teach.classes.push({ id: newClass.id, name: newClass.name, isClassTeacher: true });
  return newClass;
}

export function deleteClass(idArg: string): boolean {
  const i = classes.findIndex((c) => c.id === idArg);
  if (i === -1) return false;
  classes.splice(i, 1);
  return true;
}

export function createTeacher(input: TeacherInput): TeacherDTO {
  const newTeacher: TeacherDTO = {
    id: id("tch"),
    userId: id("usr_t"),
    firstName: input.firstName,
    lastName: input.lastName ?? null,
    fullName: [input.firstName, input.lastName].filter(Boolean).join(" "),
    email: input.email ?? null,
    phone: input.phone,
    avatarUrl: input.avatarUrl ?? dicebear(`teacher-${input.firstName}-${Math.random()}`),
    employeeId: input.employeeId ?? `EMP${String(100 + teachers.length + 1).padStart(3, "0")}`,
    designation: input.designation ?? null,
    qualification: input.qualification ?? null,
    joinedAt: input.joinedAt ?? new Date().toISOString(),
    subjects: SUBJECT_DEFS.filter((s) => input.subjectIds.includes(s.id)),
    classes: classes
      .filter((c) => input.classIds.includes(c.id))
      .map((c) => ({ id: c.id, name: c.name, isClassTeacher: false })),
    homeworkCount: 0,
    attendanceMarkedCount: 0,
  };
  teachers.push(newTeacher);
  return newTeacher;
}

export function deleteTeacher(idArg: string): boolean {
  const i = teachers.findIndex((t) => t.id === idArg);
  if (i === -1) return false;
  teachers.splice(i, 1);
  return true;
}

// ---------- attendance heatmap mock ------------------------------------

export function studentAttendanceHeatmap(studentId: string, days = 90): { date: string; status: "P" | "A" | "L" | "H" | "S" }[] {
  // S = Sunday (school holiday), H = holiday, P/A/L
  const seedNum = studentId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  let rs = seedNum;
  const next = () => {
    rs = (rs * 9301 + 49297) % 233280;
    return rs / 233280;
  };
  const out: { date: string; status: "P" | "A" | "L" | "H" | "S" }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const isSunday = d.getDay() === 0;
    let s: "P" | "A" | "L" | "H" | "S";
    if (isSunday) s = "S";
    else {
      const r = next();
      s = r < 0.92 ? "P" : r < 0.97 ? "A" : "L";
    }
    out.push({ date: d.toISOString().slice(0, 10), status: s });
  }
  return out;
}
