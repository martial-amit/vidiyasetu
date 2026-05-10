"use server";

import { revalidatePath } from "next/cache";
import {
  createHomework as createHomeworkMock,
  listHomeworkForStudent,
  listHomeworkForTeacher,
  markSubmissionDone,
  type CreateHomeworkInput,
} from "@/lib/homework-store";
import { listStudents } from "@/lib/mock-store";
import { enqueue, isAutoTriggerEnabled } from "@/lib/whatsapp";

function tinyDelay(ms = 280) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 200));
}

export async function createHomeworkAction(
  input: CreateHomeworkInput & { sendWhatsApp?: boolean }
) {
  await tinyDelay();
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

export async function markHomeworkDone(homeworkId: string, studentId: string) {
  await tinyDelay(150);
  const sub = markSubmissionDone(homeworkId, studentId);
  revalidatePath("/dashboard/parent/homework");
  return sub;
}

export async function loadTeacherHomework() {
  return listHomeworkForTeacher();
}

export async function loadParentHomework(studentId: string) {
  return listHomeworkForStudent(studentId);
}
