import Link from "next/link";
import { ArrowUpRight, Gauge } from "lucide-react";
import { listAllSchoolQuotas } from "@/lib/quotas";
import { getSchoolBillingProfile, PLANS } from "@/lib/billing-store";

export const metadata = { title: "Ops · Quotas" };
export const dynamic = "force-dynamic";

export default async function OpsQuotasPage() {
  const all = listAllSchoolQuotas();
  const exceeded = all.filter((q) => q.exceededCount > 0);
  const warnings = all.filter((q) => q.warningCount > 0 && q.exceededCount === 0);
  const ok = all.filter((q) => q.exceededCount === 0 && q.warningCount === 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Quotas</h1>
        <p className="text-sm text-muted-foreground">
          Per-school consumption against plan caps. Schools above 80% need a heads-up; schools at 100% are blocked from that resource until their window resets or they upgrade.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <KpiTile label="Schools at limit" value={exceeded.length} tone="bg-rose-500/10" textTone="text-rose-700" />
        <KpiTile label="Schools at warning" value={warnings.length} tone="bg-amber-500/10" textTone="text-amber-700" />
        <KpiTile label="Schools healthy" value={ok.length} tone="bg-emerald-500/10" textTone="text-emerald-700" />
      </section>

      {exceeded.length > 0 && (
        <SchoolGroup title="Above limit — needs immediate attention" rows={exceeded} accent="rose" />
      )}
      {warnings.length > 0 && (
        <SchoolGroup title="At warning threshold — flag for upgrade conversation" rows={warnings} accent="amber" />
      )}
      <SchoolGroup title="All other schools" rows={ok.slice(0, 12)} accent="ok" />
    </div>
  );
}

function KpiTile({ label, value, tone, textTone }: { label: string; value: number; tone: string; textTone: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-soft-sm">
      <div className="flex items-center gap-2">
        <div className={`grid size-7 place-items-center rounded-lg ${tone}`}>
          <Gauge className={`size-4 ${textTone}`} />
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-3xl font-extrabold tabular-nums">{value}</div>
    </div>
  );
}

function SchoolGroup({
  title,
  rows,
  accent,
}: {
  title: string;
  rows: ReturnType<typeof listAllSchoolQuotas>;
  accent: "rose" | "amber" | "ok";
}) {
  if (rows.length === 0) return null;
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      <ul className="mt-3 space-y-2">
        {rows.map((q) => {
          const profile = getSchoolBillingProfile(q.schoolId);
          const planLabel = PLANS[q.plan].label;
          const worst = q.rows.find((r) => r.state === "EXCEEDED") ?? q.rows.find((r) => r.state === "WARN") ?? q.rows.sort((a, b) => b.pct - a.pct)[0];
          const worstTone =
            worst?.state === "EXCEEDED"
              ? "border-rose-500/40 bg-rose-500/10 text-rose-700"
              : worst?.state === "WARN"
                ? "border-amber-500/40 bg-amber-500/10 text-amber-700"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700";
          const dotTone = accent === "rose" ? "bg-rose-500" : accent === "amber" ? "bg-amber-500" : "bg-emerald-500";
          return (
            <li key={q.schoolId}>
              <Link
                href={`/admin/schools/${q.schoolId}`}
                className="group flex items-center gap-3 rounded-xl border bg-secondary/20 p-3 transition-colors hover:bg-secondary/40"
              >
                <span className={`size-1.5 shrink-0 rounded-full ${dotTone}`} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{profile?.schoolName ?? q.schoolId}</div>
                  <div className="truncate text-[11px] text-muted-foreground capitalize">
                    {planLabel} · {profile?.city}, {profile?.state}
                  </div>
                </div>
                {worst && (
                  <span className={`hidden whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${worstTone}`}>
                    {worst.label} · {worst.pct}%
                  </span>
                )}
                <div className="hidden w-32 sm:block">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div className={`h-full ${dotTone}`} style={{ width: `${Math.min(100, q.worstPct)}%` }} />
                  </div>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
