"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Heart,
  Lock,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/components/ui/toast";
import { HelplineStrip } from "@/components/wellbeing/helpline-strip";
import {
  type AnonymousReport,
  type AtRiskStudent,
  type CaseStatus,
  type CounselorCase,
  type DailyAggregate,
  REPORT_CATEGORIES,
  type ResourceArticle,
} from "@/lib/wellbeing-store";
import { appendCaseNote, setReportStatus } from "@/app/actions/wellbeing";
import { cn } from "@/lib/utils";

interface Stats {
  last7CheckIns: number;
  last7AverageMood: number;
  last7LowPct: number;
  openCases: number;
  newReports: number;
  atRiskCount: number;
}

interface Props {
  stats: Stats;
  atRisk: AtRiskStudent[];
  cases: CounselorCase[];
  reports: AnonymousReport[];
  moodByDay: DailyAggregate[];
  teacherResources: ResourceArticle[];
}

export function CounselorClient({ stats, atRisk, cases: initialCases, reports: initialReports, moodByDay, teacherResources }: Props) {
  const [cases, setCases] = React.useState(initialCases);
  const [reports, setReports] = React.useState(initialReports);

  async function caseNote(caseId: string, note: string, status?: CaseStatus) {
    const updated = await appendCaseNote({ caseId, note, status });
    if (!updated) return;
    setCases((prev) => prev.map((c) => (c.id === caseId ? updated : c)));
    toast.success("Note added");
  }

  async function reportStatus(reportId: string, status: AnonymousReport["status"], notes?: string) {
    const updated = await setReportStatus({ reportId, status, notes });
    if (!updated) return;
    setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
    toast.success(`Report marked ${status.toLowerCase()}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Wellbeing"
        subtitle="Counselor-only view of mood trends, anonymous reports, and active cases."
        right={
          <span className="inline-flex items-center gap-1 rounded-full border bg-rose-500/10 px-2.5 py-1 text-[10px] font-semibold text-rose-700">
            <Lock className="size-3" />
            Confidential
          </span>
        }
      />

      <HelplineStrip />

      {/* Headline KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Mood last 7 days" value={`${stats.last7AverageMood} / 5`} caption={`${stats.last7CheckIns} check-ins`} icon={<Heart className="size-4 text-rose-600" />} tone="bg-rose-500/10" />
        <KpiCard label="Low-mood share" value={`${stats.last7LowPct}%`} caption="Levels 1-2 in last 7d" icon={<TrendingUp className="size-4 text-amber-600" />} tone="bg-amber-500/10" accent={stats.last7LowPct > 15 ? "warn" : "ok"} />
        <KpiCard label="Open cases" value={stats.openCases} caption={`${stats.atRiskCount} at-risk students detected`} icon={<ShieldAlert className="size-4 text-violet-600" />} tone="bg-violet-500/10" accent={stats.openCases > 0 ? "warn" : "ok"} />
        <KpiCard label="New reports" value={stats.newReports} caption="Anonymous · awaiting review" icon={<AlertTriangle className="size-4 text-blue-600" />} tone="bg-blue-500/10" accent={stats.newReports > 0 ? "warn" : "ok"} />
      </div>

      {/* Trend strip */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-baseline justify-between">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
            <Heart className="size-4 text-rose-500" /> School-wide mood — last 14 days
          </h2>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">aggregated · anonymised</span>
        </div>
        <MoodTrendStrip days={moodByDay} />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <CasesSection cases={cases} onNote={caseNote} />
          <ReportsSection reports={reports} onStatus={reportStatus} />
        </div>
        <aside className="space-y-5 self-start lg:sticky lg:top-4">
          <AtRiskSection rows={atRisk} />
          <TeacherResources resources={teacherResources} />
          <PrivacyCard />
        </aside>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  caption,
  icon,
  tone,
  accent,
}: {
  label: string;
  value: string | number;
  caption: string;
  icon: React.ReactNode;
  tone: string;
  accent?: "warn" | "ok";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("rounded-2xl border bg-card p-4 shadow-soft-sm", accent === "warn" && "border-amber-500/30 bg-amber-500/[0.03]")}
    >
      <div className="flex items-center gap-2">
        <div className={cn("grid size-7 place-items-center rounded-lg", tone)}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted-foreground">{caption}</div>
    </motion.div>
  );
}

function MoodTrendStrip({ days }: { days: DailyAggregate[] }) {
  const max = Math.max(...days.map((d) => d.count), 1);
  return (
    <div className="mt-3 flex items-end gap-1.5">
      {days.map((d, i) => {
        const tone =
          d.averageLevel >= 4 ? "from-emerald-500 to-emerald-300" :
          d.averageLevel >= 3 ? "from-amber-500 to-amber-300" :
          d.count === 0 ? "from-slate-300 to-slate-200" :
          "from-rose-500 to-rose-300";
        const heightPct = (d.count / max) * 100;
        return (
          <motion.div
            key={d.date}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: i * 0.04, duration: 0.35 }}
            className="group relative flex min-w-[28px] flex-1 origin-bottom flex-col items-center"
          >
            <div className="relative flex h-28 w-full items-end overflow-hidden rounded-t-md bg-secondary/30">
              <motion.div
                className={cn("w-full bg-gradient-to-t", tone)}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(8, heightPct)}%` }}
                transition={{ delay: i * 0.04 + 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />
              {d.lowCount > 0 && (
                <motion.span
                  className="absolute right-1 top-1 rounded-full bg-rose-500 text-[8px] font-bold text-white px-1 tabular-nums"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.04 + 0.4 }}
                >
                  {d.lowCount}
                </motion.span>
              )}
            </div>
            <span className="mt-1 text-[9px] tabular-nums text-muted-foreground">
              {new Date(d.date).getDate()}/{new Date(d.date).getMonth() + 1}
            </span>
            <div className="pointer-events-none absolute -top-9 z-10 hidden rounded-md border bg-card px-2 py-1 text-[10px] font-medium shadow-soft-md group-hover:block">
              {d.count} check-ins · avg {d.averageLevel}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function CasesSection({
  cases,
  onNote,
}: {
  cases: CounselorCase[];
  onNote: (caseId: string, note: string, status?: CaseStatus) => void;
}) {
  if (cases.length === 0) {
    return (
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <ShieldAlert className="size-4 text-violet-500" /> Active cases
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">No active cases. 💚</p>
      </section>
    );
  }
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <ShieldAlert className="size-4 text-violet-500" /> Active cases ({cases.length})
      </h2>
      <ul className="mt-3 space-y-3">
        {cases.map((c) => (
          <CaseRow key={c.id} entry={c} onNote={onNote} />
        ))}
      </ul>
    </section>
  );
}

