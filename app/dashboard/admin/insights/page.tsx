import { notFound } from "next/navigation";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { getInsightsBundle } from "@/lib/insights-engine";
import { InsightsClient } from "./insights-client";

export const metadata = { title: "Insights · Admin" };

export default async function InsightsPage() {
  if (!isFeatureEnabled("predictiveInsights")) notFound();
  return <InsightsClient bundle={getInsightsBundle()} />;
}
