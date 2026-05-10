import { listClasses, listSubjects, listTeachers } from "@/lib/mock-store";
import { TeachersPageClient } from "./teachers-client";

export const metadata = { title: "Teachers" };

export default async function AdminTeachersPage() {
  return (
    <TeachersPageClient
      initialTeachers={listTeachers()}
      classes={listClasses()}
      subjects={listSubjects()}
    />
  );
}
