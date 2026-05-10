import { NextResponse, type NextRequest } from "next/server";
import { authorizeCron } from "@/lib/cron-auth";
import { logAudit } from "@/lib/audit";
import { execSync } from "node:child_process";
import { features } from "@/lib/config";

/**
 * Resets the Sunrise Public School demo tenant every 24h.
 *
 *   { "path": "/api/cron/reset-demo", "schedule": "30 20 * * *" }   (01:30 IST)
 *
 * In production: shells out to `pnpm seed:demo` which wipes + reseeds the
 * sunrise-public-school-pune slug.
 *
 * In demo / no-DB mode: no-op (mock store re-seeds on every dev server boot).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const blocked = authorizeCron(req);
  if (blocked) return blocked;

  if (!features.database) {
    await logAudit({ action: "IMPORT", entity: "User", metadata: { kind: "demo-reset", skipped: "no DB" } });
    return NextResponse.json({ ok: true, skipped: "demo mode (no database)", ts: new Date().toISOString() });
  }

  try {
    // The seeder is idempotent — wipes existing demo school by slug then reseeds.
    execSync("pnpm seed:demo", { stdio: "pipe", env: process.env });
    await logAudit({ action: "IMPORT", entity: "User", metadata: { kind: "demo-reset", ok: true } });
    return NextResponse.json({ ok: true, ts: new Date().toISOString() });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await logAudit({ action: "IMPORT", entity: "User", metadata: { kind: "demo-reset", error: message } });
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
