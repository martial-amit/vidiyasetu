import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "./quotas";

/**
 * Per-school API rate-limiter for route handlers. Pulls the school from
 * the `x-vidiyasetu-school-id` header (set by the school's API client) or
 * falls back to the request IP. The first form is what a real client
 * uses; the IP fallback prevents anonymous callers from saturating the
 * API while preserving per-school fairness for authenticated ones.
 *
 * Usage in a route:
 *   const limited = enforceRateLimit(req, { limit: 240, windowMs: 60_000 });
 *   if (limited) return limited;
 */
export function enforceRateLimit(
  req: NextRequest,
  opts?: { limit?: number; windowMs?: number; bucket?: string }
): NextResponse | null {
  const schoolId = req.headers.get("x-vidiyasetu-school-id");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const key = `${opts?.bucket ?? "api"}:${schoolId ?? `ip:${ip}`}`;
  const result = rateLimit(key, opts);
  if (result.allowed) return null;
  const retrySec = Math.ceil((result.retryAfterMs ?? 1000) / 1000);
  return NextResponse.json(
    {
      ok: false,
      error: "rate_limit_exceeded",
      detail: schoolId
        ? `Your school has exceeded ${result.limit} requests in the current window. Retry after ${retrySec}s.`
        : `Too many requests. Retry after ${retrySec}s.`,
    },
    {
      status: 429,
      headers: {
        "retry-after": String(retrySec),
        "x-ratelimit-limit": String(result.limit),
        "x-ratelimit-used": String(result.used),
      },
    }
  );
}
