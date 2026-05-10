import {
  agingReport,
  classWiseCollection,
  listReceipts,
  listRefunds,
  monthlyRevenueTrend,
  refundedAmountForReceipt,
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
  const refunds = listRefunds();
  // Recent paid receipts that still have refundable balance
  const refundableReceipts = listReceipts()
    .map((r) => ({
      id: r.id,
      receiptNo: r.receiptNo,
      studentName: r.studentName,
      className: r.className,
      collectedAt: r.collectedAt,
      amount: r.amount,
      method: r.method,
      refundedSoFar: refundedAmountForReceipt(r.id),
    }))
    .filter((r) => r.amount - r.refundedSoFar > 0)
    .sort((a, b) => b.collectedAt.localeCompare(a.collectedAt))
    .slice(0, 50);
  return (
    <ReportsClient
      monthly={monthly}
      classWise={classWise}
      aging={aging}
      defaulters={defaulters}
      refunds={refunds}
      refundableReceipts={refundableReceipts}
    />
  );
}
