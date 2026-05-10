/**
 * Lightweight in-memory rate limiter — fixed-window counters keyed by string.
 *
 * Good enough for single-instance demo / staging. Swap for Upstash Redis
 * (`@upstash/ratelimit` + `@upstash/redis`) on multi-instance Vercel — same
 * `check()` signature, just back the bucket with Redis HINCRBY + EXPIRE.
 *
 * Each policy has its own bucket map so different limits don't collide.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

interface Policy {
  /** Max requests in the window. */
  max: number;
  /** Window length in milliseconds. */
  windowMs: number;
  /** Optional human label for logs. */
  label: string;
}

const POLICIES = {
  signin: { max: 5, windowMs: 15 * 60_000, label: "Sign-in attempts" },
  demoForm: { max: 3, windowMs: 60 * 60_000, label: "Demo booking" },
  passwordReset: { max: 3, windowMs: 24 * 60 * 60_000, label: "Password reset" },
  bulkImport: { max: 5, windowMs: 60 * 60_000, label: "Bulk imports" },
  webhookRzp: { max: 1000, windowMs: 60_000, label: "Razorpay webhook" },
  apiDefault: { max: 60, windowMs: 60_000, label: "API calls" },
} as const;

export type PolicyName = keyof typeof POLICIES;

const buckets: Record<PolicyName, Map<string, Bucket>> = {
  signin: new Map(),
  demoForm: new Map(),
  passwordReset: new Map(),
  bulkImport: new Map(),
  webhookRzp: new Map(),
  apiDefault: new Map(),
};

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
  limit: number;
  retryAfterSec: number;
}

/**
 * Check if `key` (typically `${policy}:${ip}` or `${policy}:${schoolId}`) is
 * within the policy's window. Mutates state — returns `ok: false` when over.
 */
export function check(policyName: PolicyName, key: string): RateLimitResult {
  const policy: Policy = POLICIES[policyName];
  const bucketMap = buckets[policyName];
  const now = Date.now();
  const existing = bucketMap.get(key);

  if (!existing || existing.resetAt <= now) {
    bucketMap.set(key, { count: 1, resetAt: now + policy.windowMs });
    return {
      ok: true,
      remaining: policy.max - 1,
      resetAt: now + policy.windowMs,
      limit: policy.max,
      retryAfterSec: 0,
    };
  }

  if (existing.count >= policy.max) {
    return {
      ok: false,
      remaining: 0,
      resetAt: existing.resetAt,
      limit: policy.max,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    ok: true,
    remaining: policy.max - existing.count,
    resetAt: existing.resetAt,
    limit: policy.max,
    retryAfterSec: 0,
  };
}

/** Best-effort cleanup so the maps don't grow unboundedly in long-running dev. */
export function sweep() {
  const now = Date.now();
  for (const map of Object.values(buckets)) {
    for (const [k, v] of map.entries()) if (v.resetAt <= now) map.delete(k);
  }
}

if (typeof globalThis !== "undefined" && !(globalThis as { __vidiyasetu_rl_swept?: boolean }).__vidiyasetu_rl_swept) {
  setInterval(sweep, 5 * 60_000).unref?.();
  (globalThis as { __vidiyasetu_rl_swept?: boolean }).__vidiyasetu_rl_swept = true;
}

/** Pull a stable client IP from common headers; falls back to "unknown". */
export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  const real = headers.get("x-real-ip");
  if (real) return real.trim();
  const cf = headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  return "unknown";
}

/** Helper for route handlers — applies a policy and returns a Response if blocked. */
export function rateLimitResponse(result: RateLimitResult, label: string): Response | null {
  if (result.ok) return null;
  return new Response(
    JSON.stringify({
      ok: false,
      error: `Too many requests · ${label}. Try again in ${result.retryAfterSec}s.`,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(result.retryAfterSec),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(Math.floor(result.resetAt / 1000)),
      },
    }
  );
}
