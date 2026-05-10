import { notFound } from "next/navigation";
import { listClasses, listStudents } from "@/lib/mock-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { IdCardsClient } from "./id-cards-client";

export const metadata = { title: "ID Cards · Admin" };

export default async function IdCardsPage() {
  if (!isFeatureEnabled("idCards")) notFound();
  return (
    <IdCardsClient
      classes={listClasses().map((c) => ({ id: c.id, name: c.name }))}
      allStudents={listStudents({ pageSize: 5000 }).rows.map((s) => ({
        id: s.id,
        fullName: s.fullName,
        admissionNo: s.admissionNo,
        rollNo: s.rollNo,
        className: s.className,
        classId: s.classId,
        bloodGroup: s.bloodGroup,
        avatarUrl: s.avatarUrl,
        parentPhone: (s.parents.find((p) => p.isPrimary) ?? s.parents[0])?.phone ?? null,
      }))}
    />
  );
}
