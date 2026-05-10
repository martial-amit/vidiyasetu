import { listStudents } from "@/lib/mock-store";
import { listResultsForStudent } from "@/lib/exams-store";
import { ParentResultsClient } from "./parent-results-client";

export const metadata = { title: "Results" };

export default async function ParentResultsPage() {
  const child = listStudents({ pageSize: 1 }).rows[0]!;
  const results = listResultsForStudent(child.id);
  return (
    <ParentResultsClient
      child={{ id: child.id, name: child.fullName, className: child.className, avatarUrl: child.avatarUrl }}
      initialResults={results}
    />
  );
}
