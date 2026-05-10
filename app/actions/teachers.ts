"use server";

import { revalidatePath } from "next/cache";
import { createTeacher as createTeacherMock, deleteTeacher as deleteTeacherMock } from "@/lib/mock-store";
import type { TeacherDTO, TeacherInput } from "@/lib/domain";
import { features } from "@/lib/config";

function tinyDelay() {
  return new Promise<void>((r) => setTimeout(r, 320));
}

export async function createTeacher(input: TeacherInput): Promise<TeacherDTO> {
  await tinyDelay();
  if (!features.database) {
    const t = createTeacherMock(input);
    revalidatePath("/dashboard/admin/teachers");
    return t;
  }
  throw new Error("DB path not implemented yet");
}

export async function deleteTeacher(id: string): Promise<{ ok: boolean }> {
  await tinyDelay();
  if (!features.database) {
    const ok = deleteTeacherMock(id);
    revalidatePath("/dashboard/admin/teachers");
    return { ok };
  }
  throw new Error("DB path not implemented yet");
}
