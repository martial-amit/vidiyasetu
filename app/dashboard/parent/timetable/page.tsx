import { notFound } from "next/navigation";
import { listClasses, listStudents } from "@/lib/mock-store";
import { getClassTimetable } from "@/lib/timetable-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { TimetableView } from "@/components/timetable/timetable-view";

export const metadata = { title: "Timetable" };

export default async function ParentTimetablePage() {
  if (!isFeatureEnabled("timetable")) notFound();
  const child = listStudents({ pageSize: 1 }).rows[0];
  if (!child?.classId) notFound();
  const cls = listClasses().find((c) => c.id === child.classId);
  const slots = getClassTimetable(child.classId);
  return (
    <TimetableView
      title="Timetable"
      subtitle={`${child.fullName} · ${cls?.name ?? ""}`}
      slots={slots}
      mode="parent"
    />
  );
}
