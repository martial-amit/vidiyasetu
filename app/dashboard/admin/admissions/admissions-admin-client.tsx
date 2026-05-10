"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Inbox,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/components/ui/toast";
import {
  ADMISSION_STAGES,
  type AdmissionApplicationDTO,
  type AdmissionStage,
} from "@/lib/admissions-store";
import {
  moveAdmissionStage,
  scheduleAdmissionInterview,
  setAdmissionNotes,
} from "@/app/actions/admissions";
import { cn } from "@/lib/utils";

interface Props {
  applications: AdmissionApplicationDTO[];
  stats: Record<AdmissionStage | "TOTAL", number>;
  publicSlug: string;
}

const FILTER_TABS: Array<{ code: AdmissionStage | "all"; label: string }> = [
  { code: "all", label: "All" },
  { code: "SUBMITTED", label: "New" },
  { code: "UNDER_REVIEW", label: "Reviewing" },
  { code: "SHORTLISTED", label: "Shortlisted" },
  { code: "INTERVIEW_SCHEDULED", label: "Interview" },
  { code: "ACCEPTED", label: "Accepted" },
  { code: "ENROLLED", label: "Enrolled" },
  { code: "REJECTED", label: "Rejected" },
];

function rupees(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function AdmissionsAdminClient({ applications: initial, stats: initialStats, publicSlug }: Props) {
  const [applications, setApplications] = React.useState(initial);
  const [stats, setStats] = React.useState(initialStats);
  const [filter, setFilter] = React.useState<AdmissionStage | "all">("all");
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<AdmissionApplicationDTO | null>(null);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (filter !== "all" && a.stage !== filter) return false;
      if (!q) return true;
      return (
        a.applicationNo.toLowerCase().includes(q) ||
        `${a.child.firstName} ${a.child.lastName}`.toLowerCase().includes(q) ||
        a.parent.primaryPhone.includes(q) ||
        a.parent.email.toLowerCase().includes(q)
      );
    });
  }, [applications, filter, search]);

  function refreshStats(updated: AdmissionApplicationDTO[]) {
    const s: Record<AdmissionStage | "TOTAL", number> = {
      TOTAL: updated.length,
      SUBMITTED: 0, UNDER_REVIEW: 0, SHORTLISTED: 0, INTERVIEW_SCHEDULED: 0,
      ACCEPTED: 0, ENROLLED: 0, REJECTED: 0, WITHDRAWN: 0,
    };
    updated.forEach((a) => { s[a.stage]++; });
    setStats(s);
  }

  async function moveStage(id: string, stage: AdmissionStage, note?: string) {
    const updated = await moveAdmissionStage({ id, stage, note });
    if (!updated) return;
    setApplications((prev) => {
      const next = prev.map((a) => (a.id === id ? updated : a));
      refreshStats(next);
      return next;
    });
    if (selected?.id === id) setSelected(updated);
    toast.success(`Moved to ${ADMISSION_STAGES.find((s) => s.code === stage)?.label}`);
  }

  async function scheduleInterview(id: string, dateISO: string, venue: string) {
    const updated = await scheduleAdmissionInterview({ id, dateISO, venue });
    if (!updated) return;
    setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)));
    if (selected?.id === id) setSelected(updated);
    toast.success("Interview scheduled · WhatsApp sent");
  }

  async function saveNotes(id: string, notes: string) {
    const updated = await setAdmissionNotes({ id, notes });
    if (!updated) return;
    setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)));
    if (selected?.id === id) setSelected(updated);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Online Admissions"
        subtitle={`${stats.TOTAL} application${stats.TOTAL === 1 ? "" : "s"} · ${stats.SUBMITTED} new this week`}
        right={
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href={`/admissions/${publicSlug}`} target="_blank">
              <ExternalLink className="size-3.5" /> Public form
            </Link>
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={<Inbox className="size-4 text-blue-600" />} label="New" value={stats.SUBMITTED} tone="bg-blue-500/10" />
        <StatCard icon={<Eye className="size-4 text-amber-600" />} label="Reviewing" value={stats.UNDER_REVIEW} tone="bg-amber-500/10" />
        <StatCard icon={<Users className="size-4 text-violet-600" />} label="Shortlisted" value={stats.SHORTLISTED} tone="bg-violet-500/10" />
        <StatCard icon={<CheckCircle2 className="size-4 text-emerald-600" />} label="Accepted" value={stats.ACCEPTED + stats.ENROLLED} tone="bg-emerald-500/10" />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border bg-card shadow-soft-sm">
        <div className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, app no, phone..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Filter className="size-3.5" />
            {filtered.length} of {applications.length}
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-2">
          {FILTER_TABS.map((t) => {
            const count = t.code === "all" ? stats.TOTAL : stats[t.code as AdmissionStage] ?? 0;
            return (
              <button
                key={t.code}
                onClick={() => setFilter(t.code)}
                className={cn(
                  "relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === t.code ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {filter === t.code && (
                  <motion.span
                    layoutId="admissions-filter-pill"
                    className="absolute inset-0 -z-0 rounded-full bg-secondary"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
                <span className="relative z-10">
                  {t.label}
                  <span className="ml-1.5 inline-block min-w-[18px] rounded-full bg-foreground/10 px-1.5 text-[10px] tabular-nums">
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft-sm">
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center px-6 py-16 text-center"
            >
              <Inbox className="size-10 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium">No applications match.</p>
              <p className="mt-1 text-xs text-muted-foreground">Try changing the filter.</p>
            </motion.div>
          ) : (
            <ul className="divide-y">
              {filtered.map((a) => (
                <ApplicationRow key={a.id} app={a} onClick={() => setSelected(a)} />
              ))}
            </ul>
          )}
        </AnimatePresence>
      </div>

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl" side="right">
          {selected && (
            <ApplicationDetail
              application={selected}
              onMoveStage={moveStage}
              onScheduleInterview={scheduleInterview}
              onSaveNotes={saveNotes}
              onClose={() => setSelected(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: string;
}) {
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

function ApplicationRow({
  app,
  onClick,
}: {
  app: AdmissionApplicationDTO;
  onClick: () => void;
}) {
  const stage = ADMISSION_STAGES.find((s) => s.code === app.stage)!;
  const initials = `${app.child.firstName[0] ?? ""}${app.child.lastName[0] ?? ""}`.toUpperCase();
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
      className="group flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/40"
    >
      <Avatar className="size-9 border">
        <AvatarFallback className="text-[10px] font-semibold">{initials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="truncate text-sm font-semibold">
            {app.child.firstName} {app.child.lastName}
          </span>
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {app.applicationNo}
          </span>
        </div>
        <div className="flex items-center gap-x-2 truncate text-[11px] text-muted-foreground">
          <span>Grade {app.applyingFor.grade}</span>
          <span aria-hidden>·</span>
          <span>{app.parent.fatherName || app.parent.motherName}</span>
          <span aria-hidden>·</span>
          <span className="tabular-nums">+91 {app.parent.primaryPhone}</span>
        </div>
      </div>
      <div className="hidden items-center gap-2 sm:flex">
        {!app.appFee.paid && (
          <Badge variant="outline" className="rounded-full border-amber-500/40 bg-amber-500/10 text-[9px] text-amber-700">
            Fee due
          </Badge>
        )}
        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stage.tone}`}>
          {stage.label}
        </span>
        <span className="w-14 text-right text-[10px] tabular-nums text-muted-foreground">
          {timeAgo(app.submittedAt)}
        </span>
      </div>
      <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
    </motion.li>
  );
}

function ApplicationDetail({
  application,
  onMoveStage,
  onScheduleInterview,
  onSaveNotes,
  onClose,
}: {
  application: AdmissionApplicationDTO;
  onMoveStage: (id: string, stage: AdmissionStage, note?: string) => Promise<void>;
  onScheduleInterview: (id: string, dateISO: string, venue: string) => Promise<void>;
  onSaveNotes: (id: string, notes: string) => Promise<void>;
  onClose: () => void;
}) {
  const stage = ADMISSION_STAGES.find((s) => s.code === application.stage)!;
  const [showInterview, setShowInterview] = React.useState(false);
  const [interviewDate, setInterviewDate] = React.useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 16)
  );
  const [interviewVenue, setInterviewVenue] = React.useState("School Auditorium");
  const [notes, setNotes] = React.useState(application.notes ?? "");

  const nextStages: AdmissionStage[] = (() => {
    switch (application.stage) {
      case "SUBMITTED":
        return ["UNDER_REVIEW", "REJECTED"];
      case "UNDER_REVIEW":
        return ["SHORTLISTED", "REJECTED"];
      case "SHORTLISTED":
        return ["INTERVIEW_SCHEDULED", "ACCEPTED", "REJECTED"];
      case "INTERVIEW_SCHEDULED":
        return ["ACCEPTED", "REJECTED"];
      case "ACCEPTED":
        return ["ENROLLED"];
      default:
        return [];
    }
  })();

  return (
    <>
      <SheetHeader className="space-y-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {application.applicationNo}
            </p>
            <SheetTitle className="text-xl">
              {application.child.firstName} {application.child.lastName}
            </SheetTitle>
            <p className="text-xs text-muted-foreground">
              Grade {application.applyingFor.grade} · {application.applyingFor.academicYear}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold ${stage.tone}`}
          >
            {stage.label}
          </span>
        </div>
      </SheetHeader>

      <div className="mt-5 space-y-5">
        {/* Quick contact */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <a
            href={`tel:+91${application.parent.primaryPhone}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border bg-secondary/30 px-3 py-2 text-xs font-medium hover:bg-secondary"
          >
            <Phone className="size-3.5" /> Call
          </a>
          <a
            href={`https://wa.me/91${application.parent.primaryPhone}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-green-500/40 bg-green-500/10 px-3 py-2 text-xs font-medium text-green-700 hover:bg-green-500/20"
          >
            <MessageCircle className="size-3.5" /> WhatsApp
          </a>
          <a
            href={`mailto:${application.parent.email}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border bg-secondary/30 px-3 py-2 text-xs font-medium hover:bg-secondary"
          >
            <Mail className="size-3.5" /> Email
          </a>
        </div>

        {/* Fee status */}
        <div
          className={cn(
            "rounded-2xl border p-3",
            application.appFee.paid
              ? "border-emerald-500/30 bg-emerald-500/5"
              : "border-amber-500/30 bg-amber-500/5"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Application fee
            </span>
            <span className="font-mono text-base font-bold tabular-nums">
              {rupees(application.appFee.amountPaise)}
            </span>
          </div>
          <p className="mt-1 text-[11px]">
            {application.appFee.paid ? (
              <span className="text-emerald-700">Paid · {application.appFee.paymentRef}</span>
            ) : (
              <span className="text-amber-700">Pending — applicant has not paid yet.</span>
            )}
          </p>
        </div>

        {/* Child details */}
        <DetailGrid title="Child">
          <DetailRow label="Date of birth" value={new Date(application.child.dob).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} />
          <DetailRow label="Gender" value={application.child.gender} />
          {application.child.bloodGroup && <DetailRow label="Blood" value={application.child.bloodGroup} />}
          {application.child.previousSchool && (
            <DetailRow label="From" value={`${application.child.previousSchool}${application.child.previousClass ? ` · ${application.child.previousClass}` : ""}`} />
          )}
        </DetailGrid>

        {/* Parent details */}
        <DetailGrid title="Parent / guardian">
          {application.parent.fatherName && <DetailRow label="Father" value={application.parent.fatherName} />}
          {application.parent.motherName && <DetailRow label="Mother" value={application.parent.motherName} />}
          {application.parent.occupation && <DetailRow label="Occupation" value={application.parent.occupation} />}
          <DetailRow label="Address" value={`${application.parent.address}, ${application.parent.city} ${application.parent.pincode}`} />
        </DetailGrid>

        {/* Documents */}
        <div className="rounded-2xl border bg-secondary/20 p-4">
          <div className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <FileText className="size-3.5" /> Documents
          </div>
          <ul className="space-y-1.5">
            {application.documents.map((d) => (
              <li key={d.id} className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                <span className="font-medium">{d.label}</span>
                <span className="ml-auto truncate text-muted-foreground">{d.fileName}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Interview slot */}
        {application.interviewSlot && (
          <div className="rounded-2xl border-2 border-cyan-500/30 bg-cyan-500/5 p-4">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-700">
              Interview
            </div>
            <div className="mt-1 text-sm font-bold">
              {new Date(application.interviewSlot.dateISO).toLocaleString("en-IN", {
                weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
              })}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">{application.interviewSlot.venue}</p>
          </div>
        )}

        {/* History */}
        <div className="rounded-2xl border bg-secondary/20 p-4">
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            History
          </div>
          <ol className="space-y-2">
            {application.history.map((h, i) => {
              const s = ADMISSION_STAGES.find((x) => x.code === h.stage)!;
              return (
                <li key={i} className="text-xs">
                  <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold", s.tone)}>
                    {s.label}
                  </span>
                  <span className="ml-2 text-muted-foreground tabular-nums">
                    {new Date(h.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </span>
                  {h.note && <span className="ml-2 text-muted-foreground">— {h.note}</span>}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Notes */}
        <div>
          <Label className="text-xs">Internal notes</Label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => notes !== (application.notes ?? "") && onSaveNotes(application.id, notes)}
            placeholder="Anything to remember about this application..."
            rows={3}
            className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {/* Actions */}
        {nextStages.length > 0 && (
          <div className="space-y-2 rounded-2xl border bg-secondary/20 p-4">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Move to
            </div>
            <div className="flex flex-wrap gap-2">
              {nextStages.map((s) => {
                const stageInfo = ADMISSION_STAGES.find((x) => x.code === s)!;
                const isSchedule = s === "INTERVIEW_SCHEDULED";
                const isReject = s === "REJECTED";
                return (
                  <Button
                    key={s}
                    size="sm"
                    variant={isReject ? "destructive" : "outline"}
                    onClick={() => {
                      if (isSchedule) setShowInterview(true);
                      else onMoveStage(application.id, s);
                    }}
                    className={cn("gap-1", !isReject && stageInfo.tone)}
                  >
                    {isReject ? <XCircle className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
                    {stageInfo.label}
                  </Button>
                );
              })}
            </div>

            {showInterview && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-2 rounded-lg border bg-card p-3"
              >
                <Label className="text-xs">Interview date & time</Label>
                <Input type="datetime-local" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
                <Label className="text-xs">Venue</Label>
                <Input value={interviewVenue} onChange={(e) => setInterviewVenue(e.target.value)} />
                <div className="flex justify-end gap-2 pt-1">
                  <Button size="sm" variant="ghost" onClick={() => setShowInterview(false)}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={async () => {
                      await onScheduleInterview(application.id, new Date(interviewDate).toISOString(), interviewVenue);
                      setShowInterview(false);
                    }}
                    className="gap-1"
                  >
                    <Calendar className="size-3.5" /> Schedule
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        <Button variant="ghost" size="sm" onClick={onClose} className="w-full">
          <X className="size-3.5" /> Close
        </Button>
      </div>
    </>
  );
}

function DetailGrid({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-secondary/20 p-4">
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
