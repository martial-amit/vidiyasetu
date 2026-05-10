import { notFound } from "next/navigation";
import {
  listActiveIssues,
  listBooks,
  listReservationsForStudent,
} from "@/lib/library-store";
import { listStudents } from "@/lib/mock-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { ParentLibraryClient } from "./parent-library-client";

export const metadata = { title: "Library" };

export default async function ParentLibraryPage() {
  if (!isFeatureEnabled("library")) notFound();
  const child = listStudents({ pageSize: 1 }).rows[0];
  if (!child) notFound();

  // Just for the demo, pretend the first issue is by this child so the
  // parent has something to see. Real impl filters by studentId.
  const issues = listActiveIssues().slice(0, 1).map((i) => ({
    ...i,
    studentId: child.id,
    studentName: child.fullName,
  }));

  return (
    <ParentLibraryClient
      child={{ id: child.id, name: child.fullName }}
      issues={issues}
      catalogue={listBooks()}
      reservations={listReservationsForStudent(child.id)}
    />
  );
}
