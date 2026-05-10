"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Trophy, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { NumberCounter } from "@/components/animations";
import { studentMonth, studentMonthSummary, type ParentMonthDay } from "@/lib/attendance-store";
import { cn, formatDate } from "@/lib/utils";

interface Props {
  child: { id: string; name: string; avatarUrl: string | null; className: string | null };
  initialMonth: number;
  initialYear: number;
  initialDays: ParentMonthDay[];
  initialSummary: { P: number; A: number; L: number; off: number; working: number; pct: number };
  yearlyPct: number;
  yearlyPresent: number;
  yearlyWorking: number;
  classAvgPct: number;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function ParentAttendanceClient({
  child,
  initialMonth,
  initialYear,
  initialDays,
  initialSummary,
  yearlyPct,
  yearlyPresent,
  yearlyWorking,
  classAvgPct,
}: Props) {
  const [year, setYear] = React.useState(initialYear);
  const [month, setMonth] = React.useState(initialMonth);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [selected, setSelected] = React.useState<ParentMonthDay | null>(null);

  const days = React.useMemo(() => {
    if (year === initialYear && month === initialMonth) return initialDays;
    return studentMonth(child.id, year, month);
  }, [child.id, year, month, initialYear, initialMonth, initialDays]);

  const summary = React.useMemo(() => {
    if (year === initialYear && month === initialMonth) return initialSummary;
    return studentMonthSummary(days);
  }, [days, year, month, initialYear, initialMonth, initialSummary]);

  function shift(delta: number) {
    setDirection(delta > 0 ? 1 : -1);
    let m = month + delta;
    let y = year;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setMonth(m);
    setYear(y);
  }

  const today = new Date();
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
  const canForward = !isCurrentMonth;

  const emoji = summary.pct >= 90 ? "😊" : summary.pct >= 75 ? "😐" : "😟";
  const emojiCopy = summary.pct >= 90
    ? "Shabaash! Great attendance"
    : summary.pct >= 75
    ? "Theek hai — thoda aur improve kar sakte hain"
    : "Attendance kam hai — please dhyan dein";

  const diffFromClass = summary.pct - classAvgPct;

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" subtitle={`${child.name} ki haazri ka snapshot, month-wise.`} />

      {/* Big % card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.06] via-card to-card p-6 shadow-soft-sm"
      >
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <Avatar className="size-14 border-2 border-background shadow-soft sm:size-16">
            {child.avatarUrl && <AvatarImage src={child.avatarUrl} alt="" />}
            <AvatarFallback className="text-base font-semibold text-white" style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}>
              {child.name[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {MONTH_NAMES[month]} {year}
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <div className="text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
                <NumberCounter to={summary.pct} duration={1.4} />
                <span className="text-2xl text-muted-foreground">%</span>
              </div>
              <motion.span
                key={emoji}
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 14 }}
                className="text-4xl"
                aria-hidden
              >
                {emoji}
              </motion.span>
            </div>
            <div className="mt-1 text-sm text-muted-foreground">{emojiCopy}</div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <Badge variant="success" className="rounded-full">
                {summary.P} present
              </Badge>
              {summary.A > 0 && (
                <Badge variant="destructive" className="rounded-full">
                  {summary.A} absent
                </Badge>
              )}
              {summary.L > 0 && (
                <Badge variant="warning" className="rounded-full">
                  {summary.L} late
                </Badge>
              )}
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-muted-foreground tabular-nums">
                Working days {summary.working}
              </span>
            </div>
          </div>

          {/* Class avg comparison */}
          <div className="rounded-xl bg-background/70 px-4 py-3 ring-1 ring-border">
            <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              vs class avg
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-lg font-semibold tabular-nums">
                {classAvgPct}%
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
                  diffFromClass >= 0
                    ? "bg-emerald-500/15 text-emerald-700"
                    : "bg-rose-500/10 text-rose-700"
                )}
              >
                {diffFromClass >= 0 ? "+" : ""}
                {diffFromClass}%
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Month calendar */}
      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-center justify-between">
          <button
            onClick={() => shift(-1)}
            className="grid size-9 place-items-center rounded-full border bg-background transition-colors hover:bg-secondary"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="text-sm font-semibold">
            {MONTH_NAMES[month]} {year}
          </div>
          <button
            onClick={() => shift(1)}
            disabled={!canForward}
            className="grid size-9 place-items-center rounded-full border bg-background transition-colors hover:bg-secondary disabled:opacity-30"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div key={i} className="py-1">{d}</div>
          ))}
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`${year}-${month}`}
            custom={direction}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -24 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-7 gap-1.5"
          >
            {/* leading padding */}
            {Array.from({ length: new Date(year, month, 1).getDay() }).map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square" />
            ))}
            {days.map((d, i) => (
              <DayCell key={d.date} day={d} index={i} onClick={() => setSelected(d)} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Yearly summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        <YearStat title="Total present" value={yearlyPresent} suffix=" days" tone="success" />
        <YearStat title="Working days" value={yearlyWorking} suffix=" days" tone="primary" />
        <YearStat title="Yearly %" value={yearlyPct} suffix="%" tone={yearlyPct >= 90 ? "success" : yearlyPct >= 75 ? "warning" : "rose"} />
      </div>

      {/* Encouragement */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex items-start gap-3 rounded-xl border border-emerald-200/60 bg-emerald-50/60 p-4 text-sm dark:border-emerald-900/30 dark:bg-emerald-950/20"
      >
        <Trophy className="mt-0.5 size-4 shrink-0 text-emerald-600" />
        <div>
          <div className="font-medium text-emerald-900 dark:text-emerald-200">
            {summary.pct >= 90
              ? "Great consistency 🌟"
              : summary.pct >= 75
              ? "Almost there"
              : "Let's improve together"}
          </div>
          <p className="text-xs text-emerald-900/85 dark:text-emerald-200/80">
            {summary.pct >= 90
              ? "Aapke bachhe ki attendance excellent hai. Iss tarah continue karein."
              : "10 din me ek aur improvement aapko 90%+ par le ja sakta hai."}
          </p>
        </div>
      </motion.div>

      {/* Day detail bottom sheet */}
      <AnimatePresence>
        {selected && (
          <DayDetailSheet day={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function DayCell({
  day,
  index,
  onClick,
}: {
  day: ParentMonthDay;
  index: number;
  onClick: () => void;
}) {
  const tone =
    day.status === "P"
      ? "bg-emerald-500/85 text-white"
      : day.status === "A"
      ? "bg-rose-500/85 text-white"
      : day.status === "L"
      ? "bg-amber-500/85 text-white"
      : "bg-secondary/40 text-muted-foreground";

  const isToday = day.date === new Date().toISOString().slice(0, 10);
  const dayNum = parseInt(day.date.slice(8, 10), 10);
  const interactive = !day.isFuture && (day.status === "A" || day.status === "L");

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, delay: Math.min(0.012 * index, 0.18) }}
      whileTap={interactive ? { scale: 0.95 } : undefined}
      onClick={interactive ? onClick : undefined}
      disabled={!interactive}
      className={cn(
        "relative aspect-square rounded-lg p-1.5 text-left transition-shadow",
        tone,
        day.isFuture && "opacity-25",
        isToday && "ring-2 ring-foreground/40 ring-offset-2 ring-offset-card",
        interactive && "hover:shadow-soft-sm"
      )}
      aria-label={`${formatDate(day.date)}: ${labelForStatus(day.status)}`}
    >
      <div className="text-xs font-semibold tabular-nums">{dayNum}</div>
      {day.status !== "U" && day.status !== "S" && (
        <div className="absolute bottom-1 right-1.5 size-1.5 rounded-full bg-white/80" aria-hidden />
      )}
    </motion.button>
  );
}

function labelForStatus(s: ParentMonthDay["status"]) {
  return s === "P" ? "Present" : s === "A" ? "Absent" : s === "L" ? "Late" : s === "S" ? "Holiday" : "Future";
}

function YearStat({
  title,
  value,
  suffix,
  tone,
}: {
  title: string;
  value: number;
  suffix: string;
  tone: "success" | "warning" | "rose" | "primary";
}) {
  const t = {
    success: "text-emerald-600",
    warning: "text-amber-600",
    rose: "text-rose-600",
    primary: "text-primary",
  }[tone];
  return (
    <div className="rounded-xl border bg-card p-4 shadow-soft-sm">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{title}</div>
      <div className={cn("mt-1.5 text-2xl font-semibold tabular-nums", t)}>
        <NumberCounter to={value} suffix={suffix} duration={1.4} />
      </div>
    </div>
  );
}

function DayDetailSheet({ day, onClose }: { day: ParentMonthDay; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-end bg-foreground/35 backdrop-blur-sm sm:place-items-center"
      onClick={onClose}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="w-full rounded-t-2xl border-t bg-card p-6 shadow-soft-lg sm:max-w-md sm:rounded-2xl sm:border"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {formatDate(day.date)}
            </div>
            <div className="mt-1 text-lg font-semibold">
              {day.status === "A" ? "Absent" : day.status === "L" ? "Late" : "Status"}
            </div>
          </div>
          <button onClick={onClose} className="grid size-8 place-items-center rounded-full hover:bg-secondary" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-4 rounded-lg border bg-background p-3 text-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Reason
          </div>
          <p className="mt-1 text-muted-foreground">
            {day.status === "A"
              ? "Class teacher ne koi reason log nahi kiya. School aane par teacher se baat karein."
              : day.status === "L"
              ? "Late by ~10 minutes. Repeat hua to school se contact aayega."
              : "—"}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
