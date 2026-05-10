import { listClasses, listSubjects, listTeachers } from "@/lib/mock-store";
import { ClassesPageClient } from "./classes-client";

export const metadata = { title: "Classes" };

export default async function AdminClassesPage() {
  const classes = listClasses();
  const subjects = listSubjects();
  const teachers = listTeachers();
  return <ClassesPageClient initialClasses={classes} subjects={subjects} teachers={teachers} />;
}
