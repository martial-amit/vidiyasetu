import Link from "next/link";
import { ArrowUpRight, Activity, Clock, Gauge, ShieldAlert } from "lucide-react";
import { getHealthSnapshot, listIncidents, SERVICE_STATUS_COLOR } from "@/lib/ops-store";

export const metadata = { title: "Ops · System health" };

export default async function OpsSystemPage() {
  const health = getHealthSnapshot();
  const recentIncidents = listIncidents().slice(0, 6);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System health</h1>
          <p className="text-sm text-muted-foreground">
            Per-service status, latency, and recent incidents. The same data that powers the public status page.
          </p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${SERVICE_STATUS_COLOR[health.overall].chip}`}>
          <span className={`size-1.5 rounded-full ${SERVICE_STATUS_COLOR[health.overall].dot}`} />
          {SERVICE_STATUS_COLOR[health.overall].label}
        </span>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={<Activity className="size-4 text-emerald-600" />} tone="bg-emerald-500/10" label="Avg uptime · 90d" value={`${health.averageUptime90d.toFixed(2)}%`} />
        <Tile icon={<Gauge className="size-4 text-blue-600" />} tone="bg-blue-500/10" label="API p95 latency" value={`${health.apiP95LatencyMs}ms`} />
        <Tile icon={<ShieldAlert className="size-4 text-rose-600" />} tone="bg-rose-500/10" label="Active incidents" value={health.activeIncidents} accent={health.activeIncidents > 0 ? "warn" : "ok"} />
        <Tile icon={<Clock className="size-4 text-amber-600" />} tone="bg-amber-500/10" label="Open tickets" value={health.openTickets} caption={`${health.urgentTickets} urgent`} accent={health.urgentTickets > 0 ? "warn" : "ok"} />
      </section>

      <section className="rounded-2xl border bg-card shadow-soft-sm">
        <div className="flex items-baseline justify-between border-b px-5 py-3">
          <h2 className="text-sm font-semibold tracking-tight">Services</h2>
          <Link href="/status" className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline">
            Public status page <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <ul className="divide-y">
          {health.services.map((svc) => {
            const tone = SERVICE_STATUS_COLOR[svc.status];
            return (
              <li key={svc.id} className="grid grid-cols-[1fr_120px_120px_140px] items-center gap-4 px-5 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${tone.dot}`} />
                    <span className="text-sm font-semibold">{svc.name}</span>
                  </div>
                  <p className="ml-4 text-[11px] text-muted-foreground">{svc.description}</p>
                </div>
                <span className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tone.chip}`}>
                  {tone.label}
                </span>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  p50 {svc.medianLatencyMs}ms
                </span>
                <span className="text-right font-mono text-xs tabular-nums">
                  {svc.uptime90d.toFixed(2)}% <span className="text-[10px] text-muted-foreground">/ 90d</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold tracking-tight">Recent incidents</h2>
          <Link href="/admin/incidents" className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline">
            All <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <ul className="mt-3 space-y-2">
          {recentIncidents.map((i) => (
            <li key={i.id} className="rounded-lg border bg-secondary/20 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold leading-snug">{i.title}</span>
                <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                  {new Date(i.startedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                {i.severity.toLowerCase()} · {i.status.toLowerCase()}
                {i.resolvedAt && ` · resolved in ${Math.round((new Date(i.resolvedAt).getTime() - new Date(i.startedAt).getTime()) / 60000)}m`}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Tile({ icon, tone, label, value, caption, accent }: { icon: React.ReactNode; tone: string; label: string; value: string | number; caption?: string; accent?: "warn" | "ok" }) {
  return (
    <div className={`rounded-2xl border bg-card p-4 shadow-soft-sm ${accent === "warn" ? "border-amber-500/30 bg-amber-500/[0.03]" : ""}`}>
      <div className="flex items-center gap-2">
        <div className={`grid size-7 place-items-center rounded-lg ${tone}`}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums">{value}</div>
      {caption && <div className="text-[11px] text-muted-foreground">{caption}</div>}
    </div>
  );
}
