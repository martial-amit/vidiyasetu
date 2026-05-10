"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Banknote,
  CalendarDays,
  CreditCard,
  IndianRupee,
  Search,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NumberCounter } from "@/components/animations";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn, formatINR, formatDate } from "@/lib/utils";
import { CollectFeeDrawer } from "./collect-drawer";

interface StudentBalance {
  studentId: string;
  studentName: string;
  studentAvatar: string | null;
  className: string | null;
  totalDue: number;
  paidAmount: number;
  pendingAmount: number;
  worstStatus: "PENDING" | "PAID" | "PARTIAL" | "OVERDUE" | "FAILED";
  lastPaidAt: string | null;
  hasOverdue: boolean;
}

interface Props {
  todayTotal: number;
  todayCount: number;
  monthTotal: number;
  monthCount: number;
  pendingTotal: number;
  defaulters: number;
  classes: { id: string; name: string }[];
  initialStudents: StudentBalance[];
}

const STATUS_FILTERS = ["all", "PENDING", "OVERDUE", "PARTIAL", "PAID"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

export function CollectionPageClient({
  todayTotal,
  todayCount,
  monthTotal,
  monthCount,
  pendingTotal,
  defaulters,
  classes,
  initialStudents,
}: Props) {
  const [rawQuery, setRawQuery] = React.useState("");
  const query = useDebouncedValue(rawQuery, 180);
  const [classFilter, setClassFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [drawerOpen, setDrawerOpen] = React.useState<string | null>(null); // studentId

  const { data: students = initialStudents } = useQuery({
    queryKey: ["fees", "balances"],
    queryFn: async () => initialStudents,
    initialData: initialStudents,
    staleTime: 10_000,
  });

  const filtered = React.useMemo(() => {
    return students.filter((s) => {
      if (classFilter !== "all" && s.className) {
        const matchClass = classes.find((c) => c.id === classFilter);
        if (matchClass && s.className !== matchClass.name) return false;
      }
      if (statusFilter !== "all" && s.worstStatus !== statusFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        s.studentName.toLowerCase().includes(q) ||
        (s.className ?? "").toLowerCase().includes(q)
      );
    });
  }, [students, classFilter, statusFilter, query, classes]);

  return (
    <>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="Today collected"
          value={todayTotal / 100}
          format
          caption={`${todayCount} payments`}
          tone="primary"
          spark={[0.5, 0.65, 0.6, 0.78, 0.8, 0.92, 0.95]}
        />
        <StatCard
          icon={Banknote}
          label="This month"
          value={monthTotal / 100}
          format
          caption={`${monthCount} payments`}
          tone="success"
          spark={[0.4, 0.5, 0.55, 0.7, 0.75, 0.82, 0.88]}
        />
        <StatCard
          icon={CalendarDays}
          label="Pending total"
          value={pendingTotal / 100}
          format
          caption="across all students"
          tone="amber"
        />
        <StatCard
          icon={TrendingDown}
          label="Defaulters"
          value={defaulters}
          caption="with overdue fees"
          tone="rose"
        />
      </section>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Naam ya class search karein..."
            className="h-10 pl-10"
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="h-9 rounded-full border bg-background px-3 text-xs font-medium"
          >
            <option value="all">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <div className="inline-flex items-center rounded-full border bg-secondary/40 p-0.5 text-xs font-medium">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                aria-pressed={statusFilter === s}
                className="relative rounded-full px-3 py-1 transition-colors"
              >
                {statusFilter === s && (
                  <motion.span
                    layoutId="fees-status-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full bg-background shadow-soft-sm"
                  />
                )}
                <span className={statusFilter === s ? "" : "text-muted-foreground"}>
                  {s === "all" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Student list */}
      <div className="overflow-hidden rounded-xl border bg-card shadow-soft-sm">
        <div className="hidden grid-cols-[minmax(0,1.6fr)_120px_140px_120px_120px] items-center gap-3 border-b bg-secondary/40 px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:grid">
          <div>Student</div>
          <div>Class</div>
          <div className="text-right">Pending</div>
          <div>Last paid</div>
          <div className="text-right pr-1">Action</div>
        </div>
        <ul className="divide-y">
          {filtered.length === 0 && (
            <li className="px-4 py-12 text-center text-sm text-muted-foreground">No matching students.</li>
          )}
          <AnimatePresence initial={false}>
            {filtered.map((s, i) => (
              <motion.li
                layout
                key={s.studentId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, delay: Math.min(i * 0.005, 0.18) }}
                className="grid grid-cols-[1fr_auto] gap-3 px-4 py-3 transition-colors hover:bg-secondary/30 sm:grid-cols-[minmax(0,1.6fr)_120px_140px_120px_120px] sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-9 border">
                    {s.studentAvatar && <AvatarImage src={s.studentAvatar} alt="" />}
                    <AvatarFallback
                      className="text-xs font-semibold text-white"
                      style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}
                    >
                      {s.studentName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{s.studentName}</div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      Total due {formatINR(s.totalDue / 100)} · paid {formatINR(s.paidAmount / 100)}
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block">
                  {s.className ? (
                    <Badge variant="soft" className="rounded-md">{s.className}</Badge>
                  ) : (
                    <span className="text-xs italic text-muted-foreground">—</span>
                  )}
                </div>

                <div className="hidden text-right sm:block">
                  <div className={cn("text-sm font-semibold tabular-nums", toneTextFor(s.worstStatus))}>
                    {formatINR(s.pendingAmount / 100)}
                  </div>
                  <Badge variant={badgeVariantFor(s.worstStatus)} className="mt-0.5 rounded-full text-[10px] uppercase tracking-wider">
                    {s.worstStatus}
                  </Badge>
                </div>

                <div className="hidden text-xs text-muted-foreground sm:block">
                  {s.lastPaidAt ? formatDate(s.lastPaidAt, { short: true }) : <span className="italic">never</span>}
                </div>

                <div className="hidden justify-end sm:flex">
                  <Button
                    size="sm"
                    onClick={() => setDrawerOpen(s.studentId)}
                    disabled={s.pendingAmount === 0}
                    className={cn(s.pendingAmount === 0 ? "" : "bg-primary text-primary-foreground hover:bg-primary/90")}
                  >
                    <IndianRupee className="size-3.5" />
                    {s.pendingAmount === 0 ? "Cleared" : "Collect"}
                  </Button>
                </div>

                {/* Mobile compact action */}
                <Button
                  size="sm"
                  className="sm:hidden"
                  onClick={() => setDrawerOpen(s.studentId)}
                  disabled={s.pendingAmount === 0}
                >
                  <CreditCard className="size-3.5" />
                  {s.pendingAmount === 0 ? "Cleared" : formatINR(s.pendingAmount / 100)}
                </Button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {drawerOpen && (
        <CollectFeeDrawer
          studentId={drawerOpen}
          open={!!drawerOpen}
          onOpenChange={(o) => !o && setDrawerOpen(null)}
        />
      )}
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  format,
  caption,
  tone,
  spark,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  format?: boolean;
  caption?: string;
  tone: "primary" | "success" | "amber" | "rose";
  spark?: number[];
}) {
  const t = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600",
    amber: "bg-amber-500/10 text-amber-600",
    rose: "bg-rose-500/10 text-rose-600",
  }[tone];
  const sparkColor = {
    primary: "from-primary/60 to-primary/15",
    success: "from-emerald-500/60 to-emerald-500/15",
    amber: "from-amber-500/60 to-amber-500/15",
    rose: "from-rose-500/60 to-rose-500/15",
  }[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl border bg-card p-5 shadow-soft-sm"
    >
      <span className={cn("grid size-9 place-items-center rounded-lg", t)}>
        <Icon className="size-4" />
      </span>
      <div className="mt-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">
        {format ? (
          <NumberCounter
            to={value}
            format={(n) =>
              "₹" +
              new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n))
            }
            duration={1.6}
          />
        ) : (
          <NumberCounter to={value} duration={1.4} />
        )}
      </div>
      {caption && <div className="mt-1 text-xs text-muted-foreground">{caption}</div>}
      {spark && (
        <div className="mt-3 flex h-8 items-end gap-0.5">
          {spark.map((v, i) => (
            <motion.div
              key={i}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: Math.max(0.08, v) }}
              transition={{ duration: 0.6, delay: 0.4 + i * 0.04 }}
              style={{ transformOrigin: "bottom" }}
              className={cn("flex-1 rounded-sm bg-gradient-to-t", sparkColor)}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

function badgeVariantFor(s: StudentBalance["worstStatus"]) {
  return s === "PAID" ? "success" : s === "OVERDUE" ? "destructive" : "warning";
}
function toneTextFor(s: StudentBalance["worstStatus"]) {
  return s === "OVERDUE" ? "text-rose-600" : s === "PARTIAL" || s === "PENDING" ? "text-amber-600" : "text-foreground";
}
