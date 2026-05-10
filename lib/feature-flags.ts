/**
 * Saarthi Phase 2 feature flags. Each flag can be set via env var
 * (NEXT_PUBLIC_FEATURE_*) and defaults sensibly when unset.
 *
 * Process:
 *   1. Add new flag here with a sensible default.
 *   2. Gate the route at the page level: `if (!isFeatureEnabled("foo")) notFound()`.
 *   3. Filter nav-config items by `flag` field so disabled features don't
 *      appear in the sidebar / command palette.
 *   4. Roll out: flip the env var to `true` for early-access schools.
 *
 * For per-school overrides (e.g. Hostel only for boarding schools),
 * extend `isFeatureEnabled` to read from school metadata when DB is wired.
 */

export type Phase2Feature =
  | "timetable"
  | "transport"
  | "idCards"
  | "onlineAdmissions"
  | "events"
  | "library"
  | "hostel"
  | "staff"
  | "ptChat"
  | "principalDashboard"
  | "autoWishes";

const DEFAULTS: Record<Phase2Feature, boolean> = {
  timetable: true,
  transport: true,
  idCards: true,
  onlineAdmissions: true,
  events: true,
  library: true,
  hostel: false, // off by default — only for boarding schools
  staff: true,
  ptChat: false, // off — needs WebSockets in prod
  principalDashboard: true,
  autoWishes: true,
};

function envFlag(key: string, fallback: boolean): boolean {
  const v = process.env[key];
  if (v == null || v === "") return fallback;
  return v === "1" || v.toLowerCase() === "true";
}

const ENV_KEYS: Record<Phase2Feature, string> = {
  timetable: "NEXT_PUBLIC_FEATURE_TIMETABLE",
  transport: "NEXT_PUBLIC_FEATURE_TRANSPORT",
  idCards: "NEXT_PUBLIC_FEATURE_ID_CARDS",
  onlineAdmissions: "NEXT_PUBLIC_FEATURE_ONLINE_ADMISSIONS",
  events: "NEXT_PUBLIC_FEATURE_EVENTS",
  library: "NEXT_PUBLIC_FEATURE_LIBRARY",
  hostel: "NEXT_PUBLIC_FEATURE_HOSTEL",
  staff: "NEXT_PUBLIC_FEATURE_STAFF",
  ptChat: "NEXT_PUBLIC_FEATURE_PT_CHAT",
  principalDashboard: "NEXT_PUBLIC_FEATURE_PRINCIPAL_DASHBOARD",
  autoWishes: "NEXT_PUBLIC_FEATURE_AUTO_WISHES",
};

export function isFeatureEnabled(flag: Phase2Feature): boolean {
  return envFlag(ENV_KEYS[flag], DEFAULTS[flag]);
}

export const featureLabels: Record<Phase2Feature, string> = {
  timetable: "Timetable",
  transport: "Transport",
  idCards: "ID Cards",
  onlineAdmissions: "Online Admissions",
  events: "Events & Calendar",
  library: "Library",
  hostel: "Hostel",
  staff: "Staff & Payroll",
  ptChat: "Parent-Teacher Chat",
  principalDashboard: "Principal Dashboard 2.0",
  autoWishes: "Birthday & Festival Wishes",
};
