import { notFound } from "next/navigation";
import { listBuses, listDrivers, listRoutes, transportStats } from "@/lib/transport-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { TransportClient } from "./transport-client";

export const metadata = { title: "Transport · Admin" };

export default async function AdminTransportPage() {
  if (!isFeatureEnabled("transport")) notFound();
  return (
    <TransportClient
      routes={listRoutes()}
      buses={listBuses()}
      drivers={listDrivers()}
      stats={transportStats()}
    />
  );
}
