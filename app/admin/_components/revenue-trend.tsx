"use client";

import { motion } from "framer-motion";

interface Point {
  monthIso: string;
  collectedPaise: number;
  invoicesIssued: number;
  label: string;
}

export function OpsRevenueTrend({ points }: { points: Point[] }) {
  const max = Math.max(...points.map((p) => p.collectedPaise), 1);
  return (
    <div className="mt-4 flex items-end gap-1.5">
      {points.map((p, i) => {
        const heightPct = (p.collectedPaise / max) * 100;
        const isLatest = i === points.length - 1;
        const friendly = p.collectedPaise >= 100000 ? `₹${(p.collectedPaise / 100000).toFixed(1)}L` : `₹${(p.collectedPaise / 100).toLocaleString("en-IN")}`;
        return (
          <motion.div
            key={p.monthIso}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: i * 0.04, duration: 0.45 }}
            className="group relative flex min-w-[34px] flex-1 origin-bottom flex-col items-center"
          >
            <div className="relative flex h-32 w-full items-end overflow-hidden rounded-t-md bg-secondary/40">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(8, heightPct)}%` }}
                transition={{ delay: i * 0.04 + 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className={`w-full bg-gradient-to-t ${isLatest ? "from-emerald-600 to-emerald-300" : "from-emerald-500/80 to-emerald-300/80"}`}
              />
            </div>
            <span className="mt-1 text-[9px] font-medium tabular-nums text-muted-foreground">{p.label}</span>
            <div className="pointer-events-none absolute -top-12 z-10 hidden whitespace-nowrap rounded-md border bg-card px-2 py-1 text-[10px] font-medium shadow-soft-md group-hover:block">
              <div>{friendly}</div>
              <div className="text-muted-foreground">{p.invoicesIssued} invoices</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
