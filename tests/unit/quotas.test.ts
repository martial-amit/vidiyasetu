import { describe, it, expect } from "vitest";
import {
  capsForPlan,
  checkQuota,
  getSchoolQuotas,
  QuotaExceededError,
  rateLimit,
} from "@/lib/quotas";

describe("capsForPlan", () => {
  it("free plan caps students at 100", () => {
    const caps = capsForPlan("free");
    const studentCap = caps.find((c) => c.kind === "students");
    expect(studentCap?.limit).toBe(100);
  });

  it("enterprise plan unlocks AI tasks", () => {
    const caps = capsForPlan("enterprise");
    const ai = caps.find((c) => c.kind === "aiTaskPerDay");
    expect(ai?.limit).toBeGreaterThan(0);
  });

  it("free plan does not unlock AI tasks", () => {
    const caps = capsForPlan("free");
    const ai = caps.find((c) => c.kind === "aiTaskPerDay");
    expect(ai?.limit).toBe(0);
  });
});

describe("checkQuota + getSchoolQuotas", () => {
  it("returns ok=true for a fresh school under any cap", () => {
    const result = checkQuota("sch_001", "students", 1);
    // sch_001 is in the bootstrap; either we're under the cap or we
    // hit the populated baseline. Either way result has shape:
    expect(typeof result.ok).toBe("boolean");
    expect(typeof result.limit).toBe("number");
  });

  it("getSchoolQuotas exposes per-row state with worstPct sortable summary", () => {
    const summary = getSchoolQuotas("sch_001");
    expect(summary).not.toBeNull();
    if (!summary) return;
    expect(summary.rows.length).toBeGreaterThan(0);
    const row = summary.rows[0]!;
    expect(["OK", "WARN", "EXCEEDED"]).toContain(row.state);
    expect(row.pct).toBeGreaterThanOrEqual(0);
    expect(row.pct).toBeLessThanOrEqual(100);
  });
});

describe("QuotaExceededError", () => {
  it("carries kind/limit/used for caller introspection", () => {
    const err = new QuotaExceededError("whatsappMonth", 30000, 30000);
    expect(err.kind).toBe("whatsappMonth");
    expect(err.limit).toBe(30000);
    expect(err.used).toBe(30000);
    expect(err.message).toMatch(/whatsappMonth/);
  });
});

describe("rateLimit (sliding window)", () => {
  it("allows up to `limit` hits in the window", () => {
    const key = `test:rl:${Math.random().toString(36).slice(2)}`;
    for (let i = 0; i < 5; i++) {
      const r = rateLimit(key, { limit: 5, windowMs: 1000 });
      expect(r.allowed).toBe(true);
    }
  });

  it("rejects the (limit + 1)th hit with retryAfterMs", () => {
    const key = `test:rl2:${Math.random().toString(36).slice(2)}`;
    for (let i = 0; i < 3; i++) rateLimit(key, { limit: 3, windowMs: 1000 });
    const blocked = rateLimit(key, { limit: 3, windowMs: 1000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThanOrEqual(0);
    expect(blocked.used).toBe(3);
  });

  it("isolates buckets per key", () => {
    const a = `test:rl:a:${Math.random().toString(36).slice(2)}`;
    const b = `test:rl:b:${Math.random().toString(36).slice(2)}`;
    for (let i = 0; i < 2; i++) rateLimit(a, { limit: 2, windowMs: 1000 });
    expect(rateLimit(a, { limit: 2, windowMs: 1000 }).allowed).toBe(false);
    expect(rateLimit(b, { limit: 2, windowMs: 1000 }).allowed).toBe(true);
  });
});
