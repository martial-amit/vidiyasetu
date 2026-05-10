/**
 * In-memory Organisation store. Mirrors what the Prisma layer will look like:
 *   Organisation → Campus[] (1+, one primary)
 *   Organisation.features = Feature[] (enabled subset)
 *
 * The store seeds with three demo orgs so sales reps can show the product
 * without wiping/reseeding for every prospect.
 */

import type { Feature } from "@/lib/feature-flags";
import type { Campus, Organisation, OrganisationDraft, OrganisationType } from "./types";

const DEFAULT_DEMO_FEATURES: Feature[] = [
  "timetable",
  "onlineAdmissions",
  "events",
  "library",
  "transport",
  "idCards",
  "principalDashboard",
  "autoWishes",
  "noDues",
];

function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const ORGS: Organisation[] = [
  {
    id: "org_dav_ludhiana",
    slug: "dav-public-school-ludhiana",
    name: "DAV Public School",
    type: "SCHOOL",
    board: "CBSE",
    isDemo: false,
    primaryColor: "#2563EB",
    logoUrl: null,
    features: ["timetable", "onlineAdmissions", "events", "library", "principalDashboard", "autoWishes", "noDues"],
    plan: "pro",
    createdAt: "2025-04-01T00:00:00Z",
    campuses: [
      {
        id: "campus_dav_main",
        organisationId: "org_dav_ludhiana",
        name: "Main Campus",
        city: "Ludhiana",
        address: "Pakhowal Road, Ludhiana, Punjab 141008",
        phone: "+91 161 245 2121",
        isPrimary: true,
      },
    ],
  },
  {
    id: "org_demo_school",
    slug: "sunrise-public-school-pune",
    name: "Sunrise Public School",
    type: "SCHOOL",
    board: "CBSE",
    isDemo: true,
    primaryColor: "#8B5CF6",
    logoUrl: null,
    features: DEFAULT_DEMO_FEATURES,
    plan: "enterprise",
    createdAt: "2025-09-12T00:00:00Z",
    campuses: [
      {
        id: "campus_sunrise_main",
        organisationId: "org_demo_school",
        name: "Kothrud Campus",
        city: "Pune",
        address: "Kothrud, Pune, Maharashtra 411038",
        phone: "+91 20 2545 9999",
        isPrimary: true,
      },
    ],
  },
  {
    id: "org_demo_college",
    slug: "vidya-institute-of-technology",
    name: "Vidya Institute of Technology",
    type: "COLLEGE",
    board: null,
    stream: "ENGINEERING",
    isDemo: true,
    primaryColor: "#10B981",
    logoUrl: null,
    features: [...DEFAULT_DEMO_FEATURES, "hostel", "staff"],
    plan: "enterprise",
    createdAt: "2025-11-02T00:00:00Z",
    campuses: [
      {
        id: "campus_vit_main",
        organisationId: "org_demo_college",
        name: "Main Campus",
        city: "Pune",
        address: "Hinjawadi Phase 2, Pune 411057",
        phone: "+91 20 6789 0000",
        isPrimary: true,
      },
      {
        id: "campus_vit_satellite",
        organisationId: "org_demo_college",
        name: "Mumbai Centre",
        city: "Mumbai",
        address: "Andheri East, Mumbai 400069",
        phone: "+91 22 4567 8910",
        isPrimary: false,
      },
    ],
  },
];

export function listOrganisations(): Organisation[] {
  return ORGS.slice();
}

export function getOrganisation(id: string): Organisation | undefined {
  return ORGS.find((o) => o.id === id);
}

export function getOrganisationBySlug(slug: string): Organisation | undefined {
  return ORGS.find((o) => o.slug === slug);
}

export function getDefaultOrganisation(): Organisation {
  return ORGS[0]!;
}

export function listDemoOrganisations(): Organisation[] {
  return ORGS.filter((o) => o.isDemo);
}

