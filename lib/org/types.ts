/**
 * Organisation = the top-level tenant. Replaces the older "School" identity
 * so the same product can serve schools and colleges. An Organisation owns
 * one or more Campuses, has its own branding, and chooses which features to
 * enable from the catalog.
 *
 * Mock-store-backed for now; the same shape will move to Prisma once the
 * back-end migration lands.
 */

import type { Feature } from "@/lib/feature-flags";

export type OrganisationType = "SCHOOL" | "COLLEGE";

export type SchoolBoard =
  | "CBSE"
  | "ICSE"
  | "STATE"
  | "IB"
  | "CAMBRIDGE"
  | "NIOS"
  | "OTHER";

export type CollegeStream = "ARTS" | "SCIENCE" | "COMMERCE" | "ENGINEERING" | "MEDICAL" | "MIXED" | "OTHER";

export interface Campus {
  id: string;
  organisationId: string;
  name: string;
  city: string;
  address?: string;
  phone?: string | null;
  isPrimary: boolean;
}

export interface Organisation {
  id: string;
  slug: string;
  name: string;
  type: OrganisationType;
  /** Affiliation (school) or stream (college). Optional. */
  board?: SchoolBoard | null;
  stream?: CollegeStream | null;
  /** Marks orgs created for sales/demo purposes — never billed, banner shown. */
  isDemo: boolean;
  primaryColor: string;
  logoUrl?: string | null;
  /** Subset of the global Feature catalog that this org has switched on. */
  features: Feature[];
  /** Plan tier — drives which features the org *can* enable. */
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
  /** Resolved at read time — first campus is primary. */
  campuses: Campus[];
}

export type OrganisationDraft = Omit<Organisation, "id" | "slug" | "createdAt" | "campuses"> & {
  campuses: Omit<Campus, "id" | "organisationId">[];
};
