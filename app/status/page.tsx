import Link from "next/link";
import { GraduationCap } from "lucide-react";
import {
  getOverallStatus,
  INCIDENT_SEVERITY_TONES,
  INCIDENT_STATUS_TONES,
  listIncidents,
  listServices,
  SERVICE_STATUS_COLOR,
} from "@/lib/ops-store";
import { StatusUptimeBars } from "./uptime-bars";
import { SubscribeCard } from "./subscribe-card";

export const metadata = {
  title: "Vidiya Setu Status",
  description: "Real-time status of Vidiya Setu services. Past incidents and uptime.",
};

export const dynamic = "force-dynamic";

export default async function StatusPage() {
  const overall = getOverallStatus();
  const services = listServices();
  const incidents = listIncidents();
  const active = incidents.filter((i) => i.status !== "RESOLVED");
  const past = incidents.filter((i) => i.status === "RESOLVED").slice(0, 8);
  const overallTone = SERVICE_STATUS_COLOR[overall];

  // Headline copy
  const headline = overall === "OPERATIONAL"
    ? "All systems operational"
    : overall === "MAINTENANCE"
      ? "Scheduled maintenance in progress"
      : overall === "DEGRADED"
        ? "Some services are degraded"
        : overall === "PARTIAL_OUTAGE"
          ? "We're investigating a service issue"
          : "Major outage — we're working on it";

  return (
    <div className="min-h-dvh bg-gradient-to-b from-background via-background to-secondary/30">
      <header className="border-b bg-card/60 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="grid size-7 place-items-center rounded-lg bg-primary text-xs font-extrabold text-primary-foreground">
              <GraduationCap className="size-4" />
            </span>
            <span>Vidiya Setu</span>
          </Link>
          <span className="text-xs text-muted-foreground">Status</span>
        </div>
      </header>

      <main className="container mx-auto max-w-3xl space-y-8 px-4 py-10">
        {/* Headline */}
        <section
          className={`rounded-3xl border-2 p-6 sm:p-8 ${
            overall === "OPERATIONAL"
              ? "border-emerald-500/30 bg-emerald-500/[0.05]"
              : overall === "MAJOR_OUTAGE"
                ? "border-rose-500/30 bg-rose-500/[0.05]"
                : "border-amber-500/30 bg-amber-500/[0.05]"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className={`relative flex size-3 shrink-0 ${overall !== "OPERATIONAL" ? "before:absolute before:inset-0 before:animate-ping before:rounded-full" : ""} ${overall !== "OPERATIONAL" ? `before:${overallTone.dot}` : ""}`}>
              <span className={`relative inline-flex size-3 rounded-full ${overallTone.dot}`} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{headline}</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Updated {new Date().toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}.
          </p>
        </section>

        {/* Active incidents */}
        {active.length > 0 && (
          <section>
            <h2 className="text-lg font-bold tracking-tight">Active incidents</h2>
            <ul className="mt-3 space-y-3">
              {active.map((i) => (
                <li key={i.id} className="rounded-2xl border bg-card p-5 shadow-soft-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold leading-snug">{i.title}</h3>
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${INCIDENT_SEVERITY_TONES[i.severity]}`}>
                        {i.severity.toLowerCase()}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${INCIDENT_STATUS_TONES[i.status]}`}>
                        {i.status.toLowerCase()}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Started {new Date(i.startedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                  </p>
                  <ol className="mt-3 space-y-2.5 border-l-2 border-secondary pl-4">
                    {i.updates.map((u, n) => (
                      <li key={n}>
                        <div className="flex items-baseline gap-2">
                          <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-semibold capitalize ${INCIDENT_STATUS_TONES[u.status]}`}>
                            {u.status.toLowerCase()}
                          </span>
                          <span className="text-[11px] tabular-nums text-muted-foreground">
                            {new Date(u.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-snug">{u.message}</p>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Services with 90-day uptime */}
        <section>
          <h2 className="text-lg font-bold tracking-tight">Services</h2>
          <p className="mt-1 text-xs text-muted-foreground">90-day uptime, p95 latency over the last hour.</p>
          <ul className="mt-4 space-y-2">
            {services.map((svc) => {
              const tone = SERVICE_STATUS_COLOR[svc.status];
              return (
                <li key={svc.id} className="rounded-2xl border bg-card p-4 shadow-soft-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`size-1.5 rounded-full ${tone.dot}`} />
                        <span className="text-sm font-semibold">{svc.name}</span>
                      </div>
                      <p className="ml-3.5 text-[11px] text-muted-foreground">{svc.description}</p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tone.chip}`}>
                      {tone.label}
                    </span>
                  </div>
                  <StatusUptimeBars seed={svc.id} status={svc.status} uptime90d={svc.uptime90d} />
                  <div className="mt-2 flex items-baseline justify-between text-[10px] tabular-nums text-muted-foreground">
                    <span>90 days ago</span>
                    <span>
                      <span className="font-semibold text-foreground">{svc.uptime90d.toFixed(2)}%</span> uptime · p95 {svc.p95LatencyMs}ms
                    </span>
                    <span>Today</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Past incidents */}
        {past.length > 0 && (
          <section>
            <h2 className="text-lg font-bold tracking-tight">Past incidents</h2>
            <ul className="mt-3 space-y-2">
              {past.map((i) => (
                <li key={i.id} className="rounded-2xl border bg-card p-4 shadow-soft-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold leading-snug">{i.title}</h3>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${INCIDENT_SEVERITY_TONES[i.severity]}`}>
                      {i.severity.toLowerCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
                    {new Date(i.startedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {i.resolvedAt && ` · resolved in ${Math.round((new Date(i.resolvedAt).getTime() - new Date(i.startedAt).getTime()) / 60000)}m`}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <SubscribeCard />

        <footer className="border-t pt-6 text-center text-[11px] text-muted-foreground">
          Vidiya Setu · Hosted in India · {new Date().getFullYear()}
        </footer>
      </main>
    </div>
  );
}
