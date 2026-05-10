"use server";

import { revalidatePath } from "next/cache";
import {
  bulkCreateStudents as bulkCreate,
  createStudent as createStudentMock,
  deleteStudent as deleteStudentMock,
  restoreStudent,
  setStudentStatus,
  StudentValidationError,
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

export type CreateStudentResult =
  | { ok: true; student: StudentDTO }
  | { ok: false; code: StudentValidationError["code"]; message: string };

export async function createStudent(input: StudentInput): Promise<CreateStudentResult> {
  if (!features.database) {
    try {
      const created = createStudentMock(input);
      revalidatePath("/dashboard/admin/students");
      revalidatePath("/dashboard/admin/classes");
      return { ok: true, student: created };
    } catch (err) {
      if (err instanceof StudentValidationError) {
        return { ok: false, code: err.code, message: err.message };
      }
      throw err;
    }
  }
  // TODO(prod): withTenant + db.student.create
  throw new Error("DB path not implemented yet");
}

export interface BulkCreateActionResult {
  count: number;
  failed: { rowIndex: number; admissionNo: string; reason: string }[];
}

export async function bulkCreateStudents(rows: StudentInput[]): Promise<BulkCreateActionResult> {
  if (!features.database) {
    if (rows.length > 2000) {
      throw new Error("Bulk import is capped at 2,000 rows per upload. Split your sheet and try again.");
    }
    const r = bulkCreate(rows);
    revalidatePath("/dashboard/admin/students");
    return {
      count: r.created.length,
      failed: r.failed.map((f) => ({ rowIndex: f.rowIndex, admissionNo: f.admissionNo, reason: f.reason })),
    };
  }
  throw new Error("DB path not implemented yet");
}

export async function updateStudent(id: string, patch: Partial<StudentInput>): Promise<StudentDTO | null> {
  if (!features.database) {
    const updated = updateStudentMock(id, patch);
    revalidatePath("/dashboard/admin/students");
    revalidatePath(`/dashboard/admin/students/${id}`);
    return updated;
  }
  throw new Error("DB path not implemented yet");
}

export async function toggleStudentStatus(id: string, status: "active" | "inactive"): Promise<StudentDTO | null> {
  if (!features.database) {
    const updated = setStudentStatus(id, status);
    revalidatePath("/dashboard/admin/students");
    revalidatePath(`/dashboard/admin/students/${id}`);
    return updated;
  }
  throw new Error("DB path not implemented yet");
}

export async function deleteStudent(id: string): Promise<{ ok: boolean }> {
  if (!features.database) {
    const ok = deleteStudentMock(id);
    revalidatePath("/dashboard/admin/students");
    return { ok };
  }
  throw new Error("DB path not implemented yet");
}

/** Used by toast "Undo" — re-inserts a previously deleted student. */
export async function restoreStudentAction(student: StudentDTO): Promise<{ ok: boolean }> {
  if (!features.database) {
    restoreStudent(student);
    revalidatePath("/dashboard/admin/students");
    return { ok: true };
  }
  throw new Error("DB path not implemented yet");
}
