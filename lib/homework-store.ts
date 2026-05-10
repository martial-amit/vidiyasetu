/**
 * In-memory homework store. Per (classId × subjectId) homeworks with submission
 * markers. Keeps the parent-side flow snappy without a DB round-trip in demo.
 */
import { listClasses, listStudents, listSubjects } from "./mock-store";

export type HomeworkStatus = "ASSIGNED" | "SUBMITTED" | "LATE" | "MISSING";

export interface HomeworkDTO {
  id: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  teacherName: string;
  title: string;
  description: string;
  attachmentUrls: string[];
  dueDate: string; // ISO
  createdAt: string;
}

export interface HomeworkSubmissionDTO {
  homeworkId: string;
  studentId: string;
  status: HomeworkStatus;
  markedDoneAt: string | null;
  /** Photo of the completed work uploaded by parent. */
  submissionPhotoUrl?: string | null;
  /** Optional parent note attached with the photo. */
  submissionNote?: string | null;
  /** Teacher review of the submission. */
  teacherReview?: {
    status: "APPROVED" | "NEEDS_REWORK";
    comment?: string | null;
    reviewedAt: string;
    reviewerName: string;
  } | null;
}

const HW: HomeworkDTO[] = [];
const SUB: HomeworkSubmissionDTO[] = [];

const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

(function bootstrap() {
  const classes = listClasses();
  const subjects = listSubjects();
  const students = listStudents({ pageSize: 5000 }).rows;
  const seed: { sub: string; title: string; desc: string; offset: number }[] = [
    { sub: "MATH", title: "Linear Equations · Ex 3.2", desc: "Q1-Q12. Show all working.", offset: 1 },
    { sub: "ENG", title: "Essay · My Hero", desc: "250-300 words.", offset: 2 },
    { sub: "SCI", title: "Acids, Bases & Salts — read", desc: "Tomorrow class me MCQ test.", offset: 0 },
    { sub: "CS", title: "HTML practice", desc: "Build a profile page using basic tags.", offset: 3 },
    { sub: "PHY", title: "Numericals · Motion", desc: "NCERT Ch.8 Q1-Q8.", offset: 4 },
    { sub: "HIN", title: "Letter writing — Hindi", desc: "Mitra ko letter likhiye.", offset: 5 },
  ];
  let rs = 73;
  const next = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
  for (const cls of classes) {
    for (const s of seed) {
      const subj = subjects.find((x) => x.code === s.sub);
      if (!subj) continue;
      const teacherName = ["Sunita Sharma", "Ramesh Verma", "Anjali Kapoor", "Vikram Singh"][Math.floor(next() * 4)]!;
      const due = new Date();
      due.setDate(due.getDate() + s.offset);
      const hw: HomeworkDTO = {
        id: id("hw"),
        classId: cls.id,
        className: cls.name,
        subjectId: subj.id,
        subjectCode: subj.code,
        subjectName: subj.name,
        teacherName,
        title: s.title,
        description: s.desc,
        attachmentUrls: [],
        dueDate: due.toISOString(),
        createdAt: new Date(Date.now() - Math.floor(next() * 5) * 86400000).toISOString(),
      };
      HW.push(hw);
      // submission rows
      const classStudents = students.filter((st) => st.classId === cls.id);
      for (const st of classStudents) {
        const r = next();
        const status: HomeworkStatus =
          r < 0.55 ? "SUBMITTED" : r < 0.85 ? "ASSIGNED" : r < 0.95 ? "LATE" : "MISSING";
        SUB.push({
          homeworkId: hw.id,
          studentId: st.id,
          status,
          markedDoneAt: status === "SUBMITTED" ? hw.createdAt : null,
        });
      }
    }
  }
})();

// ----- Selectors --------------------------------------------------------

