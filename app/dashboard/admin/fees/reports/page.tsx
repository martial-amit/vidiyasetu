import {
  agingReport,
  classWiseCollection,
  monthlyRevenueTrend,
  studentsWithBalance,
} from "@/lib/fees-store";
import { ReportsClient } from "./reports-client";

export default async function FeeReportsPage() {
  const monthly = monthlyRevenueTrend(12);
  const classWise = classWiseCollection();
  const aging = agingReport();
  const defaulters = studentsWithBalance()
    .filter((s) => s.hasOverdue)
    .sort((a, b) => b.pendingAmount - a.pendingAmount);
  return (
    <ReportsClient monthly={monthly} classWise={classWise} aging={aging} defaulters={defaulters} />
  );
}
