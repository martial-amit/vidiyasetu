import { NextResponse } from "next/server";
import { features } from "@/lib/config";
import { getProviderName, listQueue } from "@/lib/whatsapp";
import { supabaseAuthConfig, usesSupabaseAuth } from "@/lib/live-config";
import { db } from "@/lib/db";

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
  if (usesSupabaseAuth()) {
    let database = false;
    try {
      const [probe] = await db.$queryRaw<{ ready: boolean }[]>`
        SELECT to_regclass('public."School"') IS NOT NULL
          AND to_regclass('public."Student"') IS NOT NULL
          AND to_regclass('public."FeePayment"') IS NOT NULL AS ready
      `;
      database = probe?.ready === true;
    } catch (error) {
      console.error("Database readiness check failed", error instanceof Error ? error.name : "UnknownError");
    }
    const auth = Boolean(supabaseAuthConfig());
    const ok = database && auth;
    return NextResponse.json({ ok, database, auth }, {
      status: ok ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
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
