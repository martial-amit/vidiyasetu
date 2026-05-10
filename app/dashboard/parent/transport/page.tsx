import { notFound } from "next/navigation";
import { listStudents } from "@/lib/mock-store";
import {
  getRoute,
  getStudentRouteMapping,
} from "@/lib/transport-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { ParentTransportClient } from "./parent-transport-client";

export const metadata = { title: "Transport" };

export default async function ParentTransportPage() {
  if (!isFeatureEnabled("transport")) notFound();
  const child = listStudents({ pageSize: 1 }).rows[0];
  if (!child) notFound();

  const mapping = getStudentRouteMapping(child.id);
  const route = mapping ? getRoute(mapping.routeId) : null;
  const stop = route?.stops.find((s) => s.id === mapping?.stopId);

  return (
    <ParentTransportClient
      child={{
        id: child.id,
        name: child.fullName,
        avatarUrl: child.avatarUrl,
        className: child.className,
      }}
      mapping={mapping}
      route={route}
      stop={stop ?? null}
    />
  );
}
