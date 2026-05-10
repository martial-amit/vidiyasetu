import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  computeBillingMetrics,
  listInvoices,
  listSubscriptions,
  PLANS,
} from "@/lib/billing-store";

export const metadata = { title: "Ops · Billing" };

function rupees(p: number, compact = false) {
  if (compact && p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

export default async function OpsBillingPage() {
  const metrics = computeBillingMetrics();
  const overdueInvoices = listInvoices({ status: "OVERDUE" });
  const recent = listInvoices().slice(0, 25);
  const subs = listSubscriptions();
  const subById = new Map(subs.map((s) => [s.schoolId, s]));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
        <p className="text-sm text-muted-foreground">
          Money in, money out. Outstanding receivables, dunning queue, and recent invoices.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="MRR" value={rupees(metrics.mrrPaise, true)} caption={`ARR ${rupees(metrics.arrPaise, true)}`} />
        <KpiTile label="ARPU" value={`${rupees(metrics.arpuPaise)}/mo`} caption={`Across ${metrics.active + metrics.pastDue + metrics.grace} paying schools`} />
        <KpiTile label="Outstanding" value={rupees(metrics.outstandingPaise, true)} caption={`${overdueInvoices.length} overdue invoices`} accent={overdueInvoices.length > 0 ? "warn" : "ok"} />
        <KpiTile label="Students under management" value={metrics.studentsUnderManagement.toLocaleString("en-IN")} caption="Across all schools" />
      </section>

      {/* Plan distribution */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="text-sm font-semibold tracking-tight">Plan distribution</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {(["free", "pro", "enterprise"] as const).map((tier) => {
            const tierSubs = subs.filter((s) => s.plan === tier);
            const tierMrr = tierSubs.reduce((acc, s) => {
              if (s.status !== "ACTIVE" && s.status !== "PAST_DUE" && s.status !== "GRACE") return acc;
              return acc + (s.cycle === "MONTHLY" ? s.amountThisCyclePaise : Math.round(s.amountThisCyclePaise / 12));
            }, 0);
            const def = PLANS[tier];
            return (
              <div key={tier} className="rounded-xl border bg-secondary/20 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{def.label}</div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums">{tierSubs.length}</div>
                <div className="text-[11px] text-muted-foreground">
                  {rupees(tierMrr, true)} MRR · ₹{def.ratePerStudentPaisePerMonth / 100}/student/mo
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Overdue */}
      {overdueInvoices.length > 0 && (
        <section className="rounded-2xl border-2 border-amber-500/30 bg-amber-500/[0.04] p-5 shadow-soft-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-amber-800">Overdue invoices · dunning queue</h2>
            <span className="text-[11px] text-amber-700">Total {rupees(overdueInvoices.reduce((s, i) => s + i.totalPaise, 0), true)}</span>
          </div>
          <ul className="mt-3 space-y-2">
            {overdueInvoices.map((inv) => {
              const sub = subById.get(inv.schoolId);
              return (
                <li key={inv.id} className="rounded-lg border bg-card p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <Link href={`/admin/schools/${inv.schoolId}`} className="text-sm font-semibold hover:underline">
                      {inv.schoolName}
                    </Link>
                    <span className="font-mono text-xs tabular-nums">{rupees(inv.totalPaise)}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {inv.number} · due {new Date(inv.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    {sub && ` · ${sub.status.toLowerCase().replace("_", " ")}`}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Recent invoices */}
      <section className="rounded-2xl border bg-card shadow-soft-sm">
        <div className="flex items-baseline justify-between border-b px-5 py-3">
          <h2 className="text-sm font-semibold tracking-tight">Recent invoices</h2>
          <span className="text-[11px] text-muted-foreground">{recent.length} of {listInvoices().length}</span>
        </div>
        <ul className="divide-y">
          {recent.map((inv) => (
            <li key={inv.id} className="grid grid-cols-[1.4fr_1fr_120px_120px_30px] items-center gap-3 px-5 py-2.5 transition-colors hover:bg-secondary/30">
              <Link href={`/admin/schools/${inv.schoolId}`} className="min-w-0">
                <div className="truncate text-sm font-semibold hover:underline">{inv.schoolName}</div>
                <div className="truncate font-mono text-[11px] text-muted-foreground">{inv.number}</div>
              </Link>
              <div className="text-[11px] text-muted-foreground tabular-nums">
                {new Date(inv.issueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </div>
              <span
                className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                  inv.status === "PAID"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                    : inv.status === "OVERDUE"
                      ? "border-rose-500/40 bg-rose-500/10 text-rose-700"
                      : "border-blue-500/40 bg-blue-500/10 text-blue-700"
                }`}
              >
                {inv.status.toLowerCase()}
              </span>
              <div className="text-right font-mono text-xs tabular-nums">{rupees(inv.totalPaise)}</div>
              <Link href={`/admin/schools/${inv.schoolId}`} className="text-muted-foreground hover:text-foreground">
                <ArrowUpRight className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function KpiTile({ label, value, caption, accent }: { label: string; value: string | number; caption: string; accent?: "warn" | "ok" }) {
  return (
    <div className={`rounded-2xl border bg-card p-4 shadow-soft-sm ${accent === "warn" ? "border-amber-500/30 bg-amber-500/[0.03]" : ""}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted-foreground">{caption}</div>
    </div>
  );
}
