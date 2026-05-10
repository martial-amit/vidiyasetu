"use server";

import { revalidatePath } from "next/cache";
import {
  clearSlot as clearSlotMock,
  copyTimetable as copyTimetableMock,
  setSlot as setSlotMock,
  type SetSlotInput,
} from "@/lib/timetable-store";

function tinyDelay(ms = 180) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 120));
}

export async function setTimetableSlot(input: SetSlotInput) {
  await tinyDelay();
  const result = setSlotMock(input);
  revalidatePath("/dashboard/admin/timetable");
  revalidatePath("/dashboard/teacher/timetable");
  revalidatePath("/dashboard/parent/timetable");
  return result;
}

export async function clearTimetableSlot(classId: string, dayOfWeek: SetSlotInput["dayOfWeek"], periodIndex: number) {
  await tinyDelay(100);
  const ok = clearSlotMock(classId, dayOfWeek, periodIndex);
  revalidatePath("/dashboard/admin/timetable");
  return { ok };
}

export async function copyClassTimetable(input: { fromClassId: string; toClassId: string }) {
  await tinyDelay(280);
  const r = copyTimetableMock(input.fromClassId, input.toClassId);
  revalidatePath("/dashboard/admin/timetable");
  return r;
}
