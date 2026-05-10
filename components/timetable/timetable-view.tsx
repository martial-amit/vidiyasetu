"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Coffee, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { DAYS, PERIODS, type DayOfWeek, type TimetableSlot } from "@/lib/timetable-store";
import { cn } from "@/lib/utils";

const SUBJECT_TONES: Record<string, string> = {
  ENG: "from-amber-500/15 to-amber-500/0 text-amber-700",
  HIN: "from-rose-500/15 to-rose-500/0 text-rose-700",
  MAR: "from-rose-500/15 to-rose-500/0 text-rose-700",
  MATH: "from-primary/15 to-primary/0 text-primary",
  SCI: "from-emerald-500/15 to-emerald-500/0 text-emerald-700",
  SST: "from-violet-500/15 to-violet-500/0 text-violet-700",
  PHY: "from-cyan-500/15 to-cyan-500/0 text-cyan-700",
  CHEM: "from-fuchsia-500/15 to-fuchsia-500/0 text-fuchsia-700",
  BIO: "from-emerald-500/15 to-emerald-500/0 text-emerald-700",
  CS: "from-violet-500/15 to-violet-500/0 text-violet-700",
  PE: "from-orange-500/15 to-orange-500/0 text-orange-700",
};

interface Props {
  title: string;
  subtitle?: string;
  slots: TimetableSlot[];
  mode: "teacher" | "parent";
}

export function TimetableView({ title, subtitle, slots, mode }: Props) {
  const today = new Date();
  const todayCode = (["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][today.getDay()] ?? "MON") as DayOfWeek | "SUN";

  function slotAt(day: DayOfWeek, periodIndex: number) {
    return slots.find((s) => s.dayOfWeek === day && s.periodIndex === periodIndex);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        subtitle={subtitle}
        right={
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Download className="size-3.5" /> Print
          </Button>
        }
      />

      <div className="overflow-x-auto rounded-2xl border bg-card shadow-soft-sm print:border-0 print:shadow-none">
        <div className="min-w-[700px]">
          <div className="sticky top-0 z-10 grid grid-cols-[110px_repeat(6,minmax(0,1fr))] border-b bg-secondary/50 backdrop-blur">
            <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Period
            </div>
            {DAYS.map((d) => (
              <div
                key={d.code}
                className={cn(
                  "border-l px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wider transition-colors",
                  d.code === todayCode ? "bg-primary/10 text-primary" : "text-muted-foreground"
                )}
              >
                {d.label}
              </div>
            ))}
          </div>
          {PERIODS.map((p) => (
            <div
              key={p.index}
              className={cn(
                "grid grid-cols-[110px_repeat(6,minmax(0,1fr))] border-b last:border-b-0",
                p.isBreak && "bg-secondary/30"
              )}
            >
              <div className="border-r px-3 py-2 text-xs">
                <div className="font-medium tabular-nums">{p.label}</div>
                <div className="text-[10px] text-muted-foreground tabular-nums">
                  {p.start}–{p.end}
                </div>
              </div>
              {DAYS.map((d, di) => {
                const slot = slotAt(d.code, p.index);
                const isToday = d.code === todayCode;
                if (p.isBreak) {
                  return (
                    <div key={d.code} className="grid place-items-center border-l p-2 text-[10px] text-muted-foreground">
                      <Coffee className="size-3" />
                    </div>
                  );
                }
                if (!slot) {
                  return <div key={d.code} className="border-l p-2 text-[10px] text-muted-foreground/40">—</div>;
                }
                const tint = SUBJECT_TONES[slot.subjectCode] ?? SUBJECT_TONES.MATH!;
                return (
                  <motion.div
                    key={d.code}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: 0.005 * (di + p.index) }}
                    className={cn(
                      "relative border-l p-1.5",
                      isToday && "bg-primary/[0.02]"
                    )}
                  >
                    <div className={cn("h-full rounded-md border bg-gradient-to-br p-1.5", tint)}>
                      <div className="text-[10px] font-bold uppercase tracking-wider">
                        {slot.subjectCode}
                      </div>
                      {mode === "teacher" ? (
                        <div className="mt-0.5 truncate text-[10px] text-foreground/80">
                          {slot.classId.replace(/^cls_/, "Class ")}
                        </div>
                      ) : (
                        <div className="mt-0.5 truncate text-[10px] text-foreground/80">
                          {slot.teacherName}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
