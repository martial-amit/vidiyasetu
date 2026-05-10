import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getDefaultOrganisation, getOrganisation } from "./store";
import type { Organisation, Campus } from "./types";

export const ORG_COOKIE = "vidiyasetu.org";
export const CAMPUS_COOKIE = "vidiyasetu.campus";

/** Resolve the active organisation. Falls back to the seeded default.
 *  Cached per-request so layout + every page share one cookie read. */
export const getCurrentOrganisation = cache(async (): Promise<Organisation> => {
  const store = await cookies();
  const id = store.get(ORG_COOKIE)?.value;
  if (id) {
    const found = getOrganisation(id);
    if (found) return found;
  }
  return getDefaultOrganisation();
});

/** Resolve the active campus inside the active org. Falls back to primary. */
export const getCurrentCampus = cache(async (): Promise<Campus> => {
  const org = await getCurrentOrganisation();
  const store = await cookies();
  const id = store.get(CAMPUS_COOKIE)?.value;
  if (id) {
    const found = org.campuses.find((c) => c.id === id);
    if (found) return found;
  }
  return org.campuses.find((c) => c.isPrimary) ?? org.campuses[0]!;
});
