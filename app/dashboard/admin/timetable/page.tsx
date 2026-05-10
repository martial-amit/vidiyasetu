import { notFound } from "next/navigation";
import { listClasses, listSubjects, listTeachers } from "@/lib/mock-store";
import { getClassTimetable, listTeacherWorkloads } from "@/lib/timetable-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { TimetableBuilderClient } from "./timetable-builder-client";

export const metadata = { title: "Timetable · Admin" };

export default async function TimetablePage({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  if (!isFeatureEnabled("timetable")) notFound();
  const sp = await searchParams;
  const classes = listClasses();
  const initialClassId = sp.class ?? classes[0]?.id ?? "";
  const initialSlots = initialClassId ? getClassTimetable(initialClassId) : [];
  const workloads = listTeacherWorkloads();
  return (
    <TimetableBuilderClient
      classes={classes.map((c) => ({ id: c.id, name: c.name, grade: c.grade }))}
      subjects={listSubjects()}
      teachers={listTeachers().map((t) => ({
        id: t.id,
        fullName: t.fullName,
        subjectCodes: t.subjects.map((s) => s.code),
      }))}
      initialClassId={initialClassId}
      initialSlots={initialSlots}
      workloads={workloads}
    />
  );
}
