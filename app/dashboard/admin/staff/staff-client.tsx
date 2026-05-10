"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  IndianRupee,
  Phone,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  type PayrollRunDTO,
  type PayrollStatus,
  type StaffMemberDTO,
  type StaffRole,
  STAFF_GROUP_BY_ROLE,
  STAFF_ROLE_LABELS,
} from "@/lib/staff-store";
import { cn } from "@/lib/utils";

interface Stats {
  total: number;
  teaching: number;
  nonTeaching: number;
  monthlyPayrollPaise: number;
}

interface Props {
  staff: StaffMemberDTO[];
  payrollHistory: PayrollRunDTO[];
  stats: Stats;
}

function rupees(p: number, compact = false) {
  if (compact && p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
  if (compact && p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

function fmtMonth(iso: string) {
  return new Date(`${iso}-01`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

const TABS = [
  { code: "directory", label: "Directory" },
  { code: "payroll", label: "Payroll" },
] as const;
type Tab = (typeof TABS)[number]["code"];

const GROUPS = ["Leadership", "Teaching", "Administration", "Support"] as const;

export function StaffClient({ staff, payrollHistory, stats }: Props) {
  const [tab, setTab] = React.useState<Tab>("directory");
  const [search, setSearch] = React.useState("");
  const [role, setRole] = React.useState<StaffRole | "all">("all");

  const filteredStaff = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((s) => {
      if (role !== "all" && s.role !== role) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.designation.toLowerCase().includes(q) ||
        s.employeeId.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    });
  }, [staff, search, role]);

  const grouped = React.useMemo(() => {
    const out: Record<(typeof GROUPS)[number], StaffMemberDTO[]> = {
      Leadership: [], Teaching: [], Administration: [], Support: [],
    };
    filteredStaff.forEach((s) => {
      out[STAFF_GROUP_BY_ROLE[s.role]].push(s);
    });
    return out;
  }, [filteredStaff]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Staff & Payroll"
        subtitle={`${stats.total} employees · ${rupees(stats.monthlyPayrollPaise, true)} monthly payroll`}
        right={
          <Button size="sm" variant="outline" disabled className="gap-1.5">
            <UserPlus className="size-3.5" /> Add staff
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={<Users className="size-4 text-blue-600" />} label="Total" value={stats.total} tone="bg-blue-500/10" />
        <StatCard icon={<Briefcase className="size-4 text-violet-600" />} label="Teaching" value={stats.teaching} tone="bg-violet-500/10" />
        <StatCard icon={<Briefcase className="size-4 text-emerald-600" />} label="Non-teaching" value={stats.nonTeaching} tone="bg-emerald-500/10" />
        <StatCard icon={<IndianRupee className="size-4 text-amber-600" />} label="Monthly" value={rupees(stats.monthlyPayrollPaise, true)} tone="bg-amber-500/10" />
      </div>

      <nav className="flex gap-1 rounded-xl border bg-card p-1.5 shadow-soft-sm">
        {TABS.map((t) => (
          <button
            key={t.code}
            onClick={() => setTab(t.code)}
            className={cn(
              "relative flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors",
              tab === t.code ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab === t.code && (
              <motion.span layoutId="staff-tab" className="absolute inset-0 -z-0 rounded-md bg-secondary" transition={{ type: "spring", stiffness: 360, damping: 32 }} />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </nav>

      {tab === "directory" && (
        <>
          <div className="rounded-2xl border bg-card p-3 shadow-soft-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" placeholder="Search name, ID, phone..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <span className="text-xs text-muted-foreground">{filteredStaff.length} of {staff.length}</span>
            </div>
            <nav className="mt-2 flex flex-wrap gap-1">
              <RolePill active={role === "all"} onClick={() => setRole("all")}>All roles</RolePill>
              {(Object.keys(STAFF_ROLE_LABELS) as StaffRole[]).map((r) => (
                <RolePill key={r} active={role === r} onClick={() => setRole(r)}>
                  {STAFF_ROLE_LABELS[r]}
                </RolePill>
              ))}
            </nav>
          </div>

          {GROUPS.map((g) =>
            grouped[g].length > 0 ? (
              <section key={g}>
                <h2 className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {g} · {grouped[g].length}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped[g].map((s) => <StaffCard key={s.id} staff={s} />)}
                </div>
              </section>
            ) : null
          )}
        </>
      )}

      {tab === "payroll" && <PayrollHistoryView history={payrollHistory} />}
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string | number; tone: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border bg-card p-4 shadow-soft-sm"
    >
      <div className="flex items-center gap-2">
        <div className={cn("grid size-7 place-items-center rounded-lg", tone)}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums">{value}</div>
    </motion.div>
  );
}

function RolePill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && <motion.span layoutId="staff-role" className="absolute inset-0 -z-0 rounded-full bg-secondary" transition={{ type: "spring", stiffness: 360, damping: 32 }} />}
      <span className="relative z-10">{children}</span>
    </button>
  );
}

function StaffCard({ staff }: { staff: StaffMemberDTO }) {
  const tenureMs = Date.now() - new Date(staff.joinedAt).getTime();
  const years = Math.floor(tenureMs / (365 * 86400000));
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group flex gap-3 rounded-2xl border bg-card p-3 shadow-soft-sm transition-all hover:shadow-soft-md"
    >
      <Avatar className="size-12 border">
        {staff.avatarUrl && <AvatarImage src={staff.avatarUrl} alt="" />}
        <AvatarFallback className="text-sm">{staff.fullName.split(" ").slice(0, 2).map((n) => n[0]).join("")}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-baseline justify-between gap-1">
          <h3 className="truncate text-sm font-semibold">{staff.fullName}</h3>
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <p className="truncate text-[11px] text-muted-foreground">{staff.designation}</p>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          <Badge variant="outline" className="rounded-full text-[9px]">{STAFF_ROLE_LABELS[staff.role]}</Badge>
          <span className="font-mono text-muted-foreground tabular-nums">{staff.employeeId}</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Phone className="size-3" />
          <span className="tabular-nums">+91 {staff.phone}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between border-t pt-1.5">
          <span className="text-[10px] text-muted-foreground">{years > 0 ? `${years} yr` : "<1 yr"} tenure</span>
          <span className="text-xs font-bold tabular-nums">{rupees(staff.monthlySalaryPaise)}/mo</span>
        </div>
      </div>
    </motion.div>
  );
}

function PayrollHistoryView({ history }: { history: PayrollRunDTO[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-soft-sm">
      <ul className="divide-y">
        {history.map((run) => (
          <PayrollRow key={run.id} run={run} />
        ))}
      </ul>
    </div>
  );
}

function PayrollRow({ run }: { run: PayrollRunDTO }) {
  const tones: Record<PayrollStatus, string> = {
    DRAFT: "border-slate-500/40 bg-slate-500/10 text-slate-700",
    PROCESSED: "border-amber-500/40 bg-amber-500/10 text-amber-700",
    PAID: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700",
  };
  return (
    <motion.li
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/30"
    >
      <div
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl",
          run.status === "PAID" ? "bg-emerald-500/10 text-emerald-700" : run.status === "PROCESSED" ? "bg-amber-500/10 text-amber-700" : "bg-slate-500/10 text-slate-700"
        )}
      >
        {run.status === "PAID" ? <CheckCircle2 className="size-5" /> : <Clock className="size-5" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">{fmtMonth(run.monthIso)}</div>
        <div className="text-[11px] text-muted-foreground">
          {run.staffCount} staff · Net {rupees(run.totalNetPaise, true)}
        </div>
      </div>
      <div className="text-right">
        <Badge variant="outline" className={cn("rounded-full text-[10px]", tones[run.status])}>
          {run.status.toLowerCase()}
        </Badge>
        {run.paidAt && (
          <div className="mt-0.5 text-[10px] text-muted-foreground tabular-nums">
            Paid {new Date(run.paidAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </div>
        )}
      </div>
      <Button variant="ghost" size="icon" className="size-8" disabled>
        {run.status === "PAID" ? <Download className="size-4" /> : <ChevronRight className="size-4" />}
      </Button>
    </motion.li>
  );
}
