import { listPaymentsForStudent, listReceipts } from "@/lib/fees-store";
import { listStudents } from "@/lib/mock-store";
import { ParentFeesClient } from "./parent-fees-client";

export default async function ParentFeesPage() {
  const child = listStudents({ pageSize: 1 }).rows[0]!;
  const payments = listPaymentsForStudent(child.id);
  const receipts = listReceipts().filter((r) => r.studentId === child.id);
  const primary = child.parents.find((p) => p.isPrimary) ?? child.parents[0];
  return (
    <ParentFeesClient
      student={{
        id: child.id,
        name: child.fullName,
        avatarUrl: child.avatarUrl,
        className: child.className,
        admissionNo: child.admissionNo,
        parentName: primary?.name ?? null,
        parentPhone: primary?.phone ?? null,
      }}
      payments={payments}
      receipts={receipts}
    />
  );
}
