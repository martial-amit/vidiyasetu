import { notFound } from "next/navigation";
import { getEventStats, listEvents } from "@/lib/events-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { listClasses } from "@/lib/mock-store";
import { EventsAdminClient } from "./events-admin-client";

export const metadata = { title: "Events · Admin" };

export default async function EventsAdminPage() {
  if (!isFeatureEnabled("events")) notFound();
  const events = listEvents();
  const stats = getEventStats();
  const classes = listClasses().map((c) => ({ id: c.id, name: c.name, grade: c.grade }));
  return <EventsAdminClient events={events} stats={stats} classes={classes} />;
}
