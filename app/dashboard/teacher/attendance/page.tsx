import { listClasses } from "@/lib/mock-store";
import { loadAttendance } from "@/app/actions/attendance";
import { todayISO } from "@/lib/attendance-store";
import { TeacherAttendanceClient } from "./teacher-attendance-client";

export const metadata = { title: "Mark attendance" };

export default async function TeacherAttendancePage() {
  const classes = listClasses();
  // Default to first class (in real prod: filter by teacher's assigned classes)
  const initialClassId = classes[0]?.id ?? "";
  const initial = initialClassId
    ? await loadAttendance(initialClassId, todayISO())
    : null;

  return (
    <TeacherAttendanceClient
      classes={classes.map((c) => ({ id: c.id, name: c.name, grade: c.grade, section: c.section, studentCount: c.studentCount }))}
      initialClassId={initialClassId}
      initialDate={todayISO()}
      initialPayload={initial}
    />
  );
}
