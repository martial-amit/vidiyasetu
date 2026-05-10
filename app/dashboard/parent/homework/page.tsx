import { listStudents } from "@/lib/mock-store";
import { listHomeworkForStudent, studentHomeworkSnapshot } from "@/lib/homework-store";
import { ParentHomeworkClient } from "./parent-homework-client";

export const metadata = { title: "Homework" };

export default async function ParentHomeworkPage() {
  const child = listStudents({ pageSize: 1 }).rows[0]!;
  const list = listHomeworkForStudent(child.id);
  const snap = studentHomeworkSnapshot(child.id);
  return (
    <ParentHomeworkClient
      child={{ id: child.id, name: child.fullName, className: child.className }}
      initialList={list}
      dueTodayCount={snap.dueToday.length}
      overdueCount={snap.overdue.length}
    />
  );
}
