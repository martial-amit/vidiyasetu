/**
 * Operations store. Tracks the cross-cutting concerns the super-admin
 * portal renders: system health probes, public-facing incidents, and
 * support tickets.
 *
 * Status-page semantics intentionally match StatusPage.io conventions:
 *   - Service: Web app, API, WhatsApp delivery, Razorpay, Database
 *   - Status: OPERATIONAL, DEGRADED, PARTIAL_OUTAGE, MAJOR_OUTAGE,
 *             MAINTENANCE
 *
 * Incidents are short-lived events that affect a status. The system
 * health probe consumes both — an unresolved high-severity incident
 * sets the affected service to PARTIAL_OUTAGE.
 */

export type ServiceStatus = "OPERATIONAL" | "DEGRADED" | "PARTIAL_OUTAGE" | "MAJOR_OUTAGE" | "MAINTENANCE";

export const SERVICE_STATUS_COLOR: Record<ServiceStatus, { dot: string; chip: string; label: string }> = {
  OPERATIONAL: { dot: "bg-emerald-500", chip: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20", label: "Operational" },
  DEGRADED: { dot: "bg-amber-500", chip: "bg-amber-500/10 text-amber-700 border-amber-500/20", label: "Degraded" },
  PARTIAL_OUTAGE: { dot: "bg-orange-500", chip: "bg-orange-500/10 text-orange-700 border-orange-500/20", label: "Partial outage" },
  MAJOR_OUTAGE: { dot: "bg-rose-500", chip: "bg-rose-500/10 text-rose-700 border-rose-500/20", label: "Major outage" },
  MAINTENANCE: { dot: "bg-blue-500", chip: "bg-blue-500/10 text-blue-700 border-blue-500/20", label: "Maintenance" },
};

export interface ServiceDTO {
  id: string;
  name: string;
  description: string;
  status: ServiceStatus;
  /** 0..100 — weekly uptime over the last 90 days */
  uptime90d: number;
  /** Median latency milliseconds */
  medianLatencyMs: number;
  /** P95 latency milliseconds */
  p95LatencyMs: number;
}

export type IncidentSeverity = "MINOR" | "MAJOR" | "CRITICAL" | "MAINTENANCE";
export type IncidentStatus = "INVESTIGATING" | "IDENTIFIED" | "MONITORING" | "RESOLVED";

export const INCIDENT_STATUS_TONES: Record<IncidentStatus, string> = {
  INVESTIGATING: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  IDENTIFIED: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  MONITORING: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  RESOLVED: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
};

export const INCIDENT_SEVERITY_TONES: Record<IncidentSeverity, string> = {
  MINOR: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  MAJOR: "bg-orange-500/10 text-orange-700 border-orange-500/20",
  CRITICAL: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  MAINTENANCE: "bg-blue-500/10 text-blue-700 border-blue-500/20",
};

export interface IncidentUpdate {
  at: string;
  status: IncidentStatus;
  message: string;
}

export interface IncidentDTO {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  affectedServiceIds: string[];
  startedAt: string;
  resolvedAt?: string;
  updates: IncidentUpdate[];
}

const services: ServiceDTO[] = [
  { id: "svc_web", name: "Web app", description: "Vidiya Setu dashboards (admin, teacher, parent)", status: "OPERATIONAL", uptime90d: 99.94, medianLatencyMs: 142, p95LatencyMs: 480 },
  { id: "svc_api", name: "API", description: "REST endpoints + server actions", status: "OPERATIONAL", uptime90d: 99.97, medianLatencyMs: 88, p95LatencyMs: 312 },
  { id: "svc_whatsapp", name: "WhatsApp delivery", description: "Outbound parent messaging via AiSensy / Meta", status: "DEGRADED", uptime90d: 99.62, medianLatencyMs: 850, p95LatencyMs: 4200 },
  { id: "svc_razorpay", name: "Payments (Razorpay)", description: "Fee collection + subscription billing", status: "OPERATIONAL", uptime90d: 99.99, medianLatencyMs: 220, p95LatencyMs: 750 },
  { id: "svc_db", name: "Database (Supabase Mumbai)", description: "Primary Postgres + read replica", status: "OPERATIONAL", uptime90d: 99.98, medianLatencyMs: 14, p95LatencyMs: 62 },
  { id: "svc_pdf", name: "PDF generation", description: "Receipts, ID cards, report cards, GST invoices", status: "OPERATIONAL", uptime90d: 99.91, medianLatencyMs: 1200, p95LatencyMs: 3800 },
];

const incidents: IncidentDTO[] = [
  {
    id: "inc_001",
    title: "WhatsApp delivery slower than usual",
    severity: "MINOR",
    status: "MONITORING",
    affectedServiceIds: ["svc_whatsapp"],
    startedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    updates: [
      { at: new Date(Date.now() - 90 * 60 * 1000).toISOString(), status: "INVESTIGATING", message: "Outbound queue depth has grown beyond the usual baseline. Looking into provider-side throttling." },
      { at: new Date(Date.now() - 50 * 60 * 1000).toISOString(), status: "IDENTIFIED", message: "Confirmed AiSensy is rate-limiting outside India numbers. Routing affected templates to Meta Cloud directly." },
      { at: new Date(Date.now() - 15 * 60 * 1000).toISOString(), status: "MONITORING", message: "Backlog clearing at 80 messages / min. Will resolve once queue depth returns to baseline." },
    ],
  },
  {
    id: "inc_002",
    title: "Scheduled DB maintenance — read replica failover",
    severity: "MAINTENANCE",
    status: "RESOLVED",
    affectedServiceIds: ["svc_db"],
    startedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    resolvedAt: new Date(Date.now() - 6 * 86400000 + 38 * 60 * 1000).toISOString(),
    updates: [
      { at: new Date(Date.now() - 6 * 86400000).toISOString(), status: "INVESTIGATING", message: "Beginning planned read-replica upgrade as scheduled." },
      { at: new Date(Date.now() - 6 * 86400000 + 38 * 60 * 1000).toISOString(), status: "RESOLVED", message: "Failover complete. Reporting queries now served from upgraded replica." },
    ],
  },
  {
    id: "inc_003",
    title: "PDF generation timeouts for ID-card bulk export",
    severity: "MAJOR",
    status: "RESOLVED",
    affectedServiceIds: ["svc_pdf"],
    startedAt: new Date(Date.now() - 18 * 86400000).toISOString(),
    resolvedAt: new Date(Date.now() - 18 * 86400000 + 4 * 3600000).toISOString(),
    updates: [
      { at: new Date(Date.now() - 18 * 86400000).toISOString(), status: "INVESTIGATING", message: "Multiple schools reporting timeouts on >300-card ID-card exports." },
      { at: new Date(Date.now() - 18 * 86400000 + 90 * 60 * 1000).toISOString(), status: "IDENTIFIED", message: "QR-code generator was synchronous; large batches blocked the worker." },
      { at: new Date(Date.now() - 18 * 86400000 + 4 * 3600000).toISOString(), status: "RESOLVED", message: "Moved QR-code generation to a background queue with 5-card chunks. Latency back to baseline." },
    ],
  },
];

// ---------- Support tickets ----------

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "AWAITING_USER" | "RESOLVED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export const TICKET_STATUS_TONES: Record<TicketStatus, string> = {
  OPEN: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  IN_PROGRESS: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  AWAITING_USER: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  RESOLVED: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
};

