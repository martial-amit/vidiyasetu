import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { listClasses, listStudents, listTeachers } from "@/lib/mock-store";
import { listUpcomingWishes } from "@/lib/wishes-store";
import { thisMonthCollection, pendingTotals } from "@/lib/fees-store";
import { getApplicationStats } from "@/lib/admissions-store";
import { listOverdueIssues } from "@/lib/library-store";
import { listEvents } from "@/lib/events-store";
import { PrincipalDashboardClient } from "./principal-dashboard-client";

export const metadata = { title: "Principal Dashboard · Admin" };

export default async function PrincipalDashboardPage() {
  if (!isFeatureEnabled("principalDashboard")) notFound();

  const totalStudents = listStudents({ pageSize: 5000 }).total;
  const classes = listClasses();
  const teachers = listTeachers();
  const month = thisMonthCollection();
  const pending = pendingTotals();
  const wishes = listUpcomingWishes(14);
  const admissions = getApplicationStats();
  const overdueLib = listOverdueIssues();

  const todayIso = new Date().toISOString();
  const upcomingEvents = listEvents()
    .filter((e) => e.startsAt >= todayIso)
    .slice(0, 4);

  return (
    <PrincipalDashboardClient
      totalStudents={totalStudents}
      totalClasses={classes.length}
      totalTeachers={teachers.length}
      monthCollectionPaise={month.total}
      pendingPaise={pending.total}
      defaulters={pending.defaulters}
      upcomingWishes={wishes.slice(0, 6)}
      newApplications={admissions.SUBMITTED}
      reviewingApplications={admissions.UNDER_REVIEW}
      shortlisted={admissions.SHORTLISTED}
      overdueLibraryCount={overdueLib.length}
      upcomingEvents={upcomingEvents.map((e) => ({
        id: e.id,
        title: e.title,
        category: e.category,
        startsAt: e.startsAt,
        venue: e.venue,
        coverImageUrl: e.coverImageUrl,
      }))}
    />
  );
}
