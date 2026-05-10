"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, Download, Share2, TrendingUp } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { NumberCounter } from "@/components/animations";
import { ReportCardDownloadLink } from "@/components/exams/report-card-pdf";
import type { ExamDTO, ExamResultRow } from "@/lib/exams-store";
import { computeStudentSummary } from "@/lib/exams-store";
import { cn, formatDate } from "@/lib/utils";

interface ResultEntry {
  exam: ExamDTO;
  row: ExamResultRow;
  summary: ReturnType<typeof computeStudentSummary>;
}

interface Props {
  child: { id: string; name: string; className: string | null; avatarUrl: string | null };
  initialResults: ResultEntry[];
}

const TABS = [
  { id: "recent", label: "Recent" },
  { id: "all", label: "All" },
  { id: "trend", label: "Trends" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function ParentResultsClient({ child, initialResults }: Props) {
  const [tab, setTab] = React.useState<TabId>("recent");
  const latest = initialResults[0];

  return (
    <div className="space-y-6">
      <PageHeader title="Results" subtitle={`${child.name} ke saare exams aur performance.`} />

      {!latest ? (
        <div className="rounded-2xl border bg-card p-12 text-center text-sm text-muted-foreground">
          Abhi tak koi published result nahi.
        </div>
      ) : (
        <>
          {/* Latest hero */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.06] via-card to-card p-6 shadow-soft-sm"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar className="size-14 border-2 border-background shadow-soft sm:size-16">
                {child.avatarUrl && <AvatarImage src={child.avatarUrl} alt="" />}
                <AvatarFallback
                  className="text-base font-semibold text-white"
                  style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}
                >
                  {child.name[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <Award className="size-3.5" /> {latest.exam.name} · {latest.exam.className}
                </div>
                <div className="mt-1 flex items-baseline gap-3">
                  <div className="text-5xl font-semibold tabular-nums">
                    <NumberCounter to={latest.summary.pct} suffix="%" duration={1.4} />
                  </div>
                  <Badge variant={badgeForGrade(latest.summary.grade)} className="rounded-full text-base px-3 py-1">
                    {latest.summary.grade}
                  </Badge>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {latest.summary.total} / {latest.summary.max} marks · {formatDate(latest.exam.endDate)}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <ReportCardDownloadLink
                  data={{ exam: latest.exam, row: latest.row, attendancePct: 92 }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft-sm hover:bg-primary/90"
                >
                  {({ loading }) => (
                    <>
                      <Download className="size-4" /> {loading ? "Preparing..." : "Download report card"}
                    </>
                  )}
                </ReportCardDownloadLink>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/5"
                >
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `${child.name} scored ${latest.summary.pct}% (${latest.summary.grade}) in ${latest.exam.name}! 🎉`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Share2 className="size-3.5" /> Share
                  </a>
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Tabs */}
          <div role="tablist" className="flex flex-wrap gap-1 border-b">
            {TABS.map((t) => {
              const active = tab === t.id;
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
                  {t.label}
                  {active && (
                    <motion.span
                      layoutId="parent-result-tab"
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
              {tab === "recent" && <RecentTab entry={latest} prevEntry={initialResults[1]} />}
              {tab === "all" && <AllTab entries={initialResults} />}
              {tab === "trend" && <TrendTab entries={initialResults} />}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

function RecentTab({ entry, prevEntry }: { entry: ResultEntry; prevEntry?: ResultEntry }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h3 className="text-sm font-semibold">Subject-wise breakdown</h3>
        <ul className="mt-4 space-y-3">
          {entry.summary.subjectMarks.map((s, i) => (
            <li key={s.subjectId} className="space-y-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{s.name}</span>
                <span className="font-semibold tabular-nums">
                  {s.status === "AB" ? "AB" : `${s.marks}/${s.max}`}
                  <span className={cn("ml-2 text-xs", toneFor(s.pct))}>
                    {s.status !== "AB" && `· ${s.pct}%`}
                  </span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${s.pct}%` }}
                  transition={{ duration: 0.9, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r",
                    s.pct >= 75
                      ? "from-emerald-400 to-emerald-600"
                      : s.pct >= 50
                      ? "from-amber-400 to-amber-600"
                      : "from-rose-400 to-rose-600"
                  )}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {prevEntry && (
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-sm font-semibold">vs previous exam</div>
          <p className="text-xs text-muted-foreground">{prevEntry.exam.name}</p>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-semibold tabular-nums">{entry.summary.pct}%</span>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium tabular-nums",
                entry.summary.pct - prevEntry.summary.pct >= 0
                  ? "bg-emerald-500/12 text-emerald-700"
                  : "bg-rose-500/10 text-rose-700"
              )}
            >
              {entry.summary.pct - prevEntry.summary.pct >= 0 ? "+" : ""}
              {entry.summary.pct - prevEntry.summary.pct}% from {prevEntry.summary.pct}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function AllTab({ entries }: { entries: ResultEntry[] }) {
  return (
    <ul className="space-y-2.5">
      {entries.map((e) => (
        <motion.li
          layout
          key={e.exam.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-soft-sm"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Award className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">{e.exam.name}</div>
            <div className="text-[11px] text-muted-foreground">
              {formatDate(e.exam.endDate)} · {e.exam.subjects.length} subjects
            </div>
          </div>
          <div className="text-right">
            <div className={cn("text-base font-semibold tabular-nums", toneFor(e.summary.pct))}>
              {e.summary.pct}%
            </div>
            <Badge variant={badgeForGrade(e.summary.grade)} className="rounded-full text-[10px]">
              {e.summary.grade}
            </Badge>
          </div>
          <ReportCardDownloadLink
            data={{ exam: e.exam, row: e.row, attendancePct: 92 }}
            className="ml-2 inline-flex items-center gap-1 rounded-md border bg-background px-3 py-1.5 text-xs font-medium hover:bg-secondary"
          >
            {({ loading }) => (
              <>
                <Download className="size-3" />
                {loading ? "..." : "PDF"}
              </>
            )}
          </ReportCardDownloadLink>
        </motion.li>
      ))}
    </ul>
  );
}

function TrendTab({ entries }: { entries: ResultEntry[] }) {
  // Reverse chronological → chronological for the line
  const chronological = entries.slice().reverse();
  const w = 480;
  const h = 140;
  const max = 100;
  if (chronological.length === 0) return null;
  const step = chronological.length > 1 ? w / (chronological.length - 1) : w;
  const path = chronological
    .map((e, i) => `${i === 0 ? "M" : "L"} ${i * step} ${h - (e.summary.pct / max) * h}`)
    .join(" ");

  const avg = Math.round(chronological.reduce((s, e) => s + e.summary.pct, 0) / chronological.length);
  const best = Math.max(...chronological.map((e) => e.summary.pct));
  const latest = chronological[chronological.length - 1]!.summary.pct;
  const delta = latest - chronological[0]!.summary.pct;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Average %" value={avg} tone="primary" />
        <Stat label="Best %" value={best} tone="success" />
        <Stat label="Trend" value={delta} tone={delta >= 0 ? "success" : "rose"} suffix="pts" />
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold inline-flex items-center gap-2">
            <TrendingUp className="size-4 text-primary" /> Performance trend
          </h3>
          <span className="text-xs text-muted-foreground">{chronological.length} exams</span>
        </div>
        <svg viewBox={`0 0 ${w} ${h + 24}`} className="mt-3 w-full">
          <defs>
            <linearGradient id="trendG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(217 91% 60%)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="hsl(217 91% 60%)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            d={`${path} L ${(chronological.length - 1) * step} ${h} L 0 ${h} Z`}
            fill="url(#trendG)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          />
          <motion.path
            d={path}
            fill="none"
            stroke="hsl(217 91% 60%)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          />
          {chronological.map((e, i) => (
            <g key={e.exam.id}>
              <motion.circle
                cx={i * step}
                cy={h - (e.summary.pct / max) * h}
                r="4"
                fill="white"
                stroke="hsl(217 91% 60%)"
                strokeWidth="2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.2 + i * 0.06 }}
              />
              <text x={i * step} y={h + 18} textAnchor="middle" fontSize="9" fill="#64748B">
                {e.exam.name.split(" ").slice(0, 2).join(" ")}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function Stat({ label, value, tone, suffix = "%" }: { label: string; value: number; tone: "primary" | "success" | "rose"; suffix?: string }) {
  const t = {
    primary: "text-primary",
    success: "text-emerald-600",
    rose: "text-rose-600",
  }[tone];
  return (
    <div className="rounded-xl border bg-card p-4 shadow-soft-sm">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-1 text-2xl font-semibold tabular-nums", t)}>
        {value > 0 && tone === "success" && suffix === "pts" && "+"}
        {value}
        {suffix}
      </div>
    </div>
  );
}

function toneFor(pct: number) {
  if (pct >= 75) return "text-emerald-600";
  if (pct >= 50) return "text-amber-600";
  return "text-rose-600";
}
function badgeForGrade(g: string) {
  if (g.startsWith("A")) return "success";
  if (g.startsWith("B")) return "default";
  if (g.startsWith("C")) return "warning";
  return "destructive";
}
