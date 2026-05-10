/* eslint-disable no-console */
/**
 * Demo seeder for sales calls. Wipes the in-memory mock store and re-bootstraps
 * a fresh DAV Public School Ludhiana tenant.
 *
 * In dev (without DATABASE_URL): just reload the dev server to get a fresh seed
 * — the mock-store bootstraps on import. This script exists so you can also
 * `pnpm seed:demo` against the real Postgres seed (which calls prisma/seed.ts).
 */
import { execSync } from "node:child_process";

console.log("🌱 Saarthi demo seeder");

if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")) {
  console.log("  → DATABASE_URL detected, running prisma seed...");
  execSync("pnpm tsx prisma/seed.ts", { stdio: "inherit" });
  console.log("✅ Production-ish demo data seeded.");
} else {
  console.log("  → No DATABASE_URL — mock store auto-seeds on dev server start.");
  console.log("    Just `pnpm dev` and visit /dashboard/admin.");
}
