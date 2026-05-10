import { listStudents } from "@/lib/mock-store";
import { studentMonth, studentMonthSummary } from "@/lib/attendance-store";
import { ParentAttendanceClient } from "./parent-attendance-client";

export const metadata = { title: "Attendance" };

export default async function ParentAttendancePage() {
  // Demo: fix to first student in DAV's roster
  const allStudents = listStudents({ pageSize: 1 }).rows;
  const child = allStudents[0]!;
  const today = new Date();
  const days = studentMonth(child.id, today.getFullYear(), today.getMonth());
  const summary = studentMonthSummary(days);

  // Yearly summary (rough sum of past months)
  let yearlyP = 0;
  let yearlyTotal = 0;
  for (let m = 0; m <= today.getMonth(); m++) {
    const md = studentMonth(child.id, today.getFullYear(), m);
    const s = studentMonthSummary(md);
    yearlyP += s.P;
    yearlyTotal += s.working;
  }
  const yearlyPct = yearlyTotal ? Math.round((yearlyP / yearlyTotal) * 100) : 0;

  return (
    <ParentAttendanceClient
      child={{
        id: child.id,
        name: child.fullName,
        avatarUrl: child.avatarUrl,
        className: child.className,
      }}
      initialMonth={today.getMonth()}
      initialYear={today.getFullYear()}
      initialDays={days}
      initialSummary={summary}
      yearlyPct={yearlyPct}
      yearlyPresent={yearlyP}
      yearlyWorking={yearlyTotal}
      classAvgPct={88} // mock; in real impl compute from class snapshot
    />
  );
}
