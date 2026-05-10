"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  ChevronRight,
  CircleAlert,
  Download,
  IndianRupee,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { cn, formatINR } from "@/lib/utils";
import { useT } from "@/components/providers/language-provider";
import {
  ALL_DEPARTMENTS,
  DEPARTMENT_LABEL,
  REASON_LABEL,
  type ClearanceRequest,
  type ClearanceStatus,
  type DueDepartment,
  type StudentDuesSummary,
} from "@/lib/no-dues-store";

interface Props {
  initialRequests: ClearanceRequest[];
  initialDues: StudentDuesSummary[];
}

type Tab = "requests" | "dues" | "departments";

export function NoDuesClient({ initialRequests, initialDues }: Props) {
  const t = useT();
  const router = useRouter();
  const [tab, setTab] = React.useState<Tab>("requests");
  const [requests] = React.useState(initialRequests);
  const [dues] = React.useState(initialDues);
  const [selected, setSelected] = React.useState<ClearanceRequest | null>(
    initialRequests[0] ?? null
  );
  const [query, setQuery] = React.useState("");

  const totalDueAmount = dues.reduce((s, d) => s + d.total, 0);
  const pendingRequests = requests.filter(
    (r) => r.status === "PENDING" || r.status === "PARTIAL" || r.status === "DRAFT"
  ).length;
  const clearedRequests = requests.filter((r) => r.status === "CLEARED").length;

  const filteredRequests = React.useMemo(() => {
    if (!query.trim()) return requests;
    const q = query.toLowerCase();
    return requests.filter(
      (r) =>
        r.studentName.toLowerCase().includes(q) ||
        r.className.toLowerCase().includes(q) ||
        (r.certificateNo ?? "").toLowerCase().includes(q)
    );
  }, [requests, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("No-Due Clearance", "No-Due Clearance")}
        subtitle={t(
          "Track student dues across departments. Issue No-Due Certificates once everything is cleared.",
          "Track student dues across departments. Issue No-Due Certificates once everything is cleared."
        )}
      />

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          icon={<CircleAlert className="size-4" />}
          label={t("Pending requests", "Pending requests")}
          value={pendingRequests}
          tone="amber"
        />
        <Stat
          icon={<BadgeCheck className="size-4" />}
          label={t("Cleared this term", "Cleared this term")}
          value={clearedRequests}
          tone="success"
        />
        <Stat
          icon={<IndianRupee className="size-4" />}
          label={t("Outstanding dues", "Outstanding dues")}
          value={formatINR(totalDueAmount / 100)}
          tone="rose"
        />
        <Stat
          icon={<ShieldCheck className="size-4" />}
          label={t("Students with dues", "Students with dues")}
          value={dues.length}
          tone="primary"
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <TabPill active={tab === "requests"} onClick={() => setTab("requests")}>
          {t("Clearance requests", "Clearance requests")} ({requests.length})
        </TabPill>
        <TabPill active={tab === "dues"} onClick={() => setTab("dues")}>
          {t("Students with dues", "Students with dues")} ({dues.length})
        </TabPill>
        <TabPill active={tab === "departments"} onClick={() => setTab("departments")}>
          {t("By department", "By department")}
        </TabPill>
      </div>

      {tab === "requests" && (
        <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
          {/* Requests list */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Search by name, class, certificate", "Search by name, class, certificate")}
                className="pl-10"
              />
            </div>
            <ul className="space-y-2">
              {filteredRequests.map((r) => (
                <li key={r.id}>
                  <button
                    onClick={() => setSelected(r)}
                    className={cn(
                      "w-full rounded-2xl border bg-card p-4 text-left transition-all hover:-translate-y-px hover:shadow-soft-sm",
                      selected?.id === r.id ? "border-primary/40 ring-1 ring-primary/20" : ""
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">{r.studentName}</span>
                          <Badge variant="soft" className="rounded-full text-[10px]">
                            {r.className}
                          </Badge>
                        </div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                          {REASON_LABEL[r.reason]}
                          {r.certificateNo ? ` · ${r.certificateNo}` : ""}
                        </div>
                      </div>
                      <StatusPill status={r.status} t={t} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {r.departments.map((d) => (
                        <span
                          key={d.department}
                          title={DEPARTMENT_LABEL[d.department]}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                            d.status === "CLEARED"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : d.status === "REJECTED"
                              ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                              : "border-border bg-secondary text-muted-foreground"
                          )}
                        >
                          {d.status === "CLEARED" && <Check className="size-2.5" />}
                          {d.status === "REJECTED" && <X className="size-2.5" />}
                          {DEPARTMENT_LABEL[d.department]}
                        </span>
                      ))}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Request detail */}
          <div>
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <RequestDetail request={selected} t={t} onChanged={() => router.refresh()} />
                </motion.div>
              ) : (
                <div className="grid h-64 place-items-center rounded-2xl border bg-card text-sm text-muted-foreground">
                  {t("Select a request to view details", "Select a request to view details")}
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {tab === "dues" && <DuesTab dues={dues} t={t} />}
      {tab === "departments" && <ByDepartmentTab dues={dues} t={t} />}
    </div>
  );
}

// ----- Sub-components ---------------------------------------------------

function Stat({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  tone: "primary" | "success" | "amber" | "rose";
}) {
  const tones: Record<typeof tone, string> = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/15 text-emerald-600",
    amber: "bg-amber-500/15 text-amber-600",
    rose: "bg-rose-500/15 text-rose-600",
  };
  return (
    <div className="flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-soft-sm">
      <span className={cn("grid size-9 place-items-center rounded-xl", tones[tone])}>{icon}</span>
      <div className="min-w-0">
        <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-0.5 text-xl font-semibold tabular-nums">{value}</div>
      </div>
    </div>
  );
}

function TabPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "h-9 rounded-full border px-4 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background hover:border-primary/30"
      )}
    >
      {children}
    </button>
  );
}

