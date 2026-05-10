/**
 * Catalog used by the onboarding feature-picker and the Settings → Features
 * screen. Each entry maps to a `Feature` flag (lib/feature-flags.ts) plus
 * presentation metadata.
 *
 * "Core" features can't be turned off — they're the basic record-keeping
 * every school/college needs. Optional features are off by default until
 * the admin opts in (per the user's request: "sirf vo selected feature hi
 * unhe provide krau").
 */

import type { Feature, PlanTier } from "@/lib/feature-flags";
import type { OrganisationType } from "./types";

export type FeatureCategory = "core" | "academics" | "operations" | "engagement" | "intelligence";

export interface CatalogEntry {
  feature: Feature | "students" | "fees" | "attendance" | "homework" | "exams" | "notices";
  /** Core features cannot be unchecked. */
  core: boolean;
  category: FeatureCategory;
  /** Headline shown in the picker. */
  label: string;
  /** One-line caption. */
  caption: string;
  /** Restrict to one org type; omit for both. */
  onlyFor?: OrganisationType;
  /** Plan tier where the feature lives. */
  plan: PlanTier;
}

export const FEATURE_CATALOG: CatalogEntry[] = [
  // --- Core ----------------------------------------------------------------
  { feature: "students", core: true, category: "core", label: "Student records", caption: "Roster, profiles, parent contact", plan: "free" },
  { feature: "fees", core: true, category: "core", label: "Fees & receipts", caption: "Cash / UPI / cards · auto receipts", plan: "free" },
  { feature: "attendance", core: true, category: "core", label: "Attendance", caption: "Daily marking · WhatsApp absent alerts", plan: "free" },
  { feature: "homework", core: true, category: "core", label: "Homework", caption: "Assign, photo upload, parent view", plan: "free" },
  { feature: "exams", core: true, category: "core", label: "Exams & results", caption: "Mark entry, report cards, ranks", plan: "free" },
  { feature: "notices", core: true, category: "core", label: "Notices", caption: "Broadcast updates to parents", plan: "free" },

  // --- Academics ----------------------------------------------------------
  { feature: "timetable", core: false, category: "academics", label: "Timetable", caption: "Period grid · teacher view · clash check", plan: "pro" },
  { feature: "onlineAdmissions", core: false, category: "academics", label: "Online admissions", caption: "Public form · payment · review queue", plan: "pro" },
  { feature: "library", core: false, category: "academics", label: "Library", caption: "Catalog, issues, returns, fines", plan: "pro" },

  // --- Operations ---------------------------------------------------------
  { feature: "transport", core: false, category: "operations", label: "Transport", caption: "Routes, drivers, GPS pings, fees", plan: "pro" },
  { feature: "hostel", core: false, category: "operations", label: "Hostel", caption: "Rooms, occupancy, mess attendance", onlyFor: "COLLEGE", plan: "pro" },
  { feature: "staff", core: false, category: "operations", label: "Staff & payroll", caption: "Profiles, salary, leave", plan: "pro" },
  { feature: "idCards", core: false, category: "operations", label: "ID cards", caption: "Bulk-print, QR-coded, parent + student", plan: "pro" },
  { feature: "noDues", core: false, category: "operations", label: "No-due clearance", caption: "Clear library, hostel, lab dues · issue No-Due Certificate", plan: "pro" },

  // --- Engagement ---------------------------------------------------------
  { feature: "events", core: false, category: "engagement", label: "Events & calendar", caption: "RSVP, gallery, reminders", plan: "pro" },
  { feature: "ptChat", core: false, category: "engagement", label: "Parent-teacher chat", caption: "1-1 secure messaging", plan: "pro" },
  { feature: "autoWishes", core: false, category: "engagement", label: "Birthday & festival wishes", caption: "Auto WhatsApp on birthdays / festivals", plan: "pro" },
  { feature: "principalDashboard", core: false, category: "engagement", label: "Executive dashboard", caption: "KPIs, trends, board-ready charts", plan: "pro" },

  // --- Intelligence -------------------------------------------------------
  { feature: "whatsappBot", core: false, category: "intelligence", label: "WhatsApp bot", caption: "Self-serve answers for parents", plan: "enterprise" },
  { feature: "aiTeacherAssistant", core: false, category: "intelligence", label: "AI teacher assistant", caption: "Lesson plans, grading help", plan: "enterprise" },
  { feature: "predictiveInsights", core: false, category: "intelligence", label: "Predictive insights", caption: "At-risk students, fee defaults", plan: "enterprise" },
  { feature: "wellbeing", core: false, category: "intelligence", label: "Student wellbeing", caption: "Mood check-ins, counsellor flags", plan: "enterprise" },
];

export const CATEGORY_LABEL: Record<FeatureCategory, { label: string; caption: string }> = {
  core: { label: "Core (always on)", caption: "Every organisation gets these" },
  academics: { label: "Academics", caption: "Teaching & learning workflows" },
  operations: { label: "Operations", caption: "Day-to-day running" },
  engagement: { label: "Engagement", caption: "Parents, students, leadership" },
  intelligence: { label: "Intelligence", caption: "AI & analytics" },
};

export function catalogFor(type: import("./types").OrganisationType): CatalogEntry[] {
  return FEATURE_CATALOG.filter((c) => !c.onlyFor || c.onlyFor === type);
}

/** Default selection when an org is created — core only. Admin opts in later. */
export function defaultEnabledFeatures(): import("@/lib/feature-flags").Feature[] {
  return [];
}
