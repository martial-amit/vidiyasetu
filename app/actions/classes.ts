"use server";

import { revalidatePath } from "next/cache";
import { createClass as createClassMock, deleteClass as deleteClassMock } from "@/lib/mock-store";
import type { ClassDTO, ClassInput } from "@/lib/domain";
import { features } from "@/lib/config";

function tinyDelay() {
  return new Promise<void>((r) => setTimeout(r, 320));
}

export async function createClass(input: ClassInput): Promise<ClassDTO> {
  await tinyDelay();
  if (!features.database) {
    const c = createClassMock(input);
    revalidatePath("/dashboard/admin/classes");
    return c;
  }
  throw new Error("DB path not implemented yet");
}

export async function deleteClass(id: string): Promise<{ ok: boolean }> {
  await tinyDelay();
  if (!features.database) {
    const ok = deleteClassMock(id);
    revalidatePath("/dashboard/admin/classes");
    return { ok };
  }
  throw new Error("DB path not implemented yet");
}