function StatusPill({ status, t }: { status: ClearanceStatus; t: (en: string, hi: string) => string }) {
  const map: Record<ClearanceStatus, { label: string; tone: string }> = {
    DRAFT: { label: t("Draft", "Draft"), tone: "bg-secondary text-muted-foreground" },
    PENDING: { label: t("Pending", "Pending"), tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
    PARTIAL: { label: t("In progress", "In progress"), tone: "bg-primary/15 text-primary" },
    CLEARED: { label: t("Cleared", "Cleared"), tone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
    REJECTED: { label: t("Rejected", "Rejected"), tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
  };
  const m = map[status];
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider", m.tone)}>
      {m.label}
    </span>
  );
}

function RequestDetail({
  request,
  t,
  onChanged,
}: {
  request: ClearanceRequest;
  t: (en: string, hi: string) => string;
  onChanged: () => void;
}) {
  const [busy, setBusy] = React.useState<string | null>(null);

  async function setStatus(department: DueDepartment, status: "PENDING" | "CLEARED" | "REJECTED") {
    setBusy(department);
    try {
      const res = await fetch(`/api/no-dues/requests/${request.id}/department`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ department, status }),
      });
      if (!res.ok) throw new Error();
      toast.success(
        status === "CLEARED"
          ? t(`${DEPARTMENT_LABEL[department]} cleared`, `${DEPARTMENT_LABEL[department]} cleared`)
          : t(`${DEPARTMENT_LABEL[department]} ${status.toLowerCase()}`, `${DEPARTMENT_LABEL[department]} ${status.toLowerCase()}`)
      );
      onChanged();
    } catch {
      toast.error(t("Could not update — try again", "Could not update — try again"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border bg-card p-5 shadow-soft-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {REASON_LABEL[request.reason]}
          </div>
          <h2 className="mt-1 text-lg font-semibold tracking-tight">{request.studentName}</h2>
          <div className="text-xs text-muted-foreground">
            {request.className} · {t("Created", "Created")} {new Date(request.createdAt).toLocaleDateString("en-IN")}
          </div>
          {request.reasonNote && (
            <p className="mt-2 max-w-md rounded-lg bg-secondary/50 px-3 py-2 text-xs text-foreground/80">
              &ldquo;{request.reasonNote}&rdquo;
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          <StatusPill status={request.status} t={t} />
          {request.status === "CLEARED" && (
            <Button asChild variant="outline" size="sm">
              <a href={`/api/no-dues/requests/${request.id}/certificate`} target="_blank" rel="noopener noreferrer">
                <Download className="size-3.5" /> {t("Download certificate", "Download certificate")}
              </a>
            </Button>
          )}
        </div>
      </div>

      {request.certificateNo && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs">
          <Award className="size-4 text-emerald-600" />
          <span className="font-medium text-emerald-900 dark:text-emerald-200">
            {t("Certificate", "Certificate")}: {request.certificateNo}
          </span>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("Department clearances", "Department clearances")}
        </h3>
        <ul className="space-y-2">
          {request.departments.map((d) => (
            <li key={d.department} className="flex flex-col gap-2 rounded-xl border bg-background p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-lg",
                    d.status === "CLEARED"
                      ? "bg-emerald-500/15 text-emerald-700"
                      : d.status === "REJECTED"
                      ? "bg-rose-500/15 text-rose-700"
                      : "bg-secondary text-muted-foreground"
                  )}
                >
                  {d.status === "CLEARED" ? (
                    <Check className="size-4" />
                  ) : d.status === "REJECTED" ? (
                    <X className="size-4" />
                  ) : (
                    <AlertCircle className="size-4" />
                  )}
                </span>
                <div>
                  <div className="text-sm font-medium">{DEPARTMENT_LABEL[d.department]}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {d.status === "CLEARED"
                      ? `${t("Cleared by", "Cleared by")} ${d.clearedBy ?? "—"} · ${
                          d.clearedAt ? new Date(d.clearedAt).toLocaleDateString("en-IN") : ""
                        }`
                      : d.status === "REJECTED"
                      ? d.note ?? t("Rejected — see notes", "Rejected — see notes")
                      : t("Pending review", "Pending review")}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {d.status !== "CLEARED" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === d.department}
                    onClick={() => setStatus(d.department, "CLEARED")}
                  >
                    <Check className="size-3.5" /> {t("Mark cleared", "Mark cleared")}
                  </Button>
                )}
                {d.status === "CLEARED" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy === d.department}
                    onClick={() => setStatus(d.department, "PENDING")}
                  >
                    {t("Reopen", "Reopen")}
                  </Button>
                )}
                {d.status !== "REJECTED" && d.status !== "CLEARED" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-rose-600 hover:text-rose-700"
                    disabled={busy === d.department}
                    onClick={() => setStatus(d.department, "REJECTED")}
                  >
                    {t("Reject", "Reject")}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DuesTab({ dues, t }: { dues: StudentDuesSummary[]; t: (en: string, hi: string) => string }) {
  if (dues.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center shadow-soft-sm">
        <ShieldCheck className="mx-auto size-10 text-emerald-500" />
        <h3 className="mt-3 text-lg font-semibold">{t("All clear!", "All clear!")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("No students have outstanding dues across departments.", "No students have outstanding dues across departments.")}
        </p>
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {dues.map((d) => (
        <li
          key={d.student.id}
          className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-soft-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <Avatar className="size-10 border">
              {d.student.avatarUrl && <AvatarImage src={d.student.avatarUrl} alt="" />}
              <AvatarFallback className="text-xs">{d.student.firstName[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">{d.student.fullName}</span>
                <Badge variant="soft" className="rounded-full text-[10px]">
                  {d.student.className ?? "—"}
                </Badge>
              </div>
              <div className="mt-0.5 flex flex-wrap gap-1.5">
                {d.byDepartment.map((b) => (
                  <span
                    key={b.department}
                    className="inline-flex items-center gap-1 rounded-full border bg-background px-2 py-0.5 text-[10px] font-medium text-foreground/80"
                  >
                    {DEPARTMENT_LABEL[b.department]}: {b.count}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:flex-col sm:items-end">
            <div className="text-base font-semibold tabular-nums text-rose-600">{formatINR(d.total / 100)}</div>
            <Button asChild variant="outline" size="sm">
              <a href={`/dashboard/admin/students/${d.student.id}`}>
                {t("Open student", "Open student")} <ChevronRight className="size-3" />
              </a>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ByDepartmentTab({ dues, t }: { dues: StudentDuesSummary[]; t: (en: string, hi: string) => string }) {
  const aggregated = ALL_DEPARTMENTS.map((dept) => {
    const items = dues.flatMap((d) => d.byDepartment.filter((b) => b.department === dept));
    return {
      department: dept,
      count: items.reduce((s, x) => s + x.count, 0),
      amount: items.reduce((s, x) => s + x.amount, 0),
    };
  }).filter((x) => x.count > 0);
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {aggregated.map((d) => (
        <div key={d.department} className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {DEPARTMENT_LABEL[d.department]}
          </div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">{formatINR(d.amount / 100)}</div>
          <div className="text-xs text-muted-foreground">
            {d.count} {t("open due", "open due")}
            {d.count === 1 ? "" : "s"}
          </div>
          <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
            {t("Open list", "Open list")} <ArrowRight className="size-3" />
          </div>
        </div>
      ))}
      {aggregated.length === 0 && (
        <div className="col-span-full rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          {t("No open dues across any department.", "No open dues across any department.")}
        </div>
      )}
    </div>
  );
}
