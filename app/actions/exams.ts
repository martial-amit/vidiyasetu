"use server";

import { revalidatePath } from "next/cache";
import {
  classRanksForExam,
  computeStudentSummary,
  createExam as createExamMock,
  getExam,
  listExams,
  listResultsForExam,
  listResultsForStudent,
  publishExam as publishExamMock,
  saveMarks as saveMarksMock,
  type CreateExamInput,
} from "@/lib/exams-store";
import { listStudents } from "@/lib/mock-store";
import { enqueue, isAutoTriggerEnabled } from "@/lib/whatsapp";

function tinyDelay(ms = 280) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 200));
}

export async function createExamAction(input: CreateExamInput) {
  await tinyDelay();
  const exam = createExamMock(input);

  if (isAutoTriggerEnabled("exam_scheduled")) {
    const students = listStudents({ pageSize: 5000 }).rows.filter((s) => s.classId === input.classId);
    for (const s of students) {
      const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
      if (!primary) continue;
      enqueue({
        to: primary.phone,
        template: "exam_scheduled",
        variables: {
          studentName: s.fullName,
          examName: exam.name,
          startDate: exam.startDate,
        },
        category: "exams",
      });
    }
  }
  revalidatePath("/dashboard/admin/exams");
  return exam;
}

export async function listExamsAction() {
  return listExams();
}

export async function loadExamMarks(examId: string) {
  await tinyDelay(120);
  const exam = getExam(examId);
  if (!exam) return null;
  const rows = listResultsForExam(examId);
  return { exam, rows };
}

export async function saveMarksAction(input: {
  examId: string;
  rows: { studentId: string; marks: Record<string, number | "AB"> }[];
}) {
  await tinyDelay();
  saveMarksMock(input);
  revalidatePath("/dashboard/teacher/marks");
  revalidatePath("/dashboard/admin/exams");
  return { ok: true };
}

export async function publishExamAction(examId: string) {
  await tinyDelay(420);
  const exam = publishExamMock(examId);
  if (!exam) return null;
  if (isAutoTriggerEnabled("result_published")) {
    const ranks = classRanksForExam(examId);
    const rankByStudent = new Map(ranks.map((r) => [r.studentId, r]));
    const students = listStudents({ pageSize: 5000 }).rows.filter((s) => s.classId === exam.classId);
    const rows = listResultsForExam(examId);
    for (const s of students) {
      const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
      if (!primary) continue;
      const r = rows.find((x) => x.studentId === s.id);
      const summary = r ? computeStudentSummary(exam, r) : { pct: 0, grade: "—" };
      enqueue({
        to: primary.phone,
        template: "result_published",
        variables: {
          studentName: s.fullName,
          examName: exam.name,
          percentage: String(summary.pct),
          grade: summary.grade,
        },
        category: "exams",
      });
      void rankByStudent;
    }
  }
  revalidatePath("/dashboard/admin/exams");
  revalidatePath("/dashboard/parent/results");
  return exam;
}

export async function loadParentResults(studentId: string) {
  return listResultsForStudent(studentId);
}
