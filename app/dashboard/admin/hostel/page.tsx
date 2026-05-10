import { notFound } from "next/navigation";
import {
  getHostelStats,
  listLeaveRequests,
  listOccupants,
  listRooms,
} from "@/lib/hostel-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { HostelClient } from "./hostel-client";

export const metadata = { title: "Hostel · Admin" };

export default async function HostelAdminPage() {
  if (!isFeatureEnabled("hostel")) notFound();
  return (
    <HostelClient
      rooms={listRooms()}
      occupants={listOccupants()}
      leaves={listLeaveRequests()}
      stats={getHostelStats()}
    />
  );
}
