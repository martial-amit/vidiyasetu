"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { NumberCounter } from "@/components/animations";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon | React.ReactNode;
  label: string;
  value: number;
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
  trend?: { value: number; positive?: boolean; suffix?: string };
  caption?: string;
  tone?: "primary" | "success" | "violet" | "amber" | "rose";
  delay?: number;
  /** Tiny inline sparkline; values 0..1 */
  spark?: number[];
}

const TONES: Record<NonNullable<StatCardProps["tone"]>, { iconBg: string; spark: string }> = {
  primary: { iconBg: "bg-primary/10 text-primary", spark: "from-primary/60 to-primary/15" },
  success: { iconBg: "bg-emerald-500/10 text-emerald-600", spark: "from-emerald-500/60 to-emerald-500/15" },
  violet: { iconBg: "bg-violet-500/10 text-violet-600", spark: "from-violet-500/60 to-violet-500/15" },
  amber: { iconBg: "bg-amber-500/10 text-amber-600", spark: "from-amber-500/60 to-amber-500/15" },
  rose: { iconBg: "bg-rose-500/10 text-rose-600", spark: "from-rose-500/60 to-rose-500/15" },
};

export function StatCard({
  icon,
  label,
  value,
  format,
  prefix,
  suffix,
  trend,
  caption,
  tone = "primary",
  delay = 0,
  spark,
}: StatCardProps) {
  const t = TONES[tone];
  const positive = trend?.positive ?? (trend?.value ?? 0) >= 0;
  const iconNode = React.isValidElement(icon)
    ? icon
    : typeof icon === "function"
      ? React.createElement(icon as LucideIcon, { className: "size-4" })
      : icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl border bg-card p-5 shadow-soft-sm"
    >
      <div className="flex items-start justify-between">
        <span className={cn("grid size-9 place-items-center rounded-lg", t.iconBg)}>
          {iconNode}
        </span>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
              positive ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
            )}
          >
            {positive ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(trend.value)}
            {trend.suffix ?? "%"}
          </span>
        )}
      </div>

      <div className="mt-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
        {prefix}
        <NumberCounter to={value} format={format} duration={1.6} />
        {suffix}
      </div>
      {caption && <div className="mt-1 text-xs text-muted-foreground">{caption}</div>}

      {spark && spark.length > 0 && (
        <div className="mt-3 flex h-8 items-end gap-0.5">
          {spark.map((v, i) => (
            <motion.div
              key={i}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: Math.max(0.08, v) }}
              transition={{ duration: 0.6, delay: delay + 0.4 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "bottom" }}
              className={cn("flex-1 rounded-sm bg-gradient-to-t", t.spark)}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