export function isFeatureEnabledForOrg(org: Organisation, feature: Feature): boolean {
  return org.features.includes(feature);
}

export function setOrganisationFeatures(id: string, features: Feature[]): Organisation | undefined {
  const org = getOrganisation(id);
  if (!org) return undefined;
  org.features = Array.from(new Set(features));
  return org;
}

export function updateOrganisation(
  id: string,
  patch: Partial<Pick<Organisation, "name" | "primaryColor" | "logoUrl" | "type" | "board" | "stream" | "plan">>
): Organisation | undefined {
  const org = getOrganisation(id);
  if (!org) return undefined;
  Object.assign(org, patch);
  return org;
}

export function addCampus(organisationId: string, input: Omit<Campus, "id" | "organisationId">): Campus | undefined {
  const org = getOrganisation(organisationId);
  if (!org) return undefined;
  const campus: Campus = {
    ...input,
    id: makeId("campus"),
    organisationId,
    isPrimary: input.isPrimary && org.campuses.every((c) => !c.isPrimary),
  };
  if (campus.isPrimary) {
    for (const c of org.campuses) c.isPrimary = false;
  }
  org.campuses.push(campus);
  return campus;
}

export function removeCampus(organisationId: string, campusId: string): boolean {
  const org = getOrganisation(organisationId);
  if (!org) return false;
  const idx = org.campuses.findIndex((c) => c.id === campusId);
  if (idx < 0) return false;
  if (org.campuses.length === 1) return false; // never delete the last campus
  const wasPrimary = org.campuses[idx]!.isPrimary;
  org.campuses.splice(idx, 1);
  if (wasPrimary) org.campuses[0]!.isPrimary = true;
  return true;
}

export function updateCampus(
  organisationId: string,
  campusId: string,
  patch: Partial<Omit<Campus, "id" | "organisationId">>
): Campus | undefined {
  const org = getOrganisation(organisationId);
  if (!org) return undefined;
  const campus = org.campuses.find((c) => c.id === campusId);
  if (!campus) return undefined;
  if (patch.isPrimary === true) {
    for (const c of org.campuses) c.isPrimary = c.id === campusId;
  }
  Object.assign(campus, patch);
  return campus;
}

export function createOrganisation(draft: OrganisationDraft): Organisation {
  const id = makeId("org");
  const slug = slugify(draft.name) || id;
  const campuses: Campus[] = draft.campuses.map((c, i) => ({
    ...c,
    id: makeId("campus"),
    organisationId: id,
    isPrimary: i === 0 ? true : !!c.isPrimary,
  }));
  if (!campuses.some((c) => c.isPrimary) && campuses[0]) campuses[0].isPrimary = true;

  const org: Organisation = {
    id,
    slug,
    name: draft.name,
    type: draft.type,
    board: draft.board ?? null,
    stream: draft.stream ?? null,
    isDemo: draft.isDemo,
    primaryColor: draft.primaryColor,
    logoUrl: draft.logoUrl ?? null,
    features: draft.features,
    plan: draft.plan,
    createdAt: new Date().toISOString(),
    campuses,
  };
  ORGS.push(org);
  return org;
}

/** Create a fully-populated demo org with sensible defaults — used by sales reps. */
export function createDemoOrganisation(input: { name: string; type: OrganisationType; city?: string }): Organisation {
  return createOrganisation({
    name: input.name,
    type: input.type,
    board: input.type === "SCHOOL" ? "CBSE" : null,
    stream: input.type === "COLLEGE" ? "MIXED" : null,
    isDemo: true,
    primaryColor: input.type === "COLLEGE" ? "#10B981" : "#2563EB",
    logoUrl: null,
    features: DEFAULT_DEMO_FEATURES,
    plan: "enterprise",
    campuses: [
      {
        name: "Main Campus",
        city: input.city ?? "Mumbai",
        isPrimary: true,
      },
    ],
  });
}
