import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { listAllDuesSummary, listClearanceRequests } from "@/lib/no-dues-store";
import { NoDuesClient } from "./no-dues-client";

export const metadata = { title: "No-Due Clearance" };

export default function NoDuesPage() {
  if (!isFeatureEnabled("noDues")) notFound();
  const requests = listClearanceRequests();
  const dues = listAllDuesSummary();
  return <NoDuesClient initialRequests={requests} initialDues={dues} />;
}
