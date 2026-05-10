import { Gauge } from "lucide-react";
import { getSchoolQuotas } from "@/lib/quotas";

export function QuotaPanel({ schoolId }: { schoolId: string }) {
  const summary = getSchoolQuotas(schoolId);
  if (!summary) return null;

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <Gauge className="size-4 text-emerald-500" /> Quotas
      </h2>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        Caps come from the {summary.plan} plan. Windows reset automatically.
      </p>
      <ul className="mt-3 space-y-2.5">
        {summary.rows.map((row) => {
          const tone =
            row.state === "EXCEEDED"
              ? "bg-rose-500"
              : row.state === "WARN"
                ? "bg-amber-500"
                : "bg-emerald-500";
          const isUnlimited = !Number.isFinite(row.limit);
          const usedDisplay =
            row.kind === "storageBytes" ? `${row.used.toFixed(2)} ${row.unit}` : row.used.toLocaleString("en-IN");
          const limitDisplay = isUnlimited
            ? "unlimited"
            : row.kind === "storageBytes"
              ? `${row.limit} ${row.unit}`
              : row.limit.toLocaleString("en-IN");
          return (
            <li key={row.kind}>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium">{row.label}</span>
                <span className="font-mono tabular-nums">
                  {usedDisplay}
                  <span className="ml-1 text-[10px] text-muted-foreground">/ {limitDisplay}</span>
                </span>
              </div>
              {!isUnlimited && (
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div className={`h-full ${tone}`} style={{ width: `${row.pct}%` }} />
                </div>
              )}
              {row.resetsIn && (
                <div className="text-right text-[10px] text-muted-foreground">resets in {row.resetsIn}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