export const TICKET_PRIORITY_TONES: Record<TicketPriority, string> = {
  LOW: "bg-slate-500/10 text-slate-700 border-slate-500/20",
  MEDIUM: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  HIGH: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  URGENT: "bg-rose-500/10 text-rose-700 border-rose-500/20",
};

export interface TicketDTO {
  id: string;
  number: string;
  schoolId: string;
  schoolName: string;
  contactName: string;
  contactEmail: string;
  subject: string;
  body: string;
  category: "BILLING" | "BUG" | "QUESTION" | "FEATURE_REQUEST" | "OUTAGE";
  status: TicketStatus;
  priority: TicketPriority;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

const tickets: TicketDTO[] = [
  {
    id: "tkt_001",
    number: "T-2026-0234",
    schoolId: "sch_002",
    schoolName: "Sunrise Public School",
    contactName: "Mrs. Mehta",
    contactEmail: "admin@sunrisepune.example.in",
    subject: "Bulk fee receipt PDF showing wrong school logo",
    body: "We changed our logo last week from the settings page but the receipts generated yesterday still have the old one.",
    category: "BUG",
    status: "IN_PROGRESS",
    priority: "HIGH",
    assignedTo: "ops@vidiyasetu",
    createdAt: new Date(Date.now() - 14 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: "tkt_002",
    number: "T-2026-0235",
    schoolId: "sch_007",
    schoolName: "Chinmaya Vidyalaya",
    contactName: "Mr. Sharma",
    contactEmail: "admin@chinmayavidyalaya.example.in",
    subject: "Need help importing 800 students from old ERP",
    body: "We have an Excel export from our previous ERP. Can someone help map the columns?",
    category: "QUESTION",
    status: "OPEN",
    priority: "MEDIUM",
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: "tkt_003",
    number: "T-2026-0236",
    schoolId: "sch_010",
    schoolName: "Ryan International",
    contactName: "Dr. Singh",
    contactEmail: "admin@ryaninternational.example.in",
    subject: "Renewal invoice not showing GST",
    body: "Our renewal invoice from last week is missing the GST split. We need it for our books.",
    category: "BILLING",
    status: "AWAITING_USER",
    priority: "MEDIUM",
    assignedTo: "billing@vidiyasetu",
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: "tkt_004",
    number: "T-2026-0237",
    schoolId: "sch_023",
    schoolName: "Doon Global School",
    contactName: "Mrs. Mehta",
    contactEmail: "admin@doonglobalschool.example.in",
    subject: "Feature request: bulk parent SMS for non-WhatsApp parents",
    body: "Some of our parents don't use WhatsApp. Can we add an SMS fallback for fee reminders?",
    category: "FEATURE_REQUEST",
    status: "OPEN",
    priority: "LOW",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: "tkt_005",
    number: "T-2026-0238",
    schoolId: "sch_031",
    schoolName: "The Riverside School",
    contactName: "Mr. Kapoor",
    contactEmail: "admin@theriversideschool.example.in",
    subject: "Cannot log in — session expired loop",
    body: "Since this morning, login keeps redirecting back. Already cleared cookies twice.",
    category: "OUTAGE",
    status: "RESOLVED",
    priority: "URGENT",
    assignedTo: "ops@vidiyasetu",
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
];

// ---------- Impersonation audit log ----------

export interface ImpersonationEntry {
  id: string;
  initiatedAt: string;
  endedAt?: string;
  superAdminEmail: string;
  schoolId: string;
  schoolName: string;
  reason: string;
  ticketNumber?: string;
}

const impersonations: ImpersonationEntry[] = [
  {
    id: "imp_1",
    initiatedAt: new Date(Date.now() - 30 * 3600000).toISOString(),
    endedAt: new Date(Date.now() - 30 * 3600000 + 22 * 60 * 1000).toISOString(),
    superAdminEmail: "ops@vidiyasetu",
    schoolId: "sch_002",
    schoolName: "Sunrise Public School",
    reason: "Reproduce logo-on-receipt issue (T-2026-0234)",
    ticketNumber: "T-2026-0234",
  },
  {
    id: "imp_2",
    initiatedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    endedAt: new Date(Date.now() - 4 * 86400000 + 18 * 60 * 1000).toISOString(),
    superAdminEmail: "success@vidiyasetu",
    schoolId: "sch_010",
    schoolName: "Ryan International",
    reason: "Walk through the new admissions module on Q3 review call",
  },
];

// ---------- queries ----------

export function listServices(): ServiceDTO[] {
  return services.slice();
}

export function listIncidents(opts?: { activeOnly?: boolean }): IncidentDTO[] {
  let rows = incidents.slice();
  if (opts?.activeOnly) rows = rows.filter((i) => i.status !== "RESOLVED");
  return rows.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function getOverallStatus(): ServiceStatus {
  // Worst-of: if any service is in MAJOR_OUTAGE that's the headline.
  const order: ServiceStatus[] = ["MAJOR_OUTAGE", "PARTIAL_OUTAGE", "DEGRADED", "MAINTENANCE", "OPERATIONAL"];
  for (const s of order) if (services.some((sv) => sv.status === s)) return s;
  return "OPERATIONAL";
}

export function listTickets(filter?: { status?: TicketStatus | "all"; priority?: TicketPriority | "all" }): TicketDTO[] {
  let rows = tickets.slice();
  if (filter?.status && filter.status !== "all") rows = rows.filter((t) => t.status === filter.status);
  if (filter?.priority && filter.priority !== "all") rows = rows.filter((t) => t.priority === filter.priority);
  return rows.sort((a, b) => {
    const priOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 } as const;
    if (priOrder[a.priority] !== priOrder[b.priority]) return priOrder[a.priority] - priOrder[b.priority];
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function listImpersonations(): ImpersonationEntry[] {
  return impersonations.slice().sort((a, b) => b.initiatedAt.localeCompare(a.initiatedAt));
}

export interface OpsHealthSnapshot {
  overall: ServiceStatus;
  services: ServiceDTO[];
  activeIncidents: number;
  openTickets: number;
  urgentTickets: number;
  averageUptime90d: number;
  apiP95LatencyMs: number;
}

export function getHealthSnapshot(): OpsHealthSnapshot {
  const active = listIncidents({ activeOnly: true }).length;
  const ticketsAll = tickets;
  const open = ticketsAll.filter((t) => t.status !== "RESOLVED").length;
  const urgent = ticketsAll.filter((t) => t.priority === "URGENT" && t.status !== "RESOLVED").length;
  const avgUptime = Math.round((services.reduce((s, x) => s + x.uptime90d, 0) / services.length) * 100) / 100;
  const apiSvc = services.find((s) => s.id === "svc_api");
  return {
    overall: getOverallStatus(),
    services,
    activeIncidents: active,
    openTickets: open,
    urgentTickets: urgent,
    averageUptime90d: avgUptime,
    apiP95LatencyMs: apiSvc?.p95LatencyMs ?? 0,
  };
}

// ---------- mutations ----------

export interface CreateIncidentInput {
  title: string;
  severity: IncidentSeverity;
  affectedServiceIds: string[];
  message: string;
}

export function createIncident(input: CreateIncidentInput): IncidentDTO {
  const i: IncidentDTO = {
    id: `inc_${Math.random().toString(36).slice(2, 10)}`,
    title: input.title,
    severity: input.severity,
    status: "INVESTIGATING",
    affectedServiceIds: input.affectedServiceIds,
    startedAt: new Date().toISOString(),
    updates: [{ at: new Date().toISOString(), status: "INVESTIGATING", message: input.message }],
  };
  incidents.unshift(i);
  // Bump affected services down a notch
  for (const sid of input.affectedServiceIds) {
    const svc = services.find((s) => s.id === sid);
    if (!svc) continue;
    if (input.severity === "CRITICAL") svc.status = "MAJOR_OUTAGE";
    else if (input.severity === "MAJOR") svc.status = "PARTIAL_OUTAGE";
    else if (input.severity === "MINOR" && svc.status === "OPERATIONAL") svc.status = "DEGRADED";
    else if (input.severity === "MAINTENANCE") svc.status = "MAINTENANCE";
  }
  return i;
}

export function postIncidentUpdate(incidentId: string, status: IncidentStatus, message: string): IncidentDTO | null {
  const i = incidents.find((x) => x.id === incidentId);
  if (!i) return null;
  i.updates.push({ at: new Date().toISOString(), status, message });
  i.status = status;
  if (status === "RESOLVED") {
    i.resolvedAt = new Date().toISOString();
    // Restore affected services to operational
    for (const sid of i.affectedServiceIds) {
      const svc = services.find((s) => s.id === sid);
      if (svc) svc.status = "OPERATIONAL";
    }
  }
  return i;
}

export function recordImpersonation(input: { superAdminEmail: string; schoolId: string; schoolName: string; reason: string; ticketNumber?: string }): ImpersonationEntry {
  const e: ImpersonationEntry = {
    id: `imp_${Math.random().toString(36).slice(2, 10)}`,
    initiatedAt: new Date().toISOString(),
    ...input,
  };
  impersonations.unshift(e);
  return e;
}

export function endImpersonation(id: string): ImpersonationEntry | null {
  const e = impersonations.find((x) => x.id === id);
  if (!e) return null;
  e.endedAt = new Date().toISOString();
  return e;
}

export function setTicketStatus(ticketId: string, status: TicketStatus): TicketDTO | null {
  const t = tickets.find((x) => x.id === ticketId);
  if (!t) return null;
  t.status = status;
  t.updatedAt = new Date().toISOString();
  return t;
}
