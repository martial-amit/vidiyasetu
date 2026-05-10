import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { listStudents } from "@/lib/mock-store";
import {
  getOpenRequestForStudent,
  listDuesForStudent,
} from "@/lib/no-dues-store";
import { ParentNoDuesClient } from "./parent-no-dues-client";

export const metadata = { title: "No-Due Clearance" };

export default function ParentNoDuesPage() {
  if (!isFeatureEnabled("noDues")) notFound();

  // Parent demo: linked to first student in the roster.
  const child = listStudents({ pageSize: 1 }).rows[0];
  if (!child) notFound();

  const dues = listDuesForStudent(child.id);
  const openRequest = getOpenRequestForStudent(child.id);

  return (
    <ParentNoDuesClient
      childId={child.id}
      childName={child.fullName}
      childClass={child.className ?? "—"}
      childAvatar={child.avatarUrl}
      dues={dues}
      openRequest={openRequest ?? null}
    />
  );
}
