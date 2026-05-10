import { listExams } from "@/lib/exams-store";
import { listClasses, listSubjects } from "@/lib/mock-store";
import { ExamsClient } from "./exams-client";

export const metadata = { title: "Exams · Admin" };

export default async function ExamsPage() {
  return (
    <ExamsClient
      initialExams={listExams()}
      classes={listClasses().map((c) => ({ id: c.id, name: c.name }))}
      subjects={listSubjects()}
    />
  );
}
