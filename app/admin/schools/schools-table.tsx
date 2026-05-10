"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { PlanTier } from "@/lib/feature-flags";
import type { SubscriptionStatus } from "@/lib/billing-store";
import { cn } from "@/lib/utils";

interface SchoolRow {
  schoolId: string;
  name: string;
  city: string;
  state: string;
  students: number;
  plan: PlanTier;
  planLabel: string;
  status: SubscriptionStatus;
  cycle: "MONTHLY" | "ANNUAL";
  amountPaise: number;
  signedUpAt: string;
  contactEmail: string;
  contactPhone: string;
}

interface Props {
  rows: SchoolRow[];
}

const STATUS_TONES: Record<SubscriptionStatus, string> = {
  TRIAL: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  ACTIVE: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  PAST_DUE: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  GRACE: "bg-orange-500/10 text-orange-700 border-orange-500/20",
  SUSPENDED: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  CANCELLED: "bg-slate-500/10 text-slate-700 border-slate-500/20",
};

const PLAN_TONES: Record<PlanTier, string> = {
  free: "bg-slate-500/10 text-slate-700 border-slate-500/20",
  pro: "bg-violet-500/10 text-violet-700 border-violet-500/20",
  enterprise: "bg-amber-500/10 text-amber-700 border-amber-500/20",
};

const STATUS_FILTERS: Array<{ code: SubscriptionStatus | "all"; label: string }> = [
  { code: "all", label: "All" },
  { code: "ACTIVE", label: "Active" },
  { code: "TRIAL", label: "Trial" },
  { code: "PAST_DUE", label: "Past due" },
  { code: "GRACE", label: "Grace" },
  { code: "SUSPENDED", label: "Suspended" },
];

export function SchoolsTable({ rows }: Props) {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<SubscriptionStatus | "all">("all");
  const [plan, setPlan] = React.useState<PlanTier | "all">("all");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (plan !== "all" && r.plan !== plan) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.schoolId.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q) ||
        r.contactEmail.toLowerCase().includes(q)
      );
    });
  }, [rows, search, status, plan]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-3 shadow-soft-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search school name, ID, city, email…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-xs text-muted-foreground">{filtered.length} of {rows.length}</span>
        </div>
        <nav className="flex flex-wrap gap-1">
          {STATUS_FILTERS.map((f) => (
            <FilterPill key={f.code} active={status === f.code} onClick={() => setStatus(f.code)} layoutId="schools-status">
              {f.label}
            </FilterPill>
          ))}
          <span className="mx-1 my-1 w-px bg-border" aria-hidden />
          {(["all", "free", "pro", "enterprise"] as const).map((p) => (
            <FilterPill key={p} active={plan === p} onClick={() => setPlan(p)} layoutId="schools-plan">
              {p === "all" ? "All plans" : p}
            </FilterPill>
          ))}
        </nav>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft-sm">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_120px_30px] gap-3 border-b bg-secondary/30 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <span>School</span>
          <span>Plan</span>
          <span>Status</span>
          <span className="text-right">Students</span>
          <span className="text-right">This cycle</span>
          <span></span>
        </div>
        <ul className="divide-y">
          {filtered.length === 0 && (
            <li className="px-4 py-12 text-center text-xs text-muted-foreground">No schools match.</li>
          )}
          {filtered.map((row) => (
            <li key={row.schoolId}>
              <Link
                href={`/admin/schools/${row.schoolId}`}
                className="group grid grid-cols-[2fr_1fr_1fr_1fr_120px_30px] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-secondary/30"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{row.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {row.schoolId} · {row.city}, {row.state}
                  </div>
                </div>
                <span className={cn("inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", PLAN_TONES[row.plan])}>
                  {row.planLabel}
                </span>
                <span className={cn("inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", STATUS_TONES[row.status])}>
                  {row.status.toLowerCase().replace("_", " ")}
                </span>
                <span className="text-right font-mono text-xs tabular-nums">{row.students.toLocaleString("en-IN")}</span>
                <span className="text-right font-mono text-xs tabular-nums">
                  {row.amountPaise === 0 ? "—" : `₹${(row.amountPaise / 100000).toFixed(1)}L`}
                  <span className="ml-1 text-[10px] text-muted-foreground">/{row.cycle === "MONTHLY" ? "mo" : "yr"}</span>
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
  layoutId,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  layoutId: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 -z-0 rounded-full bg-secondary"
          transition={{ type: "spring", stiffness: 360, damping: 32 }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
