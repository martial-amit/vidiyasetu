/**
 * Demo-mode helpers.
 *
 * The Vidiya Setu sales pitch uses a fixed demo account:
 *   email: demo@vidiyasetu.app
 *   phone: 9999912345
 *   OTP:   any 6 digits in dev / DEMO_OTP env in prod
 *
 * Two flags worth distinguishing:
 *   - `isDemoMode()`   → no Postgres + no Clerk are configured (dev preview)
 *   - `isDemoSchool()` → user is signed in as the seeded demo tenant
 *
 * The banner uses `isDemoSchool` so real production tenants don't see it.
 */
import { features } from "./config";

export const DEMO_EMAIL = "demo@vidiyasetu.app";
export const DEMO_PHONE = "9999912345";
export const DEMO_SLUG = "sunrise-public-school-pune";

export function isDemoMode(): boolean {
  return !features.database || !features.clerk;
}

export interface VidiyaSetuUserLite {
  email?: string | null;
  phone?: string | null;
  schoolId?: string | null;
}

export function isDemoUser(user: VidiyaSetuUserLite | null | undefined): boolean {
  if (!user) return false;
  if (user.email === DEMO_EMAIL) return true;
  if (user.phone === DEMO_PHONE || user.phone === `+91${DEMO_PHONE}`) return true;
  return false;
}

/**
 * The demo data resets every 24 hours via a scheduled cron (see
 * /api/cron/reset-demo). Returns the next reset timestamp so the banner can
 * show "resets in 4h 12m".
 */
export function nextDemoReset(): Date {
  const d = new Date();
  d.setUTCHours(20, 0, 0, 0); // 20:00 UTC = 01:30 IST next day
  if (d.getTime() < Date.now()) d.setUTCDate(d.getUTCDate() + 1);
  return d;
}

export function timeUntilDemoReset(): string {
  const ms = nextDemoReset().getTime() - Date.now();
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
