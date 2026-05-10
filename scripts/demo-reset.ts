/* eslint-disable no-console */
/**
 * Demo-reset entry point. Two modes, depending on whether DATABASE_URL
 * is set:
 *
 *   1. With Postgres (production / staging) — delegates to the
 *      existing prisma/seed-demo.ts script which wipes + re-seeds
 *      "Sunrise Public School" with 200 students, 60d attendance,
 *      3 fee structures, etc.
 *
 *   2. Without Postgres (local demo, default) — clears the in-memory
 *      mock-store side effects that build up across dev-server runs
 *      so the next `pnpm dev` boots with pristine bootstrap data.
 *
 * Usage:
 *   pnpm demo:reset            # picks mode automatically
 *   pnpm demo:reset --confirm  # required when running against a
 *                              #   non-empty production-shaped DB
 *
 * Why this matters: every demo we deliver to a prospect should start
 * from the same realistic state. A previous run's experimental data
 * leaks into the next demo and erodes trust ("why is this number
 * weird?").
 */

const REQUIRES_CONFIRM = !!process.env.DATABASE_URL && process.env.NODE_ENV === "production";
const hasConfirm = process.argv.includes("--confirm");

function step(label: string) {
  process.stdout.write(`\n━━ ${label}\n`);
}

async function resetMockMode(): Promise<void> {
  step("Demo mode (no DATABASE_URL) — pristine in-memory bootstrap");

  // The mock stores are module-level singletons that re-bootstrap on
  // first read. There's no live process to drain here — the user just
  // needs to restart `pnpm dev` after this script. We confirm by
  // requiring + reading the seed numbers so the user sees what they
  // get.
  // Each store auto-seeds on the first call, so we list their stats.
  const { listStudents, listClasses, listTeachers } = await import("../lib/mock-store");
  const { listEvents } = await import("../lib/events-store");
  const { listApplications } = await import("../lib/admissions-store");
  const { listSubscriptions } = await import("../lib/billing-store");

  const students = listStudents({ pageSize: 5000 }).rows.length;
  const classes = listClasses().length;
  const teachers = listTeachers().length;
  const events = listEvents().length;
  const applications = listApplications().length;
  const subscriptions = listSubscriptions().length;

  console.log(`  ✓ ${classes} classes`);
  console.log(`  ✓ ${teachers} teachers`);
  console.log(`  ✓ ${students} students`);
  console.log(`  ✓ ${events} events`);
  console.log(`  ✓ ${applications} demo admission applications`);
  console.log(`  ✓ ${subscriptions} school subscriptions (super-admin view)`);

  step("Action required");
  console.log("  • Restart your dev server (Ctrl-C, then `pnpm dev`).");
  console.log("  • Bootstrap re-runs on first store read.");
  console.log("  • Done. Demo state will look identical to every prior run.");
}

async function resetDbMode(): Promise<void> {
  if (REQUIRES_CONFIRM && !hasConfirm) {
    console.error("\n❌ NODE_ENV=production with DATABASE_URL set.");
    console.error("   Refusing to reset without --confirm flag.");
    console.error("   Re-run as:  pnpm demo:reset --confirm\n");
    process.exit(2);
  }

  step("DB mode — delegating to prisma/seed-demo.ts");
  console.log("  • Wipes Sunrise Public School (slug=sunrise) + re-seeds.");
  console.log("  • All other tenants are untouched.");
  console.log("  • This will run for ~30 seconds.\n");

  // Dynamically import + invoke the existing seeder rather than
  // duplicating it.
  const seed = await import("../prisma/seed-demo");
  type MaybeMain = { main?: () => Promise<unknown>; default?: () => Promise<unknown> };
  const mod = seed as unknown as MaybeMain;
  const main = mod.main ?? mod.default;
  if (typeof main === "function") {
    await main();
  } else {
    console.warn("  (seed-demo.ts exports no main() — assuming side-effect on import.)");
  }
  step("Done");
  console.log("  • Refresh the Sunrise tenant in your browser.");
}

(async () => {
  step("Vidya Setu demo reset");
  console.log(
    `  Mode: ${process.env.DATABASE_URL ? "Postgres (DB)" : "Demo (in-memory mock)"}`
  );
  if (process.env.DATABASE_URL) {
    await resetDbMode();
  } else {
    await resetMockMode();
  }
})().catch((err) => {
  console.error("\n❌ demo-reset failed:", err);
  process.exit(1);
});
