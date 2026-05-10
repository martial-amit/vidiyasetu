/**
 * Per-school quotas and rate limits. The plan tier sets the headline
 * caps; this module exposes:
 *
 *   - getSchoolQuotas(schoolId): static caps + current usage in one call
 *   - checkQuota(schoolId, kind, n=1): non-mutating check that throws
 *     QuotaExceededError if kind+n would exceed the plan
 *   - consumeQuota(schoolId, kind, n=1): check + record usage atomically
 *   - rateLimit(key): sliding-window per-key limiter (60 reqs / minute
 *     default) used to protect endpoints from a single school spamming
 *
 * The store is in-memory for demo. Production swaps each Map for an
 * Upstash Redis hash with a 24h TTL on usage and a 90d TTL on caps.
 */
import {
  getSchoolBillingProfile,
  getSubscription,
  listSchoolBillingProfiles,
  PLANS,
} from "./billing-store";
import type { PlanTier } from "./feature-flags";

export type QuotaKind =
  | "students"
  | "storageBytes"
  | "whatsappMonth"
  | "smsMonth"
  | "pdfPerHour"
  | "aiTaskPerDay"
  | "apiCallsPerMinute";

export interface QuotaCap {
  kind: QuotaKind;
  limit: number;
  unit: string;
  /** Soft warn threshold (e.g. 80% of limit) */
  warnAt: number;
}

export interface QuotaUsage {
  kind: QuotaKind;
  used: number;
  /** Unix epoch ms when the current window opened */
  windowStart: number;
}

export interface QuotaSummaryRow {
  kind: QuotaKind;
  label: string;
  limit: number;
  used: number;
  pct: number;
  unit: string;
  state: "OK" | "WARN" | "EXCEEDED";
  resetsIn?: string;
}

const QUOTA_LABELS: Record<QuotaKind, string> = {
  students: "Students",
  storageBytes: "Storage",
  whatsappMonth: "WhatsApp messages this month",
  smsMonth: "SMS this month",
  pdfPerHour: "PDF generations / hour",
  aiTaskPerDay: "AI tasks / day",
  apiCallsPerMinute: "API calls / minute",
};

const QUOTA_UNITS: Record<QuotaKind, string> = {
  students: "students",
  storageBytes: "GB",
  whatsappMonth: "messages",
  smsMonth: "messages",
  pdfPerHour: "PDFs",
  aiTaskPerDay: "tasks",
  apiCallsPerMinute: "calls",
};

export class QuotaExceededError extends Error {
  constructor(
    public kind: QuotaKind,
    public limit: number,
    public used: number
  ) {
    super(`Quota exceeded for ${kind}: ${used}/${limit}`);
    this.name = "QuotaExceededError";
  }
}

// ---------- caps from plan ----------

const RATE_BASE: Record<PlanTier, { pdfPerHour: number; aiTaskPerDay: number; apiCallsPerMinute: number; smsMonth: number }> = {
  free: { pdfPerHour: 50, aiTaskPerDay: 0, apiCallsPerMinute: 60, smsMonth: 0 },
  pro: { pdfPerHour: 500, aiTaskPerDay: 0, apiCallsPerMinute: 240, smsMonth: 5000 },
  enterprise: { pdfPerHour: 2000, aiTaskPerDay: 200, apiCallsPerMinute: 600, smsMonth: 25000 },
};

export function capsForPlan(plan: PlanTier): QuotaCap[] {
  const def = PLANS[plan];
  const rate = RATE_BASE[plan];
  return [
    { kind: "students", limit: def.studentsCap ?? Number.POSITIVE_INFINITY, unit: QUOTA_UNITS.students, warnAt: 0.85 },
    { kind: "storageBytes", limit: def.storageGb * 1024 * 1024 * 1024, unit: QUOTA_UNITS.storageBytes, warnAt: 0.85 },
    { kind: "whatsappMonth", limit: def.whatsappPerMonth, unit: QUOTA_UNITS.whatsappMonth, warnAt: 0.85 },
    { kind: "smsMonth", limit: rate.smsMonth, unit: QUOTA_UNITS.smsMonth, warnAt: 0.85 },
    { kind: "pdfPerHour", limit: rate.pdfPerHour, unit: QUOTA_UNITS.pdfPerHour, warnAt: 0.8 },
    { kind: "aiTaskPerDay", limit: rate.aiTaskPerDay, unit: QUOTA_UNITS.aiTaskPerDay, warnAt: 0.8 },
    { kind: "apiCallsPerMinute", limit: rate.apiCallsPerMinute, unit: QUOTA_UNITS.apiCallsPerMinute, warnAt: 0.8 },
  ];
}

