import { computeBillingMetrics, listSchoolBillingProfiles, listSubscriptions, PLANS, revenueTrend } from "@/lib/billing-store";
import type { PlanTier } from "@/lib/feature-flags";
import { OpsRevenueTrend } from "../_components/revenue-trend";

export const metadata = { title: "Ops · Analytics" };

function rupees(p: number, compact = true) {
  if (compact && p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
  if (compact && p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

function monthLabel(monthIso: string): string {
  const [y, m] = monthIso.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", { month: "short" });
}

export default async function OpsAnalyticsPage() {
  const metrics = computeBillingMetrics();
  const subs = listSubscriptions();
  const profiles = listSchoolBillingProfiles();
  const trend = revenueTrend(12);

  // Per-state breakdown
  const stateMap = new Map<string, { count: number; students: number; mrrPaise: number }>();
  for (const p of profiles) {
    const sub = subs.find((s) => s.schoolId === p.schoolId);
    if (!sub) continue;
    if (!stateMap.has(p.state)) stateMap.set(p.state, { count: 0, students: 0, mrrPaise: 0 });
    const row = stateMap.get(p.state)!;
    row.count++;
    row.students += p.studentCount;
    if (sub.status === "ACTIVE" || sub.status === "PAST_DUE" || sub.status === "GRACE") {
      row.mrrPaise += sub.cycle === "MONTHLY" ? sub.amountThisCyclePaise : Math.round(sub.amountThisCyclePaise / 12);
    }
  }
  const byState = [...stateMap.entries()]
    .map(([state, r]) => ({ state, ...r }))
    .sort((a, b) => b.mrrPaise - a.mrrPaise)
    .slice(0, 10);

  // School-size buckets
  const bucket = { small: 0, medium: 0, large: 0, mega: 0 };
  for (const p of profiles) {
    if (p.studentCount < 200) bucket.small++;
    else if (p.studentCount < 600) bucket.medium++;
    else if (p.studentCount < 1500) bucket.large++;
    else bucket.mega++;
  }

  // LTV / CAC heuristic — placeholder ratio when CAC isn't tracked yet
  const ltvPaise = metrics.arpuPaise * 24; // assume 24-month average lifetime
  const cacPaise = 1500000; // ₹15,000 placeholder until real data lands
  const ltvCacRatio = (ltvPaise / cacPaise).toFixed(1);

  // Quarterly revenue trend (sum monthly into quarters)
  const lastQuarter = trend.slice(-3).reduce((s, t) => s + t.collectedPaise, 0);
  const priorQuarter = trend.slice(-6, -3).reduce((s, t) => s + t.collectedPaise, 0);
  const quarterGrowth = priorQuarter ? Math.round(((lastQuarter - priorQuarter) / priorQuarter) * 100) : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Revenue breakdown, geographic distribution, segment analysis. Heuristic LTV/CAC until cohort tracking lands.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="MRR" value={rupees(metrics.mrrPaise)} caption={`ARR ${rupees(metrics.arrPaise)}`} />
        <Tile label="ARPU" value={`${rupees(metrics.arpuPaise)}/mo`} caption="Per paying school" />
        <Tile label="LTV / CAC (est.)" value={`${ltvCacRatio}×`} caption={`LTV ${rupees(ltvPaise)} · CAC ₹15k`} />
        <Tile label="QoQ growth" value={`${quarterGrowth >= 0 ? "+" : ""}${quarterGrowth}%`} caption={`${rupees(lastQuarter)} → ${rupees(priorQuarter)}`} accent={quarterGrowth >= 10 ? "ok" : "warn"} />
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="text-sm font-semibold tracking-tight">Revenue · last 12 months</h2>
        <OpsRevenueTrend points={trend.map((p) => ({ ...p, label: monthLabel(p.monthIso) }))} />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <h2 className="text-sm font-semibold tracking-tight">Top states by MRR</h2>
          <ul className="mt-3 space-y-2">
            {byState.map((row) => {
              const pct = metrics.mrrPaise ? Math.round((row.mrrPaise / metrics.mrrPaise) * 100) : 0;
              return (
                <li key={row.state}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium">{row.state}</span>
                    <span className="font-mono tabular-nums">
                      {rupees(row.mrrPaise)} <span className="text-[10px] text-muted-foreground">/mo · {row.count} schools</span>
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <h2 className="text-sm font-semibold tracking-tight">School size distribution</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <SizeBucket label="<200" count={bucket.small} tone="bg-blue-500/10" />
            <SizeBucket label="200–600" count={bucket.medium} tone="bg-violet-500/10" />
            <SizeBucket label="600–1500" count={bucket.large} tone="bg-amber-500/10" />
            <SizeBucket label="1500+" count={bucket.mega} tone="bg-emerald-500/10" />
          </div>

          <h2 className="mt-5 text-sm font-semibold tracking-tight">Plan revenue mix</h2>
          <ul className="mt-3 space-y-2">
            {(["enterprise", "pro", "free"] as PlanTier[]).map((tier) => {
              const tierSubs = subs.filter((s) => s.plan === tier);
              const tierMrr = tierSubs.reduce((acc, s) => {
                if (s.status !== "ACTIVE" && s.status !== "PAST_DUE" && s.status !== "GRACE") return acc;
                return acc + (s.cycle === "MONTHLY" ? s.amountThisCyclePaise : Math.round(s.amountThisCyclePaise / 12));
              }, 0);
              const pct = metrics.mrrPaise ? Math.round((tierMrr / metrics.mrrPaise) * 100) : 0;
              const def = PLANS[tier];
              return (
                <li key={tier}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium capitalize">{def.label}</span>
                    <span className="font-mono tabular-nums">
                      {rupees(tierMrr)} <span className="text-[10px] text-muted-foreground">{pct}% · {tierSubs.length}</span>
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div
                      className={`h-full ${tier === "enterprise" ? "bg-amber-500" : tier === "pro" ? "bg-violet-500" : "bg-slate-400"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border-2 border-dashed border-blue-500/20 bg-blue-500/[0.03] p-4 text-[11px] text-blue-700/80">
        Cohort analysis, viral coefficient, and CAC payback land when we wire PostHog and the marketing-attribution pipeline. The shape is here; the data layer plugs in next.
      </section>
    </div>
  );
}

function Tile({ label, value, caption, accent }: { label: string; value: string; caption?: string; accent?: "warn" | "ok" }) {
  return (
    <div className={`rounded-2xl border bg-card p-4 shadow-soft-sm ${accent === "warn" ? "border-amber-500/30 bg-amber-500/[0.03]" : ""}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums">{value}</div>
      {caption && <div className="text-[11px] text-muted-foreground">{caption}</div>}
    </div>
  );
}

function SizeBucket({ label, count, tone }: { label: string; count: number; tone: string }) {
  return (
    <div className={`rounded-xl border bg-secondary/20 p-3 text-center ${tone}`}>
      <div className="text-2xl font-extrabold tabular-nums">{count}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
