"use server";

import { revalidatePath } from "next/cache";
import {
  recordMoodCheckIn as recordMoodCheckInMock,
  submitAnonymousReport as submitAnonymousReportMock,
  updateCaseNotes as updateCaseNotesMock,
  updateReportStatus as updateReportStatusMock,
  type CaseStatus,
  type MoodCheckInInput,
  type ReportCategory,
} from "@/lib/wellbeing-store";

export async function logMoodCheckIn(input: MoodCheckInInput) {
  const entry = recordMoodCheckInMock(input);
  revalidatePath("/dashboard/parent/wellbeing");
  revalidatePath("/dashboard/admin/wellbeing");
  return entry;
}

export async function submitReport(input: {
  category: ReportCategory;
  body: string;
  classNameVoluntary?: string;
}) {
  const r = submitAnonymousReportMock(input);
  revalidatePath("/dashboard/admin/wellbeing");
  // Note: we deliberately return only the id so the client can confirm
  // submission without ever rendering the full entry back to the student.
  return { id: r.id };
}

export async function setReportStatus(input: {
  reportId: string;
  status: "NEW" | "REVIEWING" | "RESOLVED" | "ESCALATED";
  notes?: string;
}) {
  const r = updateReportStatusMock(input.reportId, input.status, input.notes);
  revalidatePath("/dashboard/admin/wellbeing");
  return r;
}

export async function appendCaseNote(input: { caseId: string; note: string; status?: CaseStatus }) {
  const c = updateCaseNotesMock(input.caseId, input.note, input.status);
  revalidatePath("/dashboard/admin/wellbeing");
  return c;
}
