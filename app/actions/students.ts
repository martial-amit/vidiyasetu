"use server";

import { revalidatePath } from "next/cache";
import {
  bulkCreateStudents as bulkCreate,
  createStudent as createStudentMock,
  deleteStudent as deleteStudentMock,
  restoreStudent,
  setStudentStatus,
  updateStudent as updateStudentMock,
} from "@/lib/mock-store";
import type { StudentDTO, StudentInput } from "@/lib/domain";
import { features } from "@/lib/config";

/**
 * Server actions for student CRUD. In demo mode (no DB) they touch the
 * in-memory mock store — which is enough for end-to-end UX testing.
 *
 * TODO(prod): branch on `features.database` to call Prisma via withTenant
 * once Postgres is configured.
 */

function tinyDelay() {
  // mimic real network latency so optimistic updates / loading states are visible
  return new Promise<void>((r) => setTimeout(r, 350 + Math.random() * 250));
}

export async function createStudent(input: StudentInput): Promise<StudentDTO> {
  await tinyDelay();
  if (!features.database) {
    const created = createStudentMock(input);
    revalidatePath("/dashboard/admin/students");
    revalidatePath("/dashboard/admin/classes");
    return created;
  }
  // TODO(prod): withTenant + db.student.create
  throw new Error("DB path not implemented yet");
}

export async function bulkCreateStudents(rows: StudentInput[]): Promise<{ count: number }> {
  await tinyDelay();
  if (!features.database) {
    const r = bulkCreate(rows);
    revalidatePath("/dashboard/admin/students");
    return { count: r.created.length };
  }
  throw new Error("DB path not implemented yet");
}

export async function updateStudent(id: string, patch: Partial<StudentInput>): Promise<StudentDTO | null> {
  await tinyDelay();
  if (!features.database) {
    const updated = updateStudentMock(id, patch);
    revalidatePath("/dashboard/admin/students");
    revalidatePath(`/dashboard/admin/students/${id}`);
    return updated;
  }
  throw new Error("DB path not implemented yet");
}

export async function toggleStudentStatus(id: string, status: "active" | "inactive"): Promise<StudentDTO | null> {
  await tinyDelay();
  if (!features.database) {
    const updated = setStudentStatus(id, status);
    revalidatePath("/dashboard/admin/students");
    revalidatePath(`/dashboard/admin/students/${id}`);
    return updated;
  }
  throw new Error("DB path not implemented yet");
}

export async function deleteStudent(id: string): Promise<{ ok: boolean }> {
  await tinyDelay();
  if (!features.database) {
    const ok = deleteStudentMock(id);
    revalidatePath("/dashboard/admin/students");
    return { ok };
  }
  throw new Error("DB path not implemented yet");
}

/** Used by toast "Undo" — re-inserts a previously deleted student. */
export async function restoreStudentAction(student: StudentDTO): Promise<{ ok: boolean }> {
  await tinyDelay();
  if (!features.database) {
    restoreStudent(student);
    revalidatePath("/dashboard/admin/students");
    return { ok: true };
  }
  throw new Error("DB path not implemented yet");
}
