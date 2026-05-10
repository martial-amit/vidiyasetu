"use server";

import { revalidatePath } from "next/cache";
import {
  applySubstitution as applySubstitutionMock,
  buildSubstitutionPlan,
  clearSlot as clearSlotMock,
  clearSubstitution as clearSubstitutionMock,
  copyTimetable as copyTimetableMock,
  setSlot as setSlotMock,
  type DayOfWeek,
  type SetSlotInput,
} from "@/lib/timetable-store";

export async function setTimetableSlot(input: SetSlotInput) {
  const result = setSlotMock(input);
  revalidatePath("/dashboard/admin/timetable");
  revalidatePath("/dashboard/teacher/timetable");
  revalidatePath("/dashboard/parent/timetable");
  return result;
}

export async function clearTimetableSlot(classId: string, dayOfWeek: SetSlotInput["dayOfWeek"], periodIndex: number) {
  const ok = clearSlotMock(classId, dayOfWeek, periodIndex);
  revalidatePath("/dashboard/admin/timetable");
  return { ok };
}

export async function copyClassTimetable(input: { fromClassId: string; toClassId: string }) {
  const r = copyTimetableMock(input.fromClassId, input.toClassId);
  revalidatePath("/dashboard/admin/timetable");
  return r;
}

export async function loadSubstitutionPlan(input: { teacherId: string; dayOfWeek: DayOfWeek }) {
  return buildSubstitutionPlan(input.teacherId, input.dayOfWeek);
}

export async function applySubstitution(input: {
  classId: string;
  dayOfWeek: DayOfWeek;
  periodIndex: number;
  substituteTeacherId: string;
}) {
  const r = applySubstitutionMock(input);
  revalidatePath("/dashboard/admin/timetable");
  revalidatePath("/dashboard/admin/timetable/substitutes");
  revalidatePath("/dashboard/teacher/timetable");
  return r;
}

export async function clearSubstitution(input: { classId: string; dayOfWeek: DayOfWeek; periodIndex: number }) {
  const ok = clearSubstitutionMock(input.classId, input.dayOfWeek, input.periodIndex);
  revalidatePath("/dashboard/admin/timetable/substitutes");
  return { ok };
}
