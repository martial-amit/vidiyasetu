"use server";

import { revalidatePath } from "next/cache";
import {
  type AdmissionFormInput,
  type AdmissionStage,
  markAppFeePaid as markAppFeePaidMock,
  moveApplicationStage as moveApplicationStageMock,
  scheduleInterview as scheduleInterviewMock,
  setApplicationNotes as setApplicationNotesMock,
  submitApplication as submitApplicationMock,
} from "@/lib/admissions-store";

function tinyDelay(ms = 180) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 120));
}

export async function submitAdmissionApplication(input: AdmissionFormInput) {
  await tinyDelay(420);
  const application = submitApplicationMock(input);
  revalidatePath("/dashboard/admin/admissions");
  return { id: application.id, applicationNo: application.applicationNo, token: application.token };
}

export async function markAdmissionFeePaid(applicationId: string) {
  await tinyDelay(280);
  const ref = `pay_demo_${Math.random().toString(36).slice(2, 14)}`;
  const app = markAppFeePaidMock(applicationId, ref);
  revalidatePath("/dashboard/admin/admissions");
  return app;
}

export async function moveAdmissionStage(input: { id: string; stage: AdmissionStage; note?: string }) {
  await tinyDelay(220);
  const app = moveApplicationStageMock(input.id, input.stage, input.note);
  revalidatePath("/dashboard/admin/admissions");
  return app;
}

export async function scheduleAdmissionInterview(input: { id: string; dateISO: string; venue: string }) {
  await tinyDelay(220);
  const app = scheduleInterviewMock(input.id, input.dateISO, input.venue);
  revalidatePath("/dashboard/admin/admissions");
  return app;
}

export async function setAdmissionNotes(input: { id: string; notes: string }) {
  await tinyDelay(140);
  const app = setApplicationNotesMock(input.id, input.notes);
  revalidatePath("/dashboard/admin/admissions");
  return app;
}
