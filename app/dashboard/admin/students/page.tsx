import { listClasses, listStudents, listSubjects, nextAdmissionNo } from "@/lib/mock-store";
import { StudentsPageClient } from "./students-client";

export const metadata = { title: "Students" };

export default async function AdminStudentsPage() {
  const { rows, total, totalActive, totalInactive } = listStudents({ pageSize: 200 });
  const classes = listClasses();
  const subjects = listSubjects();
  const seedAdmissionNo = nextAdmissionNo();
  return (
    <StudentsPageClient
      initialStudents={rows}
      total={total}
      totalActive={totalActive}
      totalInactive={totalInactive}
      classes={classes}
      subjects={subjects}
      seedAdmissionNo={seedAdmissionNo}
    />
  );
}
