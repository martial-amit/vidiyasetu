import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  ChartLine,
  HeartPulse,
  IndianRupee,
  LifeBuoy,
  ShieldAlert,
  Users,
} from "lucide-react";
import { computeBillingMetrics, listSubscriptions, revenueTrend } from "@/lib/billing-store";
import { getHealthSnapshot, listIncidents, listTickets, SERVICE_STATUS_COLOR } from "@/lib/ops-store";
import { OpsRevenueTrend } from "./_components/revenue-trend";

export const metadata = { title: "Ops · Overview" };

function rupees(p: number, compact = true) {
  if (compact && p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
  if (compact && p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  if (compact && p >= 1000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

export default async function OpsOverviewPage() {
  const billing = computeBillingMetrics();
  const subs = listSubscriptions();
  const trend = revenueTrend(12);
  const health = getHealthSnapshot();
  const activeIncidents = listIncidents({ activeOnly: true });
  const openTickets = listTickets().filter((t) => t.status !== "RESOLVED").slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ops overview</h1>
          <p className="text-sm text-muted-foreground">
            Vidiya Setu at a glance — revenue, churn, system health, and what needs attention today.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${SERVICE_STATUS_COLOR[health.overall].chip}`}
        >
          <span className={`size-1.5 rounded-full ${SERVICE_STATUS_COLOR[health.overall].dot}`} />
          {SERVICE_STATUS_COLOR[health.overall].label}
        </span>
      </div>

      {/* Headline KPIs */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={<IndianRupee className="size-4 text-emerald-600" />}
          tone="bg-emerald-500/10"
          label="MRR"
          value={rupees(billing.mrrPaise)}
          caption={`ARR ${rupees(billing.arrPaise)}`}
          href="/admin/billing"
        />
        <KpiCard
          icon={<Building2 className="size-4 text-blue-600" />}
          tone="bg-blue-500/10"
          label="Schools"
          value={billing.totalSchools}
          caption={`${billing.active} active · ${billing.trialing} trial`}
          href="/admin/schools"
        />
        <KpiCard
          icon={<Users className="size-4 text-violet-600" />}
          tone="bg-violet-500/10"
          label="Students under management"
          value={billing.studentsUnderManagement.toLocaleString("en-IN")}
          caption={`ARPU ${rupees(billing.arpuPaise)}/mo`}
        />
        <KpiCard
          icon={<ShieldAlert className="size-4 text-rose-600" />}
          tone="bg-rose-500/10"
          label="Outstanding"
          value={rupees(billing.outstandingPaise)}
          caption={`${billing.pastDue + billing.grace} schools past due`}
          accent={billing.pastDue + billing.grace > 0 ? "warn" : "ok"}
          href="/admin/billing"
        />
      </section>

      {/* Revenue trend + Status breakdown */}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <ChartLine className="size-4 text-emerald-500" /> Revenue — last 12 months
            </h2>
            <span className="text-[11px] text-muted-foreground">collected, paise</span>
          </div>
          <OpsRevenueTrend points={trend.map((p) => ({ ...p, label: monthLabel(p.monthIso) }))} />
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <h2 className="text-sm font-semibold tracking-tight">Subscription status</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">All schools, current state</p>
          <ul className="mt-3 space-y-2 text-sm">
            <StatusRow label="Active" count={billing.active} total={billing.totalSchools} tone="bg-emerald-500" />
            <StatusRow label="Trial" count={billing.trialing} total={billing.totalSchools} tone="bg-blue-500" />
            <StatusRow label="Past due" count={billing.pastDue} total={billing.totalSchools} tone="bg-amber-500" />
            <StatusRow label="Grace" count={billing.grace} total={billing.totalSchools} tone="bg-orange-500" />
            <StatusRow label="Suspended" count={billing.suspended} total={billing.totalSchools} tone="bg-rose-500" />
          </ul>
        </section>
      </div>

      {/* Bottom row: incidents + tickets + system pulse */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <HeartPulse className="size-4 text-emerald-500" /> System pulse
            </h2>
            <Link href="/admin/system" className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline">
              All services <ArrowUpRight className="size-3" />
            </Link>
          </div>
          <ul className="mt-3 space-y-2">
            {health.services.map((svc) => {
              const tone = SERVICE_STATUS_COLOR[svc.status];
              return (
                <li key={svc.id} className="flex items-center gap-2 rounded-lg border bg-secondary/20 p-2.5">
                  <span className={`size-1.5 shrink-0 rounded-full ${tone.dot}`} />
                  <span className="flex-1 truncate text-sm font-medium">{svc.name}</span>
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                    {svc.uptime90d.toFixed(2)}%
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <ShieldAlert className="size-4 text-rose-500" /> Active incidents
            </h2>
            <Link href="/admin/incidents" className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline">
              All <ArrowUpRight className="size-3" />
            </Link>
          </div>
          {activeIncidents.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">No active incidents 💚</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {activeIncidents.map((i) => (
                <li key={i.id} className="rounded-lg border bg-secondary/20 p-2.5">
                  <div className="text-sm font-semibold leading-snug">{i.title}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {i.status.toLowerCase()} · started {new Date(i.startedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <LifeBuoy className="size-4 text-amber-500" /> Open tickets
            </h2>
            <Link href="/admin/support" className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline">
              Queue <ArrowUpRight className="size-3" />
            </Link>
          </div>
          {openTickets.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">Inbox zero 🎉</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {openTickets.map((t) => (
                <li key={t.id} className="rounded-lg border bg-secondary/20 p-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold leading-snug">{t.subject}</span>
                    <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">{t.number}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {t.schoolName} · {t.priority.toLowerCase()} priority
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recently active schools strip */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold tracking-tight">Schools needing attention</h2>
          <Link href="/admin/schools" className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline">
            All schools <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {subs
            .filter((s) => s.status === "PAST_DUE" || s.status === "GRACE" || s.trialDaysRemaining > 0)
            .slice(0, 6)
            .map((s) => (
              <li key={s.schoolId}>
                <Link
                  href={`/admin/schools/${s.schoolId}`}
                  className="group flex items-center gap-3 rounded-lg border bg-secondary/20 p-3 transition-colors hover:bg-secondary/40"
                >
                  <span className={`size-1.5 shrink-0 rounded-full ${s.status === "GRACE" ? "bg-orange-500" : s.status === "PAST_DUE" ? "bg-amber-500" : "bg-blue-500"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{s.schoolId}</div>
                    <div className="truncate text-[11px] text-muted-foreground capitalize">
                      {s.status.toLowerCase().replace("_", " ")} · {s.plan} · {s.cycle.toLowerCase()}
                    </div>
                  </div>
                  <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}

function monthLabel(monthIso: string): string {
  const [y, m] = monthIso.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", { month: "short" });
}

function KpiCard({
  icon,
  label,
  value,
  caption,
  tone,
  accent,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  caption?: string;
  tone: string;
  accent?: "warn" | "ok";
  href?: string;
}) {
  const inner = (
    <div className={`rounded-2xl border bg-card p-4 shadow-soft-sm transition-shadow hover:shadow-soft-md ${accent === "warn" ? "border-amber-500/30 bg-amber-500/[0.03]" : ""}`}>
      <div className="flex items-center gap-2">
        <div className={`grid size-7 place-items-center rounded-lg ${tone}`}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums">{value}</div>
      {caption && <div className="text-[11px] text-muted-foreground">{caption}</div>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function StatusRow({ label, count, total, tone }: { label: string; count: number; total: number; tone: string }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <li>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-bold tabular-nums">
          {count}
          <span className="ml-1 text-[10px] font-normal text-muted-foreground">{pct}%</span>
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
}
