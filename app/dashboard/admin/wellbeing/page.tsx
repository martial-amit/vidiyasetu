import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import {
  aggregateMoodByDay,
  detectAtRiskStudents,
  getWellbeingStats,
  listCases,
  listReports,
  RESOURCE_ARTICLES,
} from "@/lib/wellbeing-store";
import { CounselorClient } from "./counselor-client";

export const metadata = { title: "Wellbeing · Counselor" };

export default async function CounselorPage() {
  if (!isFeatureEnabled("wellbeing")) notFound();
  return (
    <CounselorClient
      stats={getWellbeingStats()}
      atRisk={detectAtRiskStudents()}
      cases={listCases()}
      reports={listReports()}
      moodByDay={aggregateMoodByDay(14)}
      teacherResources={RESOURCE_ARTICLES.filter((r) => r.audience === "TEACHER")}
    />
  );
}