// ---------- usage store ----------

const usageStore = new Map<string, Map<QuotaKind, QuotaUsage>>();

function windowFor(kind: QuotaKind): number {
  switch (kind) {
    case "apiCallsPerMinute":
      return 60_000;
    case "pdfPerHour":
      return 60 * 60_000;
    case "aiTaskPerDay":
      return 24 * 60 * 60_000;
    case "whatsappMonth":
    case "smsMonth":
      return 30 * 24 * 60 * 60_000;
    default:
      return Number.POSITIVE_INFINITY;
  }
}

function ensureMap(schoolId: string): Map<QuotaKind, QuotaUsage> {
  if (!usageStore.has(schoolId)) usageStore.set(schoolId, new Map());
  return usageStore.get(schoolId)!;
}

function getOrSeedUsage(schoolId: string, kind: QuotaKind): QuotaUsage {
  const map = ensureMap(schoolId);
  let usage = map.get(kind);
  const now = Date.now();
  const win = windowFor(kind);
  if (!usage) {
    usage = { kind, used: 0, windowStart: now };
    map.set(kind, usage);
  }
  // Reset the window when expired
  if (Number.isFinite(win) && now - usage.windowStart >= win) {
    usage.used = 0;
    usage.windowStart = now;
  }
  return usage;
}

/**
 * Bootstrap usage with realistic fake numbers per-school (deterministic
 * by schoolId) so the super-admin and per-school quota panels look
 * alive on first load.
 */
function bootstrap(schoolId: string) {
  const map = ensureMap(schoolId);
  if (map.size > 0) return;
  const profile = getSchoolBillingProfile(schoolId);
  const sub = getSubscription(schoolId);
  if (!profile || !sub) return;
  const caps = capsForPlan(sub.plan);

  let h = 0;
  for (let i = 0; i < schoolId.length; i++) h = (h * 31 + schoolId.charCodeAt(i)) >>> 0;
  const seed = (n: number) => {
    h = (h * 1103515245 + 12345) >>> 0;
    return (h % n) / n;
  };

  for (const cap of caps) {
    const r = seed(1000) * 0.92; // 0..0.92 of cap, biased low
    const used = cap.kind === "students" ? profile.studentCount : Math.floor(cap.limit * r);
    map.set(cap.kind, {
      kind: cap.kind,
      used,
      windowStart: Date.now() - Math.floor(seed(1000) * Math.min(windowFor(cap.kind), 10 * 60_000)),
    });
  }
}

// ---------- public API ----------

export function checkQuota(schoolId: string, kind: QuotaKind, n = 1): { ok: boolean; used: number; limit: number } {
  bootstrap(schoolId);
  const sub = getSubscription(schoolId);
  if (!sub) return { ok: false, used: 0, limit: 0 };
  const caps = capsForPlan(sub.plan);
  const cap = caps.find((c) => c.kind === kind);
  if (!cap) return { ok: true, used: 0, limit: Number.POSITIVE_INFINITY };
  const usage = getOrSeedUsage(schoolId, kind);
  return { ok: usage.used + n <= cap.limit, used: usage.used, limit: cap.limit };
}

export function consumeQuota(schoolId: string, kind: QuotaKind, n = 1): QuotaUsage {
  bootstrap(schoolId);
  const sub = getSubscription(schoolId);
  if (!sub) throw new Error("School has no subscription");
  const caps = capsForPlan(sub.plan);
  const cap = caps.find((c) => c.kind === kind);
  if (!cap) throw new Error(`Unknown quota kind: ${kind}`);
  const usage = getOrSeedUsage(schoolId, kind);
  if (usage.used + n > cap.limit) {
    throw new QuotaExceededError(kind, cap.limit, usage.used);
  }
  usage.used += n;
  return usage;
}

