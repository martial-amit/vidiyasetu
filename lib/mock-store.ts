/**
 * In-memory mock store — the source of truth for the dashboard while no
 * Postgres is wired up. Mirrors the prisma/seed.ts data so the UI feels real
 * out of the box.
 *
 * Mutations here happen in module-level state, which means data persists for
 * the lifetime of the dev server. When `features.database` flips on, the
 * server actions should branch to Prisma instead of touching this module.
 */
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
const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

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

export function listSubjects(): SubjectDTO[] {
  return SUBJECT_DEFS.slice();
}

export function listClasses(): ClassDTO[] {
  return classes
    .slice()
    .sort((a, b) => a.grade - b.grade || a.section.localeCompare(b.section));
}

export function getClass(id: string): ClassDTO | null {
  return classes.find((c) => c.id === id) ?? null;
}

export function listTeachers(): TeacherDTO[] {
  return teachers.slice().sort((a, b) => a.fullName.localeCompare(b.fullName));
}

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

export function createStudent(input: StudentInput): StudentDTO {
  const cls = input.classId ? classes.find((c) => c.id === input.classId) ?? null : null;
  const fullName = [input.firstName, input.lastName].filter(Boolean).join(" ").trim();
  const newStudent: StudentDTO = {
    id: id("stu"),
    admissionNo: input.admissionNo,
    rollNo: input.rollNo ?? null,
    firstName: input.firstName,
    lastName: input.lastName ?? null,
    fullName,
    classId: cls?.id ?? null,
    className: cls?.name ?? null,
    classGrade: cls?.grade ?? null,
    classSection: cls?.section ?? null,
    gender: input.gender ?? null,
    dob: input.dob ?? null,
    bloodGroup: input.bloodGroup ?? null,
    avatarUrl: input.avatarUrl ?? dicebear(`student-${input.admissionNo}`),
    phone: input.phone ?? null,
    address: input.address ?? null,
    status: "active",
    joinedAt: input.joinedAt ?? new Date().toISOString(),
    parents: input.parents.map((p) => ({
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
  const fullName = [
    patch.firstName ?? prev.firstName,
    patch.lastName ?? prev.lastName,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();
  const next: StudentDTO = {
    ...prev,
    firstName: patch.firstName ?? prev.firstName,
    lastName: patch.lastName ?? prev.lastName,
    fullName,
    rollNo: patch.rollNo ?? prev.rollNo,
    classId: patch.classId ?? prev.classId,
    gender: patch.gender ?? prev.gender,
    dob: patch.dob ?? prev.dob,
    bloodGroup: patch.bloodGroup ?? prev.bloodGroup,
    avatarUrl: patch.avatarUrl ?? prev.avatarUrl,
    phone: patch.phone ?? prev.phone,
    address: patch.address ?? prev.address,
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

export function bulkCreateStudents(rows: StudentInput[]): { created: StudentDTO[] } {
  const created = rows.map((r) => createStudent(r));
  return { created };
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
