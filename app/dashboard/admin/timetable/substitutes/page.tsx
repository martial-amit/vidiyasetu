import { notFound } from "next/navigation";
import { listTeachers } from "@/lib/mock-store";
import { buildSubstitutionPlan, DAYS, type DayOfWeek } from "@/lib/timetable-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { SubstitutesClient } from "./substitutes-client";

export const metadata = { title: "Substitutes · Timetable" };

const DAY_CODES = new Set<DayOfWeek>(["MON", "TUE", "WED", "THU", "FRI", "SAT"]);

function todayDayCode(): DayOfWeek {
  const day = new Date().getDay(); // 0 Sun..6 Sat
  const map: DayOfWeek[] = ["MON", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  return map[day]!;
}

export default async function SubstitutesPage({
  searchParams,
}: {
  searchParams: Promise<{ teacher?: string; day?: string }>;
}) {
  if (!isFeatureEnabled("timetable")) notFound();
  const sp = await searchParams;
  const teachers = listTeachers().map((t) => ({
    id: t.id,
    fullName: t.fullName,
    subjectCodes: t.subjects.map((s) => s.code),
  }));
  const initialTeacherId = sp.teacher ?? teachers[0]?.id ?? "";
  const dayParam = (sp.day?.toUpperCase() as DayOfWeek | undefined) ?? todayDayCode();
  const initialDay: DayOfWeek = DAY_CODES.has(dayParam) ? dayParam : todayDayCode();

  const initialPlan = initialTeacherId ? buildSubstitutionPlan(initialTeacherId, initialDay) : [];

  return (
    <SubstitutesClient
      teachers={teachers}
      days={DAYS}
      initialTeacherId={initialTeacherId}
      initialDay={initialDay}
      initialPlan={initialPlan}
    />
  );
}
