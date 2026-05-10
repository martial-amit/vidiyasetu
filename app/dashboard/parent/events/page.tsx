import { notFound } from "next/navigation";
import { listEvents } from "@/lib/events-store";
import { listStudents } from "@/lib/mock-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { ParentEventsClient } from "./parent-events-client";

export const metadata = { title: "Events" };

export default async function ParentEventsPage() {
  if (!isFeatureEnabled("events")) notFound();
  const child = listStudents({ pageSize: 1 }).rows[0];
  if (!child) notFound();

  const events = listEvents().filter((e) => {
    if (e.audience === "ALL") return true;
    if (e.audience === "GRADE" && child.classGrade != null && e.audienceGrades?.includes(child.classGrade))
      return true;
    if (e.audience === "CLASS" && e.audienceClassId === child.classId) return true;
    return false;
  });

  return (
    <ParentEventsClient
      events={events}
      child={{
        id: child.id,
        name: child.fullName,
        parentId: child.parents[0]?.id ?? "demo_parent",
      }}
    />
  );
}
