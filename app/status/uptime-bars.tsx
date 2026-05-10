"use client";

import { motion } from "framer-motion";
import type { ServiceStatus } from "@/lib/ops-store";

/**
 * Renders 90 daily uptime bars, deterministic per service id so SSR
 * agrees with client. Real implementation reads from a daily uptime
 * table; demo uses a seeded hash so the same id always renders the
 * same pattern.
 */
function hash(s: string, salt: number): number {
  let h = 2166136261;
  const input = `${s}:${salt}`;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function StatusUptimeBars({
  seed,
  status,
  uptime90d,
}: {
  seed: string;
  status: ServiceStatus;
  uptime90d: number;
}) {
  // Failure-rate inferred from the 90d uptime. We sprinkle some red days
  // proportionally and put one near the right edge if the service is
  // currently degraded so the recent issue is visible.
  const failureRate = (100 - uptime90d) / 100;
  const bars = Array.from({ length: 90 }, (_, i) => {
    const r = hash(seed, i);
    const isFail = r < failureRate * 4 && i < 88;
    const isPartial = !isFail && r < failureRate * 9 && i < 88;
    if (i >= 88 && status === "DEGRADED") return "partial" as const;
    if (i >= 89 && (status === "PARTIAL_OUTAGE" || status === "MAJOR_OUTAGE")) return "fail" as const;
    if (isFail) return "fail" as const;
    if (isPartial) return "partial" as const;
    return "ok" as const;
  });

  return (
    <div className="mt-3 flex items-end gap-[2px]">
      {bars.map((kind, i) => (
        <motion.span
          key={i}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: i * 0.005, duration: 0.3 }}
          className={`h-7 w-[3px] origin-bottom rounded-sm transition-colors ${
            kind === "ok" ? "bg-emerald-500" : kind === "partial" ? "bg-amber-500" : "bg-rose-500"
          }`}
        />
      ))}
    </div>
  );
}
