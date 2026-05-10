/**
 * Vidiya Setu feature flags + plan tiers. Each flag can be set via env var
 * (NEXT_PUBLIC_FEATURE_*) and defaults sensibly when unset.
 *
 * Plan tiers:
 *   - free:        core MVP only (students, fees, attendance, homework, exams)
 *   - pro:         + Phase 2 (timetable, transport, ID cards, admissions, events,
 *                  library, staff, principal dashboard, auto-wishes)
 *   - enterprise:  + Phase 3 (WhatsApp bot, AI teacher assistant, predictive
 *                  insights, wellbeing, plus future multi-campus / integrations)
 *
 * Process for adding a flag:
 *   1. Add to Phase2Feature or Phase3Feature.
 *   2. Add a default + env key + label below.
 *   3. Add to PLAN_FEATURES so plan-tier gating knows where it lives.
 *   4. Gate the route at the page level: `if (!isFeatureEnabled("foo")) notFound()`.
 *   5. Filter nav-config items by `flag` field.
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
  | "autoWishes"
  | "noDues";

export type Phase3Feature =
  | "whatsappBot"
  | "aiTeacherAssistant"
  | "predictiveInsights"
  | "wellbeing";

export type Feature = Phase2Feature | Phase3Feature;

export type PlanTier = "free" | "pro" | "enterprise";

const DEFAULTS: Record<Feature, boolean> = {
  // Phase 2
  timetable: true,
  transport: true,
  idCards: true,
  onlineAdmissions: true,
  events: true,
  library: true,
  hostel: false,
  staff: true,
  ptChat: false,
  principalDashboard: true,
  autoWishes: true,
  noDues: true,
  // Phase 3
  whatsappBot: true,
  aiTeacherAssistant: true,
  predictiveInsights: true,
  wellbeing: true,
};

const ENV_KEYS: Record<Feature, string> = {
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
  noDues: "NEXT_PUBLIC_FEATURE_NO_DUES",
  whatsappBot: "NEXT_PUBLIC_FEATURE_WHATSAPP_BOT",
  aiTeacherAssistant: "NEXT_PUBLIC_FEATURE_AI_TEACHER",
  predictiveInsights: "NEXT_PUBLIC_FEATURE_INSIGHTS",
  wellbeing: "NEXT_PUBLIC_FEATURE_WELLBEING",
};

export const featureLabels: Record<Feature, string> = {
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
  noDues: "No-Due Clearance",
  whatsappBot: "WhatsApp Bot",
  aiTeacherAssistant: "AI Teacher Assistant",
  predictiveInsights: "Predictive Insights",
  wellbeing: "Student Wellbeing",
};

export const PLAN_FEATURES: Record<PlanTier, Feature[]> = {
  free: [],
  pro: [
    "timetable",
    "transport",
    "idCards",
    "onlineAdmissions",
    "events",
    "library",
    "hostel",
    "staff",
    "ptChat",
    "principalDashboard",
    "autoWishes",
    "noDues",
  ],
  enterprise: [
    "timetable",
    "transport",
    "idCards",
    "onlineAdmissions",
    "events",
    "library",
    "hostel",
    "staff",
    "ptChat",
    "principalDashboard",
    "autoWishes",
    "noDues",
    "whatsappBot",
    "aiTeacherAssistant",
    "predictiveInsights",
    "wellbeing",
  ],
};

export function planForFeature(feature: Feature): PlanTier {
  if (PLAN_FEATURES.enterprise.includes(feature) && !PLAN_FEATURES.pro.includes(feature)) return "enterprise";
  if (PLAN_FEATURES.pro.includes(feature)) return "pro";
  return "free";
}

function envFlag(key: string, fallback: boolean): boolean {
  const v = process.env[key];
  if (v == null || v === "") return fallback;
  return v === "1" || v.toLowerCase() === "true";
}

export function isFeatureEnabled(flag: Feature): boolean {
  return envFlag(ENV_KEYS[flag], DEFAULTS[flag]);
}
