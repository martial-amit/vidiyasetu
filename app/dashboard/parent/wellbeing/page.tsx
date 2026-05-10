import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { listStudents } from "@/lib/mock-store";
import { listMoodEntries, RESOURCE_ARTICLES } from "@/lib/wellbeing-store";
import { ParentWellbeingClient } from "./parent-wellbeing-client";

export const metadata = { title: "Wellbeing" };

export default async function ParentWellbeingPage() {
  if (!isFeatureEnabled("wellbeing")) notFound();
  const child = listStudents({ pageSize: 1 }).rows[0];
  if (!child) notFound();

  // Pull child-specific recent check-ins (privacy: only this child's
  // entries leave the server).
  const recent = listMoodEntries({ sinceDays: 14 })
    .filter((m) => m.studentId === child.id)
    .slice(0, 14);

  return (
    <ParentWellbeingClient
      child={{
        id: child.id,
        name: child.fullName,
        classId: child.classId,
        className: child.className,
        avatarUrl: child.avatarUrl,
        grade: child.classGrade ?? 6,
      }}
      recentEntries={recent}
      resources={RESOURCE_ARTICLES.filter((r) => r.audience === "STUDENT_JR" || r.audience === "STUDENT_SR")}
      parentResources={RESOURCE_ARTICLES.filter((r) => r.audience === "PARENT")}
    />
  );
}
