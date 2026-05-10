"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface ActivityRow {
  id: string;
  icon: LucideIcon;
  text: React.ReactNode;
  timeAgo: string;
  tone?: "primary" | "success" | "violet" | "amber" | "rose";
}

const TONES: Record<NonNullable<ActivityRow["tone"]>, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-emerald-500/10 text-emerald-600",
  violet: "bg-violet-500/10 text-violet-600",
  amber: "bg-amber-500/10 text-amber-600",
  rose: "bg-rose-500/10 text-rose-600",
};

export function ActivityFeed({ rows }: { rows: ActivityRow[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((r, i) => {
        const Icon = r.icon;
        return (
          <motion.li
            key={r.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
            className="flex items-start gap-3"
          >
            <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-md", TONES[r.tone ?? "primary"])}>
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm leading-snug text-foreground/85">{r.text}</div>
              <div className="text-[11px] text-muted-foreground">{r.timeAgo}</div>
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}
