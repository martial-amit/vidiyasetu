import { notFound } from "next/navigation";
import {
  getStaffStats,
  listPayrollHistory,
  listStaff,
} from "@/lib/staff-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { StaffClient } from "./staff-client";

export const metadata = { title: "Staff & Payroll · Admin" };

export default async function StaffAdminPage() {
  if (!isFeatureEnabled("staff")) notFound();
  return (
    <StaffClient
      staff={listStaff()}
      payrollHistory={listPayrollHistory()}
      stats={getStaffStats()}
    />
  );
}