function CaseRow({
  entry,
  onNote,
}: {
  entry: CounselorCase;
  onNote: (caseId: string, note: string, status?: CaseStatus) => void;
}) {
  const [expanded, setExpanded] = React.useState(entry.status === "OPEN");
  const [note, setNote] = React.useState("");
  const riskTone =
    entry.riskLevel === "HIGH" ? "border-rose-500/40 bg-rose-500/10 text-rose-700" :
    entry.riskLevel === "MEDIUM" ? "border-amber-500/40 bg-amber-500/10 text-amber-700" :
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-700";
  const statusTone: Record<CaseStatus, string> = {
    OPEN: "border-rose-500/40 bg-rose-500/10 text-rose-700",
    FOLLOW_UP: "border-amber-500/40 bg-amber-500/10 text-amber-700",
    RESOLVED: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700",
  };
  return (
    <motion.li layout className="rounded-xl border bg-secondary/20 p-3">
      <button onClick={() => setExpanded((e) => !e)} className="flex w-full items-start gap-3 text-left">
        <div className={cn("grid size-9 shrink-0 place-items-center rounded-lg border", riskTone)}>
          <ShieldAlert className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-semibold">{entry.studentName}</span>
            <span className="text-[11px] text-muted-foreground">{entry.className}</span>
          </div>
          <div className="text-[11px] text-muted-foreground">{entry.reason}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className={cn("rounded-full text-[9px]", statusTone[entry.status])}>
              {entry.status.toLowerCase().replace("_", " ")}
            </Badge>
            <Badge variant="outline" className="rounded-full text-[9px]">
              {entry.riskLevel.toLowerCase()} risk
            </Badge>
            {entry.nextFollowUp && (
              <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                <Calendar className="size-3" />
                Follow-up {new Date(entry.nextFollowUp).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
            )}
          </div>
        </div>
        <ChevronDown className={cn("mt-1 size-4 shrink-0 transition-transform", expanded && "rotate-180")} />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-3 pt-3">
              <div className="rounded-lg border bg-card p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Session log</div>
                <ul className="mt-2 space-y-2">
                  {entry.notes.map((n, i) => (
                    <li key={i} className="text-xs">
                      <span className="text-muted-foreground tabular-nums">
                        {new Date(n.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} —
                      </span>{" "}
                      {n.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Add a session note…"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  disabled={!note.trim()}
                  onClick={() => {
                    onNote(entry.id, note);
                    setNote("");
                  }}
                  className="gap-1"
                >
                  Add note
                </Button>
                {entry.status !== "RESOLVED" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1"
                    onClick={() => onNote(entry.id, note || "Marked resolved", "RESOLVED")}
                  >
                    <CheckCircle2 className="size-3.5" /> Mark resolved
                  </Button>
                )}
                {entry.status === "OPEN" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1"
                    onClick={() => onNote(entry.id, note || "Moved to follow-up", "FOLLOW_UP")}
                  >
                    <ArrowRight className="size-3.5" /> Move to follow-up
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

function ReportsSection({
  reports,
  onStatus,
}: {
  reports: AnonymousReport[];
  onStatus: (reportId: string, status: AnonymousReport["status"], notes?: string) => void;
}) {
  if (reports.length === 0) {
    return (
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <AlertTriangle className="size-4 text-blue-500" /> Anonymous reports
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">No anonymous reports.</p>
      </section>
    );
  }
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <AlertTriangle className="size-4 text-blue-500" /> Anonymous reports ({reports.length})
      </h2>
      <ul className="mt-3 space-y-3">
        {reports.map((r) => (
          <ReportRow key={r.id} report={r} onStatus={onStatus} />
        ))}
      </ul>
    </section>
  );
}

function ReportRow({
  report,
  onStatus,
}: {
  report: AnonymousReport;
  onStatus: (reportId: string, status: AnonymousReport["status"], notes?: string) => void;
}) {
  const cat = REPORT_CATEGORIES[report.category];
  const statusTones: Record<AnonymousReport["status"], string> = {
    NEW: "border-blue-500/40 bg-blue-500/10 text-blue-700",
    REVIEWING: "border-amber-500/40 bg-amber-500/10 text-amber-700",
    RESOLVED: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700",
    ESCALATED: "border-rose-500/40 bg-rose-500/10 text-rose-700",
  };

  return (
    <motion.li layout className="rounded-xl border bg-secondary/20 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <Badge variant="outline" className={cn("rounded-full text-[10px]", cat.tone)}>
          {cat.emoji} {cat.label}
        </Badge>
        <Badge variant="outline" className={cn("rounded-full text-[9px]", statusTones[report.status])}>
          {report.status.toLowerCase()}
        </Badge>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-snug">{report.body}</p>
      <div className="mt-2 flex items-baseline justify-between text-[10px] text-muted-foreground">
        <span>
          {report.classNameVoluntary ? `Class: ${report.classNameVoluntary} · voluntary` : "No class shared"}
        </span>
        <span className="tabular-nums">
          {new Date(report.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
        </span>
      </div>
      {report.counselorNotes && (
        <div className="mt-2 rounded-md border bg-card/80 p-2 text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground">Counselor note:</span> {report.counselorNotes}
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {report.status !== "REVIEWING" && (
          <Button size="sm" variant="outline" className="h-7 gap-1 text-[11px]" onClick={() => onStatus(report.id, "REVIEWING")}>
            Mark reviewing
          </Button>
        )}
        {report.status !== "RESOLVED" && (
          <Button size="sm" variant="outline" className="h-7 gap-1 text-[11px]" onClick={() => onStatus(report.id, "RESOLVED")}>
            <CheckCircle2 className="size-3" /> Resolve
          </Button>
        )}
        {report.status !== "ESCALATED" && report.category !== "OTHER" && (
          <Button size="sm" variant="destructive" className="h-7 gap-1 text-[11px]" onClick={() => onStatus(report.id, "ESCALATED")}>
            <ShieldAlert className="size-3" /> Escalate
          </Button>
        )}
      </div>
    </motion.li>
  );
}

function AtRiskSection({ rows }: { rows: AtRiskStudent[] }) {
  if (rows.length === 0) {
    return (
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <Sparkles className="size-4 text-rose-500" /> At-risk students
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">No at-risk patterns detected.</p>
      </section>
    );
  }
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <Sparkles className="size-4 text-rose-500" /> At-risk students
      </h2>
      <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
        7+ low-mood days or avg ≤ 2.5
      </p>
      <ul className="mt-3 space-y-2">
        {rows.map((r) => (
          <motion.li key={r.studentId} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className="rounded-lg border bg-secondary/20 p-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-xs font-semibold">{r.studentName}</span>
              <Badge variant="outline" className="rounded-full border-rose-500/40 bg-rose-500/10 text-[9px] text-rose-700">
                {r.consecutiveLowDays}d streak
              </Badge>
            </div>
            <div className="text-[10px] text-muted-foreground">
              {r.className} · avg {r.averageLast7} / 5
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function TeacherResources({ resources }: { resources: ResourceArticle[] }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
        <BookOpen className="size-4 text-blue-500" /> For teachers
      </h2>
      <ul className="mt-3 space-y-2">
        {resources.map((r) => (
          <li key={r.id} className="rounded-lg border bg-secondary/20 p-2.5">
            <div className="text-xs font-semibold leading-snug">{r.title}</div>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{r.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PrivacyCard() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-violet-500/30 bg-violet-500/[0.04] p-4">
      <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-violet-700">
        <Lock className="size-3" />
        Privacy first
      </div>
      <p className="mt-1 text-[11px] leading-snug text-violet-700/80">
        Individual mood entries are never shown to admins or parents — only this counselor view. Anonymous reports do not record student identity. Looping in parents is always your judgement call.
      </p>
    </div>
  );
}
