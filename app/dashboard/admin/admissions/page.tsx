import { notFound } from "next/navigation";
import {
  getApplicationStats,
  listApplications,
  PUBLIC_SCHOOLS,
} from "@/lib/admissions-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { AdmissionsAdminClient } from "./admissions-admin-client";

export const metadata = { title: "Online Admissions · Admin" };

export default async function AdmissionsAdminPage() {
  if (!isFeatureEnabled("onlineAdmissions")) notFound();
  const applications = listApplications();
  const stats = getApplicationStats();
  return (
    <AdmissionsAdminClient
      applications={applications}
      stats={stats}
      publicSlug={PUBLIC_SCHOOLS[0]!.slug}
    />
  );
}
