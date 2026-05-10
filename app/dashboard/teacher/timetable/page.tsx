import { notFound } from "next/navigation";
import { listTeachers } from "@/lib/mock-store";
import { getTeacherTimetable } from "@/lib/timetable-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { TimetableView } from "@/components/timetable/timetable-view";

export const metadata = { title: "My timetable" };

export default async function TeacherTimetablePage() {
  if (!isFeatureEnabled("timetable")) notFound();
  // Demo: pick first teacher (in prod, derive from auth user → Teacher)
  const teacher = listTeachers()[0];
  const slots = teacher ? getTeacherTimetable(teacher.id) : [];
  return (
    <TimetableView
      title="My timetable"
      subtitle={teacher ? `${teacher.fullName} · ${slots.length} periods/week` : ""}
      slots={slots}
      mode="teacher"
    />
  );
}
