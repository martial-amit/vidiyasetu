/**
 * In-memory exams + results store. Keeps the demo end-to-end (create exam,
 * enter marks, publish, parent sees report card) without DB.
 */
import { listClasses, listStudents, listSubjects } from "./mock-store";

export type ExamType = "UNIT" | "MID_TERM" | "FINAL";
export type ExamStatus = "DRAFT" | "GRADING" | "PUBLISHED";

export interface ExamSubjectDTO {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  date: string | null;
  maxMarks: number;
  passMarks: number;
}

export interface ExamDTO {
  id: string;
  name: string;
  type: ExamType;
  classId: string;
  className: string;
  startDate: string;
  endDate: string;
  status: ExamStatus;
  subjects: ExamSubjectDTO[];
  createdAt: string;
}

export interface ExamResultRow {
  examId: string;
  studentId: string;
  studentName: string;
  rollNo: string | null;
  marks: Record<string, number | "AB">; // subjectId → marks or "AB"
}

const EXAMS: ExamDTO[] = [];
const RESULTS: ExamResultRow[] = [];

const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

(function bootstrap() {
  const classes = listClasses();
  const subjects = listSubjects();
  for (const cls of classes) {
    const exam: ExamDTO = {
      id: id("exam"),
      name: "Mid-term Exam",
      type: "MID_TERM",
      classId: cls.id,
      className: cls.name,
      startDate: addDays(-21),
      endDate: addDays(-14),
      status: "PUBLISHED",
      subjects: [],
      createdAt: addDays(-30),
    };
    const subjectCodes =
      cls.grade <= 9
        ? ["ENG", "HIN", "MATH", "SCI", "SST"]
        : ["ENG", "MATH", "PHY", "CHEM", "BIO"];
    exam.subjects = subjectCodes
      .map((code) => subjects.find((s) => s.code === code)!)
      .filter(Boolean)
      .map((s) => ({
        id: id("es"),
        subjectId: s.id,
        subjectCode: s.code,
        subjectName: s.name,
        date: addDays(-20 + Math.floor(Math.random() * 6)),
        maxMarks: 100,
        passMarks: 33,
      }));
    EXAMS.push(exam);

    const students = listStudents({ pageSize: 5000 }).rows.filter((s) => s.classId === cls.id);
    let rng = exam.id.length * 7;
    const next = () => ((rng = (rng * 9301 + 49297) % 233280) / 233280);
    for (const st of students) {
      const marks: ExamResultRow["marks"] = {};
      for (const es of exam.subjects) {
        const r = next();
        marks[es.subjectId] = r < 0.04 ? "AB" : Math.max(28, Math.min(99, Math.floor(45 + next() * 55)));
      }
      RESULTS.push({ examId: exam.id, studentId: st.id, studentName: st.fullName, rollNo: st.rollNo, marks });
    }
  }

  // Add an upcoming exam with no marks yet for the "Enter Marks" prompt
  const upcomingClass = classes[0]!;
  const upSubjects = ["MATH", "ENG", "SCI"]
    .map((c) => subjects.find((s) => s.code === c)!)
    .filter(Boolean);
  const upExam: ExamDTO = {
    id: id("exam"),
    name: "Unit Test 3",
    type: "UNIT",
    classId: upcomingClass.id,
    className: upcomingClass.name,
    startDate: addDays(-3),
    endDate: addDays(-1),
    status: "GRADING",
    subjects: upSubjects.map((s) => ({
      id: id("es"),
      subjectId: s.id,
      subjectCode: s.code,
      subjectName: s.name,
      date: addDays(-2),
      maxMarks: 50,
      passMarks: 17,
    })),
    createdAt: addDays(-10),
  };
  EXAMS.push(upExam);
  const upStudents = listStudents({ pageSize: 5000 }).rows.filter((s) => s.classId === upcomingClass.id);
  for (const st of upStudents) {
    const marks: ExamResultRow["marks"] = {};
    RESULTS.push({ examId: upExam.id, studentId: st.id, studentName: st.fullName, rollNo: st.rollNo, marks });
  }
})();

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

// ----- Selectors --------------------------------------------------------

