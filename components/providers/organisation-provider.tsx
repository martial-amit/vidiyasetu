"use client";

import * as React from "react";
import type { Feature } from "@/lib/feature-flags";
import { terms, type OrgTerms } from "@/lib/org/terms";
import type { Campus, Organisation } from "@/lib/org/types";

interface OrganisationContext {
  org: Organisation;
  campus: Campus;
  /** Switch the active campus. Persists via cookie so the next request agrees. */
  setCampus: (campusId: string) => void;
  /** Update the org locally (mock store mutates server-side; this re-syncs). */
  refresh: () => void;
  /** Per-org feature check. */
  hasFeature: (f: Feature) => boolean;
  /** Type-aware vocabulary. */
  terms: OrgTerms;
}

const Ctx = React.createContext<OrganisationContext | null>(null);

const CAMPUS_COOKIE = "vidiyasetu.campus";

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

interface ProviderProps {
  org: Organisation;
  initialCampusId?: string | null;
  children: React.ReactNode;
}

export function OrganisationProvider({ org: initialOrg, initialCampusId, children }: ProviderProps) {
  const [org, setOrg] = React.useState<Organisation>(initialOrg);
  const [campusId, setCampusId] = React.useState<string>(
    initialCampusId ?? initialOrg.campuses.find((c) => c.isPrimary)?.id ?? initialOrg.campuses[0]!.id
  );

  React.useEffect(() => {
    setOrg(initialOrg);
  }, [initialOrg]);

  const campus = React.useMemo(() => {
    return org.campuses.find((c) => c.id === campusId) ?? org.campuses[0]!;
  }, [org.campuses, campusId]);

  const setCampus = React.useCallback((id: string) => {
    if (org.campuses.some((c) => c.id === id)) {
      setCampusId(id);
      writeCookie(CAMPUS_COOKIE, id);
    }
  }, [org.campuses]);

  const refresh = React.useCallback(() => {
    setOrg({ ...initialOrg });
  }, [initialOrg]);

  const hasFeature = React.useCallback((f: Feature) => org.features.includes(f), [org.features]);

  const t = React.useMemo(() => terms(org.type), [org.type]);

  const value = React.useMemo<OrganisationContext>(
    () => ({ org, campus, setCampus, refresh, hasFeature, terms: t }),
    [org, campus, setCampus, refresh, hasFeature, t]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOrganisation() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useOrganisation must be used inside OrganisationProvider");
  return ctx;
}

/** Convenience accessor for the type-aware terminology. */
export function useTerms() {
  return useOrganisation().terms;
}
