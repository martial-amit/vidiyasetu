"use client";

import { motion } from "framer-motion";
import { Phone, Heart } from "lucide-react";
import { HELPLINES } from "@/lib/wellbeing-store";

/**
 * Always-visible helpline strip. Shown on every wellbeing surface so a
 * student in distress doesn't need to navigate to find help.
 */
export function HelplineStrip() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border-2 border-rose-500/20 bg-gradient-to-br from-rose-500/[0.06] to-amber-500/[0.06] p-4"
    >
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-700">
        <Heart className="size-3.5" />
        If you need to talk to someone — right now
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {HELPLINES.map((h) => (
          <a
            key={h.name}
            href={`tel:${h.number.replace(/\s/g, "")}`}
            className="group flex items-center gap-2.5 rounded-xl border bg-card/80 px-3 py-2.5 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:shadow-soft-md"
          >
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-rose-500/15 text-rose-700">
              <Phone className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-xs font-semibold">{h.name}</span>
                <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-rose-700 group-hover:underline">
                  {h.number}
                </span>
              </div>
              <p className="truncate text-[10px] text-muted-foreground">
                {h.description} · {h.hours}
              </p>
            </div>
          </a>
        ))}
      </div>
    </motion.section>
  );
}
