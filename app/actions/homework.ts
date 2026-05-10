"use server";

import { revalidatePath } from "next/cache";
import {
  createHomework as createHomeworkMock,
  listHomeworkForStudent,
  listHomeworkForTeacher,
  listSubmissionsForHomework,
  markSubmissionDone,
  reviewSubmission,
  type CreateHomeworkInput,
} from "@/lib/homework-store";
import { getStudent, listStudents } from "@/lib/mock-store";
import { enqueue, isAutoTriggerEnabled } from "@/lib/whatsapp";

export async function createHomeworkAction(
  input: CreateHomeworkInput & { sendWhatsApp?: boolean }
) {
  const hw = createHomeworkMock(input);

  if (input.sendWhatsApp && isAutoTriggerEnabled("homework_new")) {
    const students = listStudents({ pageSize: 5000 }).rows.filter((s) => s.classId === input.classId);
    for (const s of students) {
      const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
      if (!primary) continue;
      enqueue({
        to: primary.phone,
        template: "homework_new",
        variables: {
          studentName: s.fullName,
          subject: hw.subjectName,
          title: hw.title,
          dueDate: hw.dueDate,
        },
        category: "homework",
      });
    }
  }

  revalidatePath("/dashboard/teacher/homework");
  revalidatePath("/dashboard/parent/homework");
  return hw;
}

export async function markHomeworkDone(
  homeworkId: string,
  studentId: string,
  opts?: { photoUrl?: string | null; note?: string | null }
) {
  const sub = markSubmissionDone(homeworkId, studentId, opts);
  // Notify the assigning teacher via WhatsApp queue (if auto-trigger enabled).
  if (sub && isAutoTriggerEnabled("homework_new")) {
    const stu = getStudent(studentId);
    if (stu) {
      enqueue({
        to: "9876500001", // teacher demo phone — wired to real teacher row in DB path
        template: "homework_new",
        variables: {
          studentName: stu.fullName,
          subject: "Homework",
          title: "Submission received",
          dueDate: new Date().toISOString(),
        },
        category: "homework",
      });
    }
  }
  revalidatePath("/dashboard/parent/homework");
  revalidatePath("/dashboard/teacher/homework");
  return sub;
}

export async function reviewHomeworkSubmission(input: {
  homeworkId: string;
  studentId: string;
  status: "APPROVED" | "NEEDS_REWORK";
  comment?: string;
  reviewerName: string;
}) {
  const sub = reviewSubmission({
    homeworkId: input.homeworkId,
    studentId: input.studentId,
    status: input.status,
    comment: input.comment ?? null,
    reviewerName: input.reviewerName,
  });
  revalidatePath("/dashboard/teacher/homework");
  revalidatePath("/dashboard/parent/homework");
  return sub;
}

export async function listHomeworkSubmissions(homeworkId: string) {
  const subs = listSubmissionsForHomework(homeworkId);
  return subs.map((s) => {
    const stu = getStudent(s.studentId);
    return {
      ...s,
      studentName: stu?.fullName ?? "Unknown",
      studentAvatar: stu?.avatarUrl ?? null,
    };
  });
}

export async function loadTeacherHomework() {
  return listHomeworkForTeacher();
}

export async function loadParentHomework(studentId: string) {
  return listHomeworkForStudent(studentId);
}
