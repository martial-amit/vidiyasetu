import { listClasses, listSubjects } from "@/lib/mock-store";
import { listHomeworkForTeacher } from "@/lib/homework-store";
import { TeacherHomeworkClient } from "./teacher-homework-client";

export const metadata = { title: "Homework · Teacher" };

export default async function TeacherHomeworkPage() {
  return (
    <TeacherHomeworkClient
      initialHomework={listHomeworkForTeacher()}
      classes={listClasses().map((c) => ({ id: c.id, name: c.name }))}
      subjects={listSubjects()}
    />
  );
}