export function listExams(): ExamDTO[] {
  return EXAMS.slice().sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export function getExam(idArg: string): ExamDTO | null {
  return EXAMS.find((e) => e.id === idArg) ?? null;
}

export function listResultsForExam(examId: string): ExamResultRow[] {
  return RESULTS.filter((r) => r.examId === examId);
}

export function listResultsForStudent(studentId: string) {
  const rows = RESULTS.filter((r) => r.studentId === studentId);
  return rows
    .map((r) => {
      const exam = EXAMS.find((e) => e.id === r.examId);
      if (!exam) return null;
      const summary = computeStudentSummary(exam, r);
      return { exam, row: r, summary };
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((a, b) => b.exam.endDate.localeCompare(a.exam.endDate));
}

export function computeStudentSummary(exam: ExamDTO, row: ExamResultRow) {
  const subjectMarks = exam.subjects.map((es) => {
    const m = row.marks[es.subjectId];
    if (m === "AB") return { subjectId: es.subjectId, code: es.subjectCode, name: es.subjectName, marks: 0, max: es.maxMarks, pct: 0, status: "AB" as const, pass: false };
    const marks = typeof m === "number" ? m : 0;
    const pct = es.maxMarks ? Math.round((marks / es.maxMarks) * 100) : 0;
    return {
      subjectId: es.subjectId,
      code: es.subjectCode,
      name: es.subjectName,
      marks,
      max: es.maxMarks,
      pct,
      status: "OK" as const,
      pass: marks >= es.passMarks,
    };
  });
  const total = subjectMarks.reduce((s, x) => s + x.marks, 0);
  const max = exam.subjects.reduce((s, x) => s + x.maxMarks, 0);
  const pct = max ? Math.round((total / max) * 100) : 0;
  const grade =
    pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 50 ? "C" : pct >= 33 ? "D" : "F";
  return { subjectMarks, total, max, pct, grade };
}

export function classRanksForExam(examId: string): { studentId: string; rank: number; pct: number }[] {
  const exam = getExam(examId);
  if (!exam) return [];
  const rows = listResultsForExam(examId);
  const scored = rows.map((r) => {
    const s = computeStudentSummary(exam, r);
    return { studentId: r.studentId, pct: s.pct };
  });
  scored.sort((a, b) => b.pct - a.pct);
  return scored.map((s, i) => ({ studentId: s.studentId, rank: i + 1, pct: s.pct }));
}

// ----- Mutations --------------------------------------------------------

export interface CreateExamInput {
  name: string;
  type: ExamType;
  classId: string;
  startDate: string;
  endDate: string;
  subjects: { subjectId: string; date?: string | null; maxMarks: number; passMarks: number }[];
}

export function createExam(input: CreateExamInput): ExamDTO {
  const cls = listClasses().find((c) => c.id === input.classId);
  const subjects = listSubjects();
  if (!cls) throw new Error("Invalid class");
  const exam: ExamDTO = {
    id: id("exam"),
    name: input.name,
    type: input.type,
    classId: cls.id,
    className: cls.name,
    startDate: input.startDate,
    endDate: input.endDate,
    status: "DRAFT",
    subjects: input.subjects.map((s) => {
      const subj = subjects.find((x) => x.id === s.subjectId)!;
      return {
        id: id("es"),
        subjectId: s.subjectId,
        subjectCode: subj.code,
        subjectName: subj.name,
        date: s.date ?? null,
        maxMarks: s.maxMarks,
        passMarks: s.passMarks,
      };
    }),
    createdAt: new Date().toISOString(),
  };
  EXAMS.unshift(exam);

  // Seed result rows so teachers can begin entering marks
  const students = listStudents({ pageSize: 5000 }).rows.filter((s) => s.classId === cls.id);
  for (const st of students) {
    RESULTS.push({ examId: exam.id, studentId: st.id, studentName: st.fullName, rollNo: st.rollNo, marks: {} });
  }
  return exam;
}

export function setExamStatus(examId: string, status: ExamStatus): ExamDTO | null {
  const e = getExam(examId);
  if (!e) return null;
  e.status = status;
  return e;
}

export function saveMarks(input: { examId: string; rows: { studentId: string; marks: Record<string, number | "AB"> }[] }) {
  const map = new Map(input.rows.map((r) => [r.studentId, r.marks]));
  for (const r of RESULTS) {
    if (r.examId !== input.examId) continue;
    const next = map.get(r.studentId);
    if (next) r.marks = { ...r.marks, ...next };
  }
  const exam = getExam(input.examId);
  if (exam && exam.status === "DRAFT") exam.status = "GRADING";
  return { ok: true };
}

export function publishExam(examId: string): ExamDTO | null {
  const e = getExam(examId);
  if (!e) return null;
  e.status = "PUBLISHED";
  return e;
}