export interface SchoolQuotaSummary {
  schoolId: string;
  plan: PlanTier;
  rows: QuotaSummaryRow[];
  /** Highest pct across all rows — useful for sorting */
  worstPct: number;
  /** Number of rows currently exceeded */
  exceededCount: number;
  /** Number of rows in WARN state */
  warningCount: number;
}

export function getSchoolQuotas(schoolId: string): SchoolQuotaSummary | null {
  bootstrap(schoolId);
  const sub = getSubscription(schoolId);
  if (!sub) return null;
  const caps = capsForPlan(sub.plan);
  let worstPct = 0;
  let exceeded = 0;
  let warning = 0;
  const rows = caps.map<QuotaSummaryRow>((cap) => {
    const usage = getOrSeedUsage(schoolId, cap.kind);
    const used = cap.kind === "storageBytes" ? Math.round(usage.used / (1024 * 1024 * 1024) * 100) / 100 : usage.used;
    const limit = cap.kind === "storageBytes" ? Math.round(cap.limit / (1024 * 1024 * 1024)) : cap.limit;
    const pct = limit === 0 ? 0 : Math.min(100, Math.round((usage.used / cap.limit) * 100));
    const state: QuotaSummaryRow["state"] = pct >= 100 ? "EXCEEDED" : pct >= cap.warnAt * 100 ? "WARN" : "OK";
    if (state === "EXCEEDED") exceeded++;
    if (state === "WARN") warning++;
    if (pct > worstPct) worstPct = pct;
    return {
      kind: cap.kind,
      label: QUOTA_LABELS[cap.kind],
      limit,
      used,
      pct,
      unit: cap.unit,
      state,
      resetsIn: resetWindowLabel(cap.kind, usage.windowStart),
    };
  });
  return { schoolId, plan: sub.plan, rows, worstPct, exceededCount: exceeded, warningCount: warning };
}

function resetWindowLabel(kind: QuotaKind, windowStart: number): string | undefined {
  const win = windowFor(kind);
  if (!Number.isFinite(win)) return undefined;
  const elapsed = Date.now() - windowStart;
  const remaining = Math.max(0, win - elapsed);
  if (remaining < 60_000) return "<1m";
  if (remaining < 3600_000) return `${Math.round(remaining / 60_000)}m`;
  if (remaining < 24 * 3600_000) return `${Math.round(remaining / 3600_000)}h`;
  return `${Math.round(remaining / (24 * 3600_000))}d`;
}

// ---------- sliding-window rate limiter (per-key) ----------

interface BucketState {
  // Time-stamps of recent hits within window
  hits: number[];
}

const limiterStore = new Map<string, BucketState>();

export interface RateLimitResult {
  allowed: boolean;
  used: number;
  limit: number;
  /** ms until the next slot opens up */
  retryAfterMs?: number;
}

/**
 * Sliding-window rate limiter. Default 60 hits per 60_000 ms, keyed by
 * a string the caller picks (e.g. `${schoolId}:api`).
 *
 * Production replaces this with Upstash Redis ZREMRANGEBYSCORE +
 * ZADD + ZCARD pattern, which is the same algorithm in distributed
 * form. The interface stays identical.
 */
export function rateLimit(key: string, opts?: { limit?: number; windowMs?: number }): RateLimitResult {
  const limit = opts?.limit ?? 60;
  const windowMs = opts?.windowMs ?? 60_000;
  const now = Date.now();
  const bucket = limiterStore.get(key) ?? { hits: [] };
  // Drop hits older than the window
  const cutoff = now - windowMs;
  bucket.hits = bucket.hits.filter((t) => t >= cutoff);
  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0]!;
    limiterStore.set(key, bucket);
    return {
      allowed: false,
      used: bucket.hits.length,
      limit,
      retryAfterMs: Math.max(0, oldest + windowMs - now),
    };
  }
  bucket.hits.push(now);
  limiterStore.set(key, bucket);
  return { allowed: true, used: bucket.hits.length, limit };
}

export function listAllSchoolQuotas(): SchoolQuotaSummary[] {
  return listSchoolBillingProfiles()
    .map((p) => getSchoolQuotas(p.schoolId))
    .filter((x): x is SchoolQuotaSummary => !!x)
    .sort((a, b) => b.worstPct - a.worstPct);
}
