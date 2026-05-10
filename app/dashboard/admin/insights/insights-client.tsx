"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  GraduationCap,
  Heart,
  IndianRupee,
  MessageCircle,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { cn } from "@/lib/utils";
import type { InsightsBundle } from "@/lib/insights-engine";

interface Props {
  bundle: InsightsBundle;
}

function rupees(p: number, compact = false) {
  if (compact && p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
  if (compact && p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

export function InsightsClient({ bundle }: Props) {
  const highRiskCount = bundle.dropoutRisks.filter((r) => r.score >= 70).length;
  const teacherBurnoutCount = bundle.teacherBurnout.filter((t) => t.burnoutScore >= 60).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Predictive Insights"
        subtitle="Patterns we noticed in your data — each card has an action you can take in one tap."
        right={
          <span className="inline-flex items-center gap-1 rounded-full border bg-secondary/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Brain className="size-3" />
            Updated {new Date(bundle.generatedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
          </span>
        }
      />

      {/* Headline strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <HeadlineCard
          icon={<AlertTriangle className="size-4 text-rose-600" />}
          tone="bg-rose-500/10"
          accent={highRiskCount > 0 ? "warn" : "ok"}
          label="Students at high risk"
          value={highRiskCount}
          caption={highRiskCount > 0 ? "Tap to plan interventions" : "All students stable"}
        />
        <HeadlineCard
          icon={<Heart className="size-4 text-amber-600" />}
          tone="bg-amber-500/10"
          accent={teacherBurnoutCount > 0 ? "warn" : "ok"}
          label="Teachers showing burnout"
          value={teacherBurnoutCount}
          caption={teacherBurnoutCount > 0 ? "Reduce workload or offer support" : "Faculty workload healthy"}
        />
        <HeadlineCard
          icon={<IndianRupee className="size-4 text-emerald-600" />}
          tone="bg-emerald-500/10"
          accent={bundle.feeForecast.trendIndicator === "BEHIND" ? "warn" : "ok"}
          label={`Fee forecast — ${bundle.feeForecast.pctOfTarget}% of target`}
          value={rupees(bundle.feeForecast.forecastEndOfMonthPaise, true)}
          caption={`${bundle.feeForecast.daysElapsed}/${bundle.feeForecast.daysInMonth} days · ${bundle.feeForecast.trendIndicator.toLowerCase().replace("_", " ")}`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <DropoutRiskSection rows={bundle.dropoutRisks} />
          <AcademicAtRiskSection rows={bundle.academicAtRisk} />
          <FeeForecastSection forecast={bundle.feeForecast} />
        </div>
        <aside className="space-y-5 self-start lg:sticky lg:top-4">
          <TeacherBurnoutSection rows={bundle.teacherBurnout} />
          <DemographicsSection items={bundle.demographics} />
          <DisclaimerCard />
        </aside>
      </div>
    </div>
  );
}

function HeadlineCard({
  icon,
  tone,
  label,
  value,
  caption,
  accent,
}: {
  icon: React.ReactNode;
  tone: string;
  label: string;
  value: string | number;
  caption: string;
  accent: "warn" | "ok";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-2xl border bg-card p-4 shadow-soft-sm",
        accent === "warn" && "border-rose-500/30 bg-rose-500/[0.04]"
      )}
    >
      <div className="flex items-center gap-2">
        <div className={cn("grid size-7 place-items-center rounded-lg", tone)}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="mt-2 text-3xl font-extrabold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted-foreground">{caption}</div>
    </motion.div>
  );
}

function DropoutRiskSection({ rows }: { rows: InsightsBundle["dropoutRisks"] }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <AlertTriangle className="size-4 text-rose-500" /> Dropout-risk students
        </h2>
        <span className="text-[11px] text-muted-foreground">
          {rows.length} flagged · scored on attendance + fees + grades
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 text-xs text-muted-foreground">
          No students currently at elevated risk. Keep up the great support!
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {rows.map((r, i) => (
            <DropoutRiskRow key={r.student.id} row={r} delay={i * 0.04} />
          ))}
        </ul>
      )}
    </section>
  );
}

function DropoutRiskRow({ row, delay }: { row: InsightsBundle["dropoutRisks"][number]; delay: number }) {
  const tone = row.score >= 80 ? "rose" : row.score >= 65 ? "amber" : "slate";
  const toneClasses = {
    rose: "border-rose-500/30 bg-rose-500/[0.05]",
    amber: "border-amber-500/30 bg-amber-500/[0.05]",
    slate: "border-border bg-secondary/20",
  } as const;
  const ringTone = {
    rose: "stroke-rose-500",
    amber: "stroke-amber-500",
    slate: "stroke-slate-400",
  } as const;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={cn("group flex items-start gap-3 rounded-xl border p-3 transition-colors", toneClasses[tone])}
    >
      <RiskRing score={row.score} ringClass={ringTone[tone]} />
      <Avatar className="size-9 shrink-0 border">
        {row.student.avatarUrl && <AvatarImage src={row.student.avatarUrl} alt="" />}
        <AvatarFallback className="text-[10px]">{row.student.fullName[0]}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="truncate text-sm font-semibold">{row.student.fullName}</span>
          <span className="text-[11px] text-muted-foreground">{row.student.className ?? "—"}</span>
        </div>
        <ul className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
          {row.reasons.map((r) => (
            <li key={r} className="flex items-start gap-1">
              <span className="mt-0.5 inline-block size-1 shrink-0 rounded-full bg-foreground/40" />
              {r}
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Button asChild variant="outline" size="sm" className="h-7 gap-1 text-[11px]">
            <a href={`https://wa.me/91${row.student.parents?.[0]?.phone ?? ""}`} target="_blank" rel="noreferrer">
              <MessageCircle className="size-3" /> WhatsApp parent
            </a>
          </Button>
          <Button asChild variant="ghost" size="sm" className="h-7 gap-1 text-[11px]">
            <Link href={`/dashboard/admin/students/${row.student.id}`}>
              <ArrowRight className="size-3" /> Open profile
            </Link>
          </Button>
        </div>
      </div>
    </motion.li>
  );
}

function RiskRing({ score, ringClass }: { score: number; ringClass: string }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const dash = (circumference * score) / 100;
  return (
    <div className="relative grid size-12 shrink-0 place-items-center">
      <svg className="absolute inset-0" viewBox="0 0 44 44">
        <circle cx={22} cy={22} r={radius} fill="none" strokeWidth={4} className="stroke-foreground/10" />
        <motion.circle
          cx={22}
          cy={22}
          r={radius}
          fill="none"
          strokeWidth={4}
          strokeLinecap="round"
          className={ringClass}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - dash }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span className="text-xs font-extrabold tabular-nums">{score}</span>
    </div>
  );
}

function AcademicAtRiskSection({ rows }: { rows: InsightsBundle["academicAtRisk"] }) {
  if (rows.length === 0) return null;
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <GraduationCap className="size-4 text-violet-500" /> Classes with academic gaps
      </h2>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        Students &gt;10 percentage points below class average
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {rows.map((r, i) => (
          <motion.div
            key={r.classId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-xl border bg-secondary/20 p-3"
          >
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold">{r.className}</span>
              <Badge variant="outline" className="rounded-full text-[9px]">
                {r.belowAvgStudents}/{r.totalStudents}
              </Badge>
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">
              Class average: <span className="font-semibold text-foreground">{r.classAvgMarksPct}%</span>
            </div>
            <div className="mt-2 truncate text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Below:</span>{" "}
              {r.worstNames.join(", ")}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function FeeForecastSection({ forecast }: { forecast: InsightsBundle["feeForecast"] }) {
  const trendIcon =
    forecast.trendIndicator === "AHEAD" ? <TrendingUp className="size-4 text-emerald-600" /> :
    forecast.trendIndicator === "BEHIND" ? <TrendingDown className="size-4 text-rose-600" /> :
    <Sparkles className="size-4 text-amber-600" />;
  const trendTone = forecast.trendIndicator === "AHEAD" ? "bg-emerald-500" : forecast.trendIndicator === "BEHIND" ? "bg-rose-500" : "bg-amber-500";

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <div className="flex items-baseline justify-between">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <IndianRupee className="size-4 text-emerald-500" /> Fee collection forecast
        </h2>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {trendIcon}
          {forecast.trendIndicator.toLowerCase().replace("_", " ")}
        </span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <ForecastStat label="Collected so far" value={rupees(forecast.thisMonthCollectedPaise, true)} sub={`${forecast.daysElapsed}/${forecast.daysInMonth} days`} />
        <ForecastStat label="Forecast end-of-month" value={rupees(forecast.forecastEndOfMonthPaise, true)} sub="incl. EOM rush bump" emphasised />
        <ForecastStat label="Target" value={rupees(forecast.monthlyTargetPaise, true)} sub={`${forecast.pctOfTarget}% projected`} />
      </div>
      {/* Progress bar */}
      <div className="mt-4">
        <div className="h-2 overflow-hidden rounded-full bg-secondary">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, forecast.pctOfTarget)}%` }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className={cn("h-full", trendTone)}
          />
        </div>
        <div className="mt-1.5 flex items-baseline justify-between text-[10px] text-muted-foreground tabular-nums">
          <span>0</span>
          <span>{rupees(forecast.monthlyTargetPaise, true)}</span>
        </div>
      </div>

      {forecast.trendIndicator === "BEHIND" && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <Zap className="size-4 shrink-0 text-amber-600" />
          <div className="text-xs">
            <div className="font-semibold text-amber-800">Action: send WhatsApp reminders</div>
            <p className="text-amber-700/80">Sending today nudges 70%+ payments within 48 hours based on historic patterns.</p>
          </div>
          <Button asChild size="sm" variant="outline" className="ml-auto h-7 gap-1 text-[11px]">
            <Link href="/dashboard/admin/fees?filter=overdue">
              Send <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>
      )}
    </section>
  );
}

function ForecastStat({ label, value, sub, emphasised }: { label: string; value: string; sub: string; emphasised?: boolean }) {
  return (
    <div className={cn("rounded-xl border bg-secondary/20 p-3", emphasised && "border-emerald-500/30 bg-emerald-500/5")}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-extrabold tabular-nums">{value}</div>
      <div className="text-[10px] text-muted-foreground">{sub}</div>
    </div>
  );
}

function TeacherBurnoutSection({ rows }: { rows: InsightsBundle["teacherBurnout"] }) {
  if (rows.length === 0) {
    return (
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <Heart className="size-4 text-rose-500" /> Teacher wellbeing
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">No burnout signals detected — faculty workload is healthy.</p>
      </section>
    );
  }
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <Heart className="size-4 text-rose-500" /> Teacher wellbeing
      </h2>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        Workload + engagement signals
      </p>
      <ul className="mt-3 space-y-2">
        {rows.map((t, i) => (
          <motion.li
            key={t.teacherId}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-lg border bg-secondary/20 p-2.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-xs font-semibold">{t.teacherName}</span>
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full text-[9px]",
                  t.burnoutScore >= 70
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-700"
                    : "border-amber-500/40 bg-amber-500/10 text-amber-700"
                )}
              >
                {t.burnoutScore}
              </Badge>
            </div>
            <div className="text-[10px] text-muted-foreground">{t.designation ?? "Teacher"}</div>
            <ul className="mt-1 space-y-0.5 text-[10px] text-muted-foreground">
              {t.signals.map((s) => (
                <li key={s} className="flex items-start gap-1">
                  <span className="mt-0.5 inline-block size-1 shrink-0 rounded-full bg-foreground/40" />
                  {s}
                </li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function DemographicsSection({ items }: { items: InsightsBundle["demographics"] }) {
  if (items.length === 0) return null;
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <Users className="size-4 text-blue-500" /> Patterns worth knowing
      </h2>
      <ul className="mt-3 space-y-2">
        {items.map((p, i) => (
          <motion.li
            key={`${p.label}-${i}`}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-lg border bg-secondary/20 p-2.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold">{p.label}</span>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold",
                  p.positive
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-700"
                )}
              >
                {p.delta}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{p.insight}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function DisclaimerCard() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-blue-500/20 bg-blue-500/[0.03] p-4">
      <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-blue-700">
        <Brain className="size-3" />
        How these are computed
      </div>
      <p className="mt-1 text-[11px] text-blue-700/80">
        Heuristic, not ML. Each card combines 2–3 signals already in the data. Use as a hint to start a conversation, not as a verdict.
      </p>
    </div>
  );
}
