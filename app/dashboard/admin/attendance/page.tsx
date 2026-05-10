import {
  classesNotMarkedToday,
  stableSchoolDaily,
  todayISO,
  trendingSchoolPct,
} from "@/lib/attendance-store";
import { listClasses, listStudents } from "@/lib/mock-store";
import { AdminAttendanceClient } from "./admin-attendance-client";

export const metadata = { title: "Attendance · Admin" };

export default async function AdminAttendancePage() {
  const date = todayISO();
  const daily = stableSchoolDaily(date);
  const classes = listClasses();
  const trend7 = trendingSchoolPct(7);
  const trend30 = trendingSchoolPct(30);
  const notMarked = classesNotMarkedToday();
  const allStudents = listStudents({ pageSize: 5000 }).rows;
  const lowAttendance = allStudents
    .filter((s) => s.attendancePct < 75)
    .sort((a, b) => a.attendancePct - b.attendancePct)
    .map((s) => ({
      id: s.id,
      name: s.fullName,
      avatarUrl: s.avatarUrl,
      className: s.className,
      pct: s.attendancePct,
      parentPhone: (s.parents.find((p) => p.isPrimary) ?? s.parents[0])?.phone ?? null,
    }));

  return (
    <AdminAttendanceClient
      date={date}
      schoolPct={daily.schoolPct}
      classes={classes.map((c) => ({
        id: c.id,
        name: c.name,
        studentCount: c.studentCount,
        pct: daily.perClass.get(c.id) ?? 0,
      }))}
      trend7={trend7}
      trend30={trend30}
      notMarked={notMarked.map((id) => {
        const c = classes.find((x) => x.id === id);
        return { id, name: c?.name ?? id, classTeacher: c?.classTeacherName ?? null };
      })}
      lowAttendance={lowAttendance.slice(0, 12)}
    />
  );
}
