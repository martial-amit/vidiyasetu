import { notFound } from "next/navigation";
import { getStudent, listClasses, studentAttendanceHeatmap } from "@/lib/mock-store";
import { StudentProfile } from "./student-profile";

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const student = getStudent(id);
  if (!student) notFound();
  const heatmap = studentAttendanceHeatmap(student.id);
  const classes = listClasses();
  return <StudentProfile student={student} classes={classes} heatmap={heatmap} />;
}
