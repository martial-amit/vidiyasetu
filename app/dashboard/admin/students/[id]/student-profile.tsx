"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CalendarCheck,
  ChevronLeft,
  CreditCard,
  FileText,
  GraduationCap,
  IndianRupee,
  Pencil,
  Phone,
  Power,
  Trash2,
  TrendingUp,
  Upload,
  User,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FadeIn, NumberCounter } from "@/components/animations";
import { EmptyState } from "@/components/admin/empty-state";
import { cn, formatDate, formatINR } from "@/lib/utils";
import type { ClassDTO, StudentDTO } from "@/lib/domain";

const TABS = [
  { id: "overview", label: "Overview", icon: User },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "fees", label: "Fees", icon: IndianRupee },
  { id: "academics", label: "Academics", icon: GraduationCap },
  { id: "documents", label: "Documents", icon: FileText },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface Props {
  student: StudentDTO;
  classes: ClassDTO[];
  heatmap: { date: string; status: "P" | "A" | "L" | "H" | "S" }[];
}

export function StudentProfile({ student, heatmap }: Props) {
  const [tab, setTab] = React.useState<TabId>("overview");
  const primary = student.parents.find((p) => p.isPrimary) ?? student.parents[0];

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin/students"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" /> All students
      </Link>

      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-2xl border bg-card p-5 shadow-soft-sm sm:p-7"
      >
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-0 h-32 bg-gradient-to-b from-primary/[0.06] via-primary/[0.03] to-transparent"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
          <Avatar className="size-24 shrink-0 border-4 border-background shadow-soft sm:size-28">
            {student.avatarUrl && <AvatarImage src={student.avatarUrl} alt="" />}
            <AvatarFallback
              className="text-2xl font-semibold text-white"
              style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}
            >
              {(student.firstName[0] ?? "") + (student.lastName?.[0] ?? "")}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{student.fullName}</h1>
              <Badge
                variant={student.status === "active" ? "success" : "outline"}
                className="rounded-full uppercase tracking-wider"
              >
                {student.status}
              </Badge>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {student.className && (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="size-3.5" /> {student.className}
                  {student.rollNo && <span> · Roll {student.rollNo}</span>}
                </span>
              )}
              <span className="font-mono text-xs tabular-nums">{student.admissionNo}</span>
              {student.dob && (
                <span className="inline-flex items-center gap-1.5 text-xs">
                  Born {formatDate(student.dob)}
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm">
                <Pencil className="size-3.5" /> Edit
              </Button>
              {primary && (
                <Button asChild variant="outline" size="sm" className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/5">
                  <a href={`https://wa.me/91${primary.phone}`} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-3.5" /> WhatsApp
                  </a>
                </Button>
              )}
              <Button variant="outline" size="sm">
                <FileText className="size-3.5" /> Report card
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                <Power className="size-3.5" /> {student.status === "active" ? "Deactivate" : "Re-activate"}
              </Button>
              <Button variant="ghost" size="sm" className="text-rose-600">
                <Trash2 className="size-3.5" /> Delete
              </Button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Tabs */}
      <div role="tablist" className="relative flex flex-wrap gap-1 border-b">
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
                  layoutId="profile-tab-underline"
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
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {tab === "overview" && <Overview student={student} primary={primary} />}
          {tab === "attendance" && <AttendanceTab heatmap={heatmap} student={student} />}
          {tab === "fees" && <FeesTab student={student} />}
          {tab === "academics" && <AcademicsTab student={student} />}
          {tab === "documents" && <DocumentsTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ----- Overview ----------------------------------------------------------

function Overview({
  student,
  primary,
}: {
  student: StudentDTO;
  primary: StudentDTO["parents"][number] | undefined;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
      {/* Left column — stats + activity */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ProfileStat
            label="Attendance"
            tone={student.attendancePct >= 90 ? "success" : student.attendancePct >= 75 ? "warning" : "rose"}
            value={`${student.attendancePct}%`}
            captionAfter={
              <span className="text-[11px] text-muted-foreground">last 30 days</span>
            }
            icon={CalendarCheck}
            counterTo={student.attendancePct}
            counterSuffix="%"
          />
          <ProfileStat
            label="Fee status"
            tone={student.feeStatus === "paid" ? "success" : student.feeStatus === "partial" ? "warning" : "rose"}
            valueText={student.feeStatus.toUpperCase()}
            captionAfter={
              <span className="text-[11px] text-muted-foreground">
                {student.feeStatus === "paid" ? "All clear" : "Action required"}
              </span>
            }
            icon={IndianRupee}
          />
          <ProfileStat
            label="Last result"
            tone={student.lastMarksPct >= 75 ? "success" : "warning"}
            value={`${student.lastMarksPct}%`}
            captionAfter={
              <span className="text-[11px] text-muted-foreground">
                Mid-term · Class {student.classGrade}
              </span>
            }
            icon={TrendingUp}
            counterTo={student.lastMarksPct}
            counterSuffix="%"
          />
        </div>

        {/* Activity timeline */}
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <h3 className="text-sm font-semibold">Recent activity</h3>
          <ol className="relative mt-4 space-y-4 border-l border-border/70 pl-5">
            {[
              { icon: CalendarCheck, text: "Marked present today (08:14)", time: "Today", tone: "success" as const },
              { icon: Award, text: "Mid-term result: 87% — Grade A+", time: "3 days ago", tone: "violet" as const },
              { icon: CreditCard, text: "Fees paid ₹4,500 via UPI", time: "6 days ago", tone: "primary" as const },
              { icon: GraduationCap, text: `Joined ${student.className ?? "class"}`, time: formatDate(student.joinedAt), tone: "amber" as const },
            ].map((row, i) => {
              const Icon = row.icon;
              const tone = {
                success: "bg-emerald-500/15 text-emerald-600",
                primary: "bg-primary/15 text-primary",
                violet: "bg-violet-500/15 text-violet-600",
                amber: "bg-amber-500/15 text-amber-600",
              }[row.tone];
              return (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="relative"
                >
                  <span className={cn("absolute -left-[31px] top-1 grid size-6 place-items-center rounded-full ring-4 ring-card", tone)}>
                    <Icon className="size-3" />
                  </span>
                  <div className="text-sm font-medium leading-tight">{row.text}</div>
                  <div className="text-[11px] text-muted-foreground">{row.time}</div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Right column — parent + meta */}
      <div className="space-y-4">
        {primary && (
          <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Primary contact
            </div>
            <div className="mt-3 flex items-center gap-3">
              <Avatar className="size-12 border">
                <AvatarFallback className="bg-secondary">{primary.name[0]}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="font-semibold leading-tight">{primary.name}</div>
                <div className="text-xs capitalize text-muted-foreground">{primary.relation.toLowerCase()}</div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button asChild variant="outline" size="sm" className="flex-1 border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/5">
                <a href={`https://wa.me/91${primary.phone}`} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-3.5" /> WhatsApp
                </a>
              </Button>
              <Button asChild variant="outline" size="sm" className="flex-1">
                <a href={`tel:+91${primary.phone}`}>
                  <Phone className="size-3.5" /> Call
                </a>
              </Button>
            </div>
            <div className="mt-3 rounded-md bg-secondary/40 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Phone</span>
              <div className="font-mono tabular-nums">+91 {primary.phone}</div>
            </div>
            {student.parents.length > 1 && (
              <div className="mt-3 border-t pt-3">
                <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Other contacts
                </div>
                <ul className="mt-2 space-y-1.5">
                  {student.parents.filter((p) => p.id !== primary.id).map((p) => (
                    <li key={p.id} className="flex items-center justify-between text-xs">
                      <span>
                        {p.name} <span className="text-muted-foreground">· {p.relation.toLowerCase()}</span>
                      </span>
                      <span className="font-mono tabular-nums text-muted-foreground">{p.phone}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Details</div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <DLItem label="Gender" value={student.gender ?? "—"} />
            <DLItem label="Blood group" value={student.bloodGroup ?? "—"} mono />
            <DLItem label="DOB" value={student.dob ? formatDate(student.dob) : "—"} />
            <DLItem label="Joined" value={formatDate(student.joinedAt)} />
            <DLItem label="Address" value={student.address ?? "—"} className="col-span-2" />
          </dl>
        </div>
      </div>
    </div>
  );
}

function ProfileStat({
  label,
  value,
  valueText,
  captionAfter,
  icon: Icon,
  tone,
  counterTo,
  counterSuffix,
}: {
  label: string;
  value?: string;
  valueText?: string;
  captionAfter?: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  tone: "success" | "warning" | "rose" | "primary";
  counterTo?: number;
  counterSuffix?: string;
}) {
  const t = {
    success: "bg-emerald-500/10 text-emerald-600",
    warning: "bg-amber-500/10 text-amber-600",
    rose: "bg-rose-500/10 text-rose-600",
    primary: "bg-primary/10 text-primary",
  }[tone];

  return (
    <div className="rounded-xl border bg-card p-5 shadow-soft-sm">
      <div className="flex items-center justify-between">
        <span className={cn("grid size-8 place-items-center rounded-lg", t)}>
          <Icon className="size-4" />
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">
        {counterTo != null ? <NumberCounter to={counterTo} suffix={counterSuffix} /> : valueText ?? value}
      </div>
      <div className="mt-1">{captionAfter}</div>
    </div>
  );
}

function DLItem({ label, value, mono, className }: { label: string; value: string; mono?: boolean; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className={cn("mt-0.5 text-foreground/90", mono && "font-mono tabular-nums")}>{value}</dd>
    </div>
  );
}

// ----- Attendance --------------------------------------------------------

function AttendanceTab({ heatmap, student }: { heatmap: Props["heatmap"]; student: StudentDTO }) {
  // Group into weeks (7 cols by 13 rows ~ last 90 days)
  const days = heatmap;
  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  const counts = days.reduce(
    (acc, d) => {
      if (d.status === "P") acc.P++;
      else if (d.status === "A") acc.A++;
      else if (d.status === "L") acc.L++;
      return acc;
    },
    { P: 0, A: 0, L: 0 }
  );
  const workingDays = counts.P + counts.A + counts.L;
  const pct = workingDays ? Math.round((counts.P / workingDays) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SimpleStat label="Present" value={counts.P} tone="success" suffix=" days" />
        <SimpleStat label="Absent" value={counts.A} tone="rose" suffix=" days" />
        <SimpleStat label="Late" value={counts.L} tone="warning" suffix=" times" />
        <SimpleStat label="Attendance %" value={pct} tone="primary" suffix="%" />
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h3 className="text-sm font-semibold">Last 90 days</h3>
            <p className="text-xs text-muted-foreground">GitHub-style heatmap. Hover on a cell for date.</p>
          </div>
          <Legend />
        </div>
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-1">
            {weeks.map((w, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {w.map((d, di) => (
                  <motion.div
                    key={d.date}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: 0.005 * (wi * 7 + di) }}
                    title={`${formatDate(d.date)} — ${labelForStatus(d.status)}`}
                    className={cn(
                      "size-3.5 rounded-sm",
                      d.status === "P" && "bg-emerald-500/85",
                      d.status === "A" && "bg-rose-500/80",
                      d.status === "L" && "bg-amber-500/80",
                      d.status === "S" && "bg-secondary/70",
                      d.status === "H" && "bg-violet-500/40"
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {pct < 75 && (
          <div className="mt-5 flex items-start gap-3 rounded-lg border border-amber-200/70 bg-amber-50/60 px-3 py-2.5 text-sm dark:border-amber-900/30 dark:bg-amber-950/20">
            <Award className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <div className="font-medium text-amber-900 dark:text-amber-200">Low-attendance alert</div>
              <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
                {student.firstName} ki attendance 75% se kam hai. Parent ko alert WhatsApp kiya gaya hai.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
      <span className="inline-flex items-center gap-1">
        <span className="size-2.5 rounded-sm bg-emerald-500/85" /> Present
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="size-2.5 rounded-sm bg-rose-500/80" /> Absent
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="size-2.5 rounded-sm bg-amber-500/80" /> Late
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="size-2.5 rounded-sm bg-secondary/70" /> Off
      </span>
    </div>
  );
}

function labelForStatus(s: "P" | "A" | "L" | "H" | "S") {
  return s === "P" ? "Present" : s === "A" ? "Absent" : s === "L" ? "Late" : s === "S" ? "Holiday/Sun" : "Holiday";
}

function SimpleStat({
  label,
  value,
  tone,
  suffix,
}: {
  label: string;
  value: number;
  tone: "success" | "warning" | "rose" | "primary";
  suffix?: string;
}) {
  const t = {
    success: "text-emerald-600",
    warning: "text-amber-600",
    rose: "text-rose-600",
    primary: "text-primary",
  }[tone];
  return (
    <div className="rounded-xl border bg-card p-4 shadow-soft-sm">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-1.5 text-2xl font-semibold tabular-nums", t)}>
        <NumberCounter to={value} suffix={suffix} />
      </div>
    </div>
  );
}

// ----- Fees --------------------------------------------------------------

function FeesTab({ student }: { student: StudentDTO }) {
  const timeline = [
    { date: "10 Jan 2026", title: "Tuition fee · Jan", amount: 4500, status: student.feeStatus === "paid" ? "Paid" : "Due", method: "UPI" },
    { date: "12 Dec 2025", title: "Tuition fee · Dec", amount: 4500, status: "Paid", method: "Cash" },
    { date: "10 Nov 2025", title: "Tuition fee · Nov", amount: 4500, status: "Paid", method: "Razorpay" },
    { date: "10 Oct 2025", title: "Tuition fee · Oct", amount: 4500, status: "Paid", method: "UPI" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Pending</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">
            {formatINR(student.feeStatus === "paid" ? 0 : 4500)}
          </div>
          <div className="text-xs text-muted-foreground">Due by 20 Jan 2026</div>
        </div>
        <Button variant="glow" size="lg" disabled={student.feeStatus === "paid"}>
          <CreditCard className="size-4" /> Collect fee
        </Button>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h3 className="text-sm font-semibold">Payment history</h3>
        <ul className="mt-4 divide-y">
          {timeline.map((t, i) => (
            <li key={i} className="flex items-center gap-3 py-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-muted-foreground">
                <CreditCard className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium leading-tight">{t.title}</div>
                <div className="text-xs text-muted-foreground">{t.date} · {t.method}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold tabular-nums">{formatINR(t.amount)}</div>
                <Badge
                  variant={t.status === "Paid" ? "success" : "warning"}
                  className="mt-0.5 rounded-full text-[10px]"
                >
                  {t.status}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ----- Academics ---------------------------------------------------------

function AcademicsTab({ student }: { student: StudentDTO }) {
  const subjectMarks = [
    { subject: "English", score: Math.min(98, student.lastMarksPct + 4), max: 100 },
    { subject: "Mathematics", score: student.lastMarksPct, max: 100 },
    { subject: "Science", score: Math.max(35, student.lastMarksPct - 6), max: 100 },
    { subject: "Social Studies", score: Math.max(40, student.lastMarksPct - 9), max: 100 },
    { subject: "Computer", score: Math.min(100, student.lastMarksPct + 8), max: 100 },
  ];
  const avg = Math.round(subjectMarks.reduce((a, b) => a + b.score, 0) / subjectMarks.length);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SimpleStat label="Avg %" value={avg} tone="primary" suffix="%" />
        <SimpleStat label="Top subject" value={Math.max(...subjectMarks.map((s) => s.score))} tone="success" suffix="%" />
        <SimpleStat label="Class rank" value={6} tone="primary" />
        <SimpleStat label="Subjects" value={subjectMarks.length} tone="warning" />
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h3 className="text-sm font-semibold">Mid-term · Subject-wise</h3>
        <ul className="mt-5 space-y-4">
          {subjectMarks.map((s, i) => (
            <li key={s.subject} className="space-y-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{s.subject}</span>
                <span className="font-semibold tabular-nums">
                  {s.score}<span className="text-muted-foreground">/{s.max}</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(s.score / s.max) * 100}%` }}
                  transition={{ duration: 0.9, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "h-full rounded-full",
                    s.score >= 75
                      ? "bg-gradient-to-r from-emerald-400 to-emerald-600"
                      : s.score >= 50
                      ? "bg-gradient-to-r from-amber-400 to-amber-600"
                      : "bg-gradient-to-r from-rose-400 to-rose-600"
                  )}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <FadeIn>
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <h3 className="text-sm font-semibold">Exam timeline</h3>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { name: "Unit Test 1", date: "Aug 2025", score: Math.max(40, student.lastMarksPct - 12) },
              { name: "Unit Test 2", date: "Oct 2025", score: Math.max(45, student.lastMarksPct - 6) },
              { name: "Mid-term", date: "Nov 2025", score: student.lastMarksPct },
              { name: "Half-yearly", date: "Coming Mar", score: null as number | null },
            ].map((e, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border bg-card p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{e.name}</span>
                  {e.score != null ? (
                    <Badge variant="soft" className="rounded-md tabular-nums">{e.score}%</Badge>
                  ) : (
                    <Badge variant="outline" className="rounded-md">Upcoming</Badge>
                  )}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{e.date}</div>
              </motion.li>
            ))}
          </ol>
        </div>
      </FadeIn>
    </div>
  );
}

// ----- Documents ---------------------------------------------------------

function DocumentsTab() {
  return (
    <EmptyState
      icon={Upload}
      illustration="search"
      title="Documents abhi tak nahi hain"
      description="Birth certificate, photos, transfer certificate yahan upload karein. Drag-drop ya click — sab Supabase Storage me secure rahega."
      action={
        <Button variant="glow">
          <Upload className="size-4" /> Upload document
        </Button>
      }
      secondary={
        <Button variant="outline" asChild>
          <Link href="/dashboard/admin/students">
            <ArrowLeft className="size-4" /> Back to students
          </Link>
        </Button>
      }
    />
  );
}

// ----- Icons -------------------------------------------------------------

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.272-.099-.47-.149-.669.15-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.298-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.115.553 4.103 1.522 5.832L0 24l6.335-1.659C8.045 23.4 9.97 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  );
}
