"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CalendarRange,
  Clock,
  Download,
  FileText,
  MessageSquare,
  Send,
  TrendingUp,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { NumberCounter } from "@/components/animations";
import { cn, formatDate } from "@/lib/utils";

interface Props {
  date: string;
  schoolPct: number;
  classes: { id: string; name: string; studentCount: number; pct: number }[];
  trend7: { date: string; pct: number }[];
  trend30: { date: string; pct: number }[];
  notMarked: { id: string; name: string; classTeacher: string | null }[];
  lowAttendance: {
    id: string;
    name: string;
    avatarUrl: string | null;
    className: string | null;
    pct: number;
    parentPhone: string | null;
  }[];
}

const TABS = [
  { id: "overview", label: "Overview", icon: TrendingUp },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
] as const;

type Tab = (typeof TABS)[number]["id"];

export function AdminAttendanceClient(props: Props) {
  const [tab, setTab] = React.useState<Tab>("overview");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        subtitle="School-wide haazri snapshot, class-wise breakdown, low-attendance alerts."
        right={
          <>
            <Button variant="outline" size="sm">
              <Download className="size-3.5" /> Excel
            </Button>
            <Button variant="outline" size="sm">
              <FileText className="size-3.5" /> PDF
            </Button>
          </>
        }
      />

      {/* Tabs */}
      <div role="tablist" className="flex flex-wrap gap-1 border-b">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {t.label}
              {active && (
                <motion.span
                  layoutId="admin-att-tab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-x-1 -bottom-px h-[2px] rounded-full bg-primary"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
        >
          {tab === "overview" && <OverviewTab {...props} />}
          {tab === "reports" && <ReportsTab {...props} />}
          {tab === "calendar" && <CalendarTab {...props} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ----- Overview ----------------------------------------------------------

function OverviewTab({ date, schoolPct, classes, trend7, notMarked, lowAttendance }: Props) {
  const trendDelta = trend7.length >= 2 ? trend7[trend7.length - 1]!.pct - trend7[0]!.pct : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
      {/* Big circular progress */}
      <div className="rounded-2xl border bg-card p-6 shadow-soft-sm">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Today · {formatDate(date)}
        </div>
        <div className="mt-4 flex items-center justify-center">
          <CircularProgress value={schoolPct} />
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 text-xs">
          <span className="rounded-full bg-secondary px-2.5 py-1 font-medium tabular-nums">
            School-wide
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium tabular-nums",
              trendDelta >= 0 ? "bg-emerald-500/10 text-emerald-700" : "bg-rose-500/10 text-rose-700"
            )}
          >
            {trendDelta >= 0 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
            {Math.abs(trendDelta)}% vs week ago
          </span>
        </div>
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Last 7 days
          </div>
          <Sparkline data={trend7.map((t) => t.pct)} />
        </div>
      </div>

      {/* Class-wise bars */}
      <div className="rounded-2xl border bg-card p-6 shadow-soft-sm">
        <div className="flex items-center justify-between">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Class-wise · today
          </div>
          <span className="text-xs text-muted-foreground tabular-nums">
            {classes.length} classes
          </span>
        </div>
        <ul className="mt-4 space-y-3">
          {classes.map((c, i) => (
            <li key={c.id} className="space-y-1">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{c.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  <span className={cn("font-semibold", toneFor(c.pct))}>{c.pct}%</span>
                  <span className="ml-2">{c.studentCount} students</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${c.pct}%` }}
                  transition={{ duration: 0.9, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r",
                    c.pct >= 90
                      ? "from-emerald-400 to-emerald-600"
                      : c.pct >= 75
                      ? "from-amber-400 to-amber-600"
                      : "from-rose-400 to-rose-600"
                  )}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Not yet marked */}
      {notMarked.length > 0 && (
        <div className="rounded-2xl border border-amber-300/40 bg-amber-50/60 p-5 shadow-soft-sm dark:border-amber-900/40 dark:bg-amber-950/20 lg:col-span-2">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                {notMarked.length} {notMarked.length === 1 ? "class" : "classes"} ne aaj attendance mark nahi ki
              </div>
              <p className="mt-0.5 text-xs text-amber-900/85 dark:text-amber-200/80">
                Class teachers ko ek tap me reminder bhej sakte hain.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {notMarked.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-white/70 px-3 py-1 text-xs font-medium dark:border-amber-900/50 dark:bg-amber-950/40"
                  >
                    {c.name}
                    {c.classTeacher && <span className="text-muted-foreground">· {c.classTeacher}</span>}
                  </span>
                ))}
              </div>
            </div>
            <Button size="sm" className="bg-amber-600 text-white hover:bg-amber-700">
              <Send className="size-3.5" /> Notify
            </Button>
          </div>
        </div>
      )}

      {/* Low attendance flags */}
      {lowAttendance.length > 0 && (
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold inline-flex items-center gap-2">
                <AlertTriangle className="size-4 text-rose-600" /> Low attendance · &lt; 75%
              </div>
              <p className="text-xs text-muted-foreground">
                {lowAttendance.length} students. Parents ko warning bhej sakte hain.
              </p>
            </div>
            <Button variant="outline" size="sm" className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/5">
              <MessageSquare className="size-3.5" /> Send to all
            </Button>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {lowAttendance.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-3 rounded-xl border bg-background p-3"
              >
                <Avatar className="size-9 border">
                  {s.avatarUrl && <AvatarImage src={s.avatarUrl} alt="" />}
                  <AvatarFallback className="text-xs">{s.name[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.name}</div>
                  <div className="text-[11px] text-muted-foreground">{s.className ?? "Unassigned"}</div>
                </div>
                <Badge variant={s.pct >= 60 ? "warning" : "destructive"} className="rounded-full text-[10px] tabular-nums">
                  {s.pct}%
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function CircularProgress({ value }: { value: number }) {
  const r = 64;
  const C = 2 * Math.PI * r;
  const offset = C * (1 - value / 100);
  return (
    <div className="relative">
      <svg viewBox="0 0 160 160" className="size-44">
        <circle cx="80" cy="80" r={r} stroke="hsl(var(--muted))" strokeWidth="14" fill="none" />
        <motion.circle
          cx="80"
          cy="80"
          r={r}
          stroke="url(#att-grad)"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
          transform="rotate(-90 80 80)"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
        <defs>
          <linearGradient id="att-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="hsl(217 91% 60%)" />
            <stop offset="100%" stopColor="hsl(160 84% 50%)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <div className="text-4xl font-semibold tracking-tight tabular-nums">
          <NumberCounter to={value} duration={1.4} />
          <span className="text-xl text-muted-foreground">%</span>
        </div>
        <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Present
        </div>
      </div>
    </div>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const w = 280;
  const h = 36;
  if (data.length === 0) return null;
  const step = w / (data.length - 1);
  const path = data
    .map((v, i) => `${i === 0 ? "M" : "L"} ${i * step} ${h - (v / 100) * h}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-full">
      <motion.path
        d={path}
        fill="none"
        stroke="hsl(217 91% 60%)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      />
      {data.map((v, i) => (
        <motion.circle
          key={i}
          cx={i * step}
          cy={h - (v / 100) * h}
          r="2.5"
          fill="white"
          stroke="hsl(217 91% 60%)"
          strokeWidth="1.5"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.2 + i * 0.05 }}
        />
      ))}
    </svg>
  );
}

function toneFor(pct: number) {
  if (pct >= 90) return "text-emerald-600";
  if (pct >= 75) return "text-amber-600";
  return "text-rose-600";
}

// ----- Reports -----------------------------------------------------------

function ReportsTab({ classes, lowAttendance }: Props) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Date range</div>
            <div className="mt-1 inline-flex items-center gap-2 text-sm font-medium">
              <CalendarRange className="size-3.5" />
              Last 30 days
            </div>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Download className="size-3.5" /> Export Excel
            </Button>
            <Button variant="outline" size="sm">
              <FileText className="size-3.5" /> Branded PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Daily report · class summary
        </div>
        <div className="mt-3 overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5 text-left">Class</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-3 py-2.5 text-right">Present</th>
                <th className="px-3 py-2.5 text-right">Absent</th>
                <th className="px-3 py-2.5 text-right">%</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {classes.map((c) => (
                <tr key={c.id} className="hover:bg-secondary/30">
                  <td className="px-3 py-2.5 font-medium">{c.name}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{c.studentCount}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-emerald-700">
                    {Math.round((c.pct / 100) * c.studentCount)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-rose-700">
                    {c.studentCount - Math.round((c.pct / 100) * c.studentCount)}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className={cn("font-semibold tabular-nums", toneFor(c.pct))}>{c.pct}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Student-wise · sorted by attendance %</div>
            <p className="text-xs text-muted-foreground">Bottom 10 ko low-attendance flag mila hai.</p>
          </div>
        </div>
        <ul className="divide-y">
          {lowAttendance.slice(0, 10).map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 py-2.5">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-rose-500/10 text-[11px] font-semibold text-rose-700 tabular-nums">
                {i + 1}
              </span>
              <Avatar className="size-8 border">
                {s.avatarUrl && <AvatarImage src={s.avatarUrl} alt="" />}
                <AvatarFallback className="text-[10px]">{s.name[0]}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{s.name}</div>
                <div className="text-[11px] text-muted-foreground">{s.className}</div>
              </div>
              <Badge variant="destructive" className="rounded-full text-[10px] tabular-nums">
                {s.pct}%
              </Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ----- Calendar tab ------------------------------------------------------

function CalendarTab({ trend30 }: Props) {
  // Build month grid for the most recent month covered by trend30
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = monthStart.getDay(); // 0 = Sunday
  const trendMap = new Map(trend30.map((t) => [t.date, t.pct]));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-sm font-semibold">
              {monthStart.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
            </div>
            <p className="text-xs text-muted-foreground">
              Click a day to drill into class-wise then student-wise.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-sm bg-emerald-500/85" /> ≥90%
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-sm bg-amber-500/85" /> 75-90%
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-sm bg-rose-500/85" /> &lt;75%
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div key={i} className="py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`pad-${i}`} className="aspect-square" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const d = new Date(today.getFullYear(), today.getMonth(), i + 1);
            const iso = d.toISOString().slice(0, 10);
            const pct = trendMap.get(iso);
            const isToday = iso === new Date().toISOString().slice(0, 10);
            const isFuture = d.getTime() > today.getTime();
            const tone =
              pct == null
                ? "bg-secondary/40 text-muted-foreground"
                : pct >= 90
                ? "bg-emerald-500/85 text-white"
                : pct >= 75
                ? "bg-amber-500/85 text-white"
                : "bg-rose-500/85 text-white";
            return (
              <button
                key={iso}
                disabled={isFuture}
                className={cn(
                  "aspect-square rounded-lg p-1 text-left transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-ring",
                  tone,
                  isFuture && "cursor-not-allowed opacity-30",
                  isToday && "ring-2 ring-foreground/40 ring-offset-2 ring-offset-card"
                )}
              >
                <div className="text-[10px] font-medium">{i + 1}</div>
                {pct != null && <div className="text-[9px] tabular-nums opacity-80">{pct}%</div>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
