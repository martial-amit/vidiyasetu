import { NextResponse } from "next/server";
import { features } from "@/lib/config";
import { getProviderName, listQueue } from "@/lib/whatsapp";

/**
 * GET /api/health — used by uptime monitors + Vercel deploy checks.
 * Returns 200 with a status object that includes connectivity probes for the
 * services Vidiya Setu cares about. Deliberately fast: probes are cached in
 * `features.*` flags so this is a sub-10ms endpoint.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface HealthCheck {
  name: string;
  ok: boolean;
  detail?: string;
}

export async function GET() {
  const checks: HealthCheck[] = [];

  checks.push({
    name: "database",
    ok: features.database,
    detail: features.database ? "configured" : "demo mode (mock store)",
  });
  checks.push({
    name: "auth_clerk",
    ok: features.clerk,
    detail: features.clerk ? "configured" : "demo mode",
  });
  checks.push({
    name: "razorpay",
    ok: features.razorpay,
    detail: features.razorpay ? "live" : "demo mode (1.9s simulated success)",
  });
  checks.push({
    name: "whatsapp",
    ok: features.whatsapp,
    detail: `provider=${getProviderName()} · queue=${listQueue({ limit: 1000 }).length}`,
  });
  checks.push({
    name: "storage",
    ok: features.storage,
    detail: features.storage ? "configured" : "/public/uploads/ fallback",
  });

  // The endpoint is "healthy" as long as the app itself is up — even in pure
  // demo mode. Use the `ok` flags per-service to decide whether to alert.
  const body = {
    ok: true,
    status: "healthy",
    version: process.env.npm_package_version ?? "0.1.0",
    runtime: process.env.NEXT_RUNTIME ?? "nodejs",
    nodeEnv: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    checks,
  };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "no-store" },
  });
}
