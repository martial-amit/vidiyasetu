"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface QuickAction {
  href: string;
  icon: LucideIcon;
  label: string;
  caption?: string;
  tone?: "primary" | "success" | "violet" | "amber" | "rose";
}

const TONES: Record<NonNullable<QuickAction["tone"]>, string> = {
  primary: "from-primary/12 to-primary/2 text-primary group-hover:from-primary/16",
  success: "from-emerald-500/12 to-emerald-500/2 text-emerald-600",
  violet: "from-violet-500/12 to-violet-500/2 text-violet-600",
  amber: "from-amber-500/14 to-amber-500/2 text-amber-600",
  rose: "from-rose-500/12 to-rose-500/2 text-rose-600",
};

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {actions.map((a, i) => (
        <motion.div
          key={a.href}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: i * 0.04 }}
        >
          <Link
            href={a.href}
            className="group flex h-full items-center gap-3 rounded-xl border bg-card p-4 transition-all hover:-translate-y-px hover:shadow-soft"
          >
            <span
              className={cn(
                "grid size-10 place-items-center rounded-xl bg-gradient-to-br transition-colors",
                TONES[a.tone ?? "primary"]
              )}
            >
              <a.icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium leading-tight">{a.label}</div>
              {a.caption && <div className="truncate text-[11px] text-muted-foreground">{a.caption}</div>}
            </div>
            <ArrowRight className="size-4 shrink-0 -translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
