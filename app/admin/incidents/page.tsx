import { listIncidents, listServices } from "@/lib/ops-store";
import { IncidentsClient } from "./incidents-client";

export const metadata = { title: "Ops · Incidents" };

export default async function OpsIncidentsPage() {
  return (
    <IncidentsClient
      incidents={listIncidents()}
      services={listServices().map((s) => ({ id: s.id, name: s.name }))}
    />
  );
}