export function listHomeworkForTeacher(opts?: { classId?: string }) {
  const rows = opts?.classId ? HW.filter((h) => h.classId === opts.classId) : HW.slice();
  return rows
    .map((h) => {
      const subs = SUB.filter((s) => s.homeworkId === h.id);
      const submitted = subs.filter((s) => s.status === "SUBMITTED").length;
      return { ...h, total: subs.length, submitted };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function listHomeworkForStudent(studentId: string) {
  const today = new Date();
  return SUB.filter((s) => s.studentId === studentId)
    .map((sub) => {
      const hw = HW.find((h) => h.id === sub.homeworkId);
      if (!hw) return null;
      const due = new Date(hw.dueDate);
      const isOverdue = sub.status !== "SUBMITTED" && due < today;
      return {
        ...hw,
        status: isOverdue ? ("LATE" as HomeworkStatus) : sub.status,
        markedDoneAt: sub.markedDoneAt,
        submissionPhotoUrl: sub.submissionPhotoUrl ?? null,
        submissionNote: sub.submissionNote ?? null,
        teacherReview: sub.teacherReview ?? null,
      };
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
}

// ----- Mutations --------------------------------------------------------

export interface CreateHomeworkInput {
  classId: string;
  subjectId: string;
  title: string;
  description: string;
  attachmentUrls?: string[];
  dueDate: string;
  teacherName: string;
}

export function createHomework(input: CreateHomeworkInput): HomeworkDTO {
  const cls = listClasses().find((c) => c.id === input.classId);
  const subj = listSubjects().find((s) => s.id === input.subjectId);
  if (!cls || !subj) throw new Error("Invalid class or subject");

  const hw: HomeworkDTO = {
    id: id("hw"),
    classId: cls.id,
    className: cls.name,
    subjectId: subj.id,
    subjectCode: subj.code,
    subjectName: subj.name,
    teacherName: input.teacherName,
    title: input.title,
    description: input.description,
    attachmentUrls: input.attachmentUrls ?? [],
    dueDate: input.dueDate,
    createdAt: new Date().toISOString(),
  };
  HW.unshift(hw);

  // Auto-create submission rows for each student
  const students = listStudents({ pageSize: 5000 }).rows.filter((s) => s.classId === cls.id);
  for (const s of students) {
    SUB.push({ homeworkId: hw.id, studentId: s.id, status: "ASSIGNED", markedDoneAt: null });
  }
  return hw;
}

export function markSubmissionDone(
  homeworkId: string,
  studentId: string,
  opts?: { photoUrl?: string | null; note?: string | null }
): HomeworkSubmissionDTO | null {
  const sub = SUB.find((s) => s.homeworkId === homeworkId && s.studentId === studentId);
  if (!sub) return null;
  sub.status = "SUBMITTED";
  sub.markedDoneAt = new Date().toISOString();
  if (opts?.photoUrl !== undefined) sub.submissionPhotoUrl = opts.photoUrl;
  if (opts?.note !== undefined) sub.submissionNote = opts.note;
  // Submitting fresh wipes any prior teacher review (it's a new attempt).
  sub.teacherReview = null;
  return sub;
}

export function reviewSubmission(input: {
  homeworkId: string;
  studentId: string;
  status: "APPROVED" | "NEEDS_REWORK";
  comment?: string | null;
  reviewerName: string;
}): HomeworkSubmissionDTO | null {
  const sub = SUB.find((s) => s.homeworkId === input.homeworkId && s.studentId === input.studentId);
  if (!sub) return null;
  if (sub.status !== "SUBMITTED") return null;
  sub.teacherReview = {
    status: input.status,
    comment: input.comment ?? null,
    reviewedAt: new Date().toISOString(),
    reviewerName: input.reviewerName,
  };
  // If teacher asks for rework, flip status back so the parent sees it again.
  if (input.status === "NEEDS_REWORK") sub.status = "ASSIGNED";
  return sub;
}

export function listSubmissionsForHomework(homeworkId: string) {
  return SUB.filter((s) => s.homeworkId === homeworkId);
}

export function studentHomeworkSnapshot(studentId: string) {
  const today = new Date().toISOString().slice(0, 10);
  const list = listHomeworkForStudent(studentId);
  const dueToday = list.filter((h) => h.dueDate.slice(0, 10) === today && h.status !== "SUBMITTED");
  const overdue = list.filter((h) => h.status === "LATE");
  return { dueToday, overdue, total: list.length };
}
