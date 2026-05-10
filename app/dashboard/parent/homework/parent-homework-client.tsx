"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import type { HomeworkDTO, HomeworkStatus } from "@/lib/homework-store";
import { markHomeworkDone } from "@/app/actions/homework";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

interface Item extends HomeworkDTO {
  status: HomeworkStatus;
  markedDoneAt: string | null;
}

interface Props {
  child: { id: string; name: string; className: string | null };
  initialList: Item[];
  dueTodayCount: number;
  overdueCount: number;
}

const FILTERS = ["All", "Pending", "Submitted", "Late"] as const;
type Filter = (typeof FILTERS)[number];

const SUBJECT_ICON: Record<string, string> = {
  ENG: "📘", HIN: "📕", MATH: "🔢", SCI: "🔬", SST: "🌍", PHY: "⚛️",
  CHEM: "🧪", BIO: "🧬", CS: "💻", PE: "⚽",
};
const SUBJECT_TINTS: Record<string, string> = {
  ENG: "from-amber-500/15 to-amber-500/0",
  HIN: "from-rose-500/15 to-rose-500/0",
  MATH: "from-primary/15 to-primary/0",
  SCI: "from-emerald-500/15 to-emerald-500/0",
  SST: "from-violet-500/15 to-violet-500/0",
  PHY: "from-cyan-500/15 to-cyan-500/0",
  CHEM: "from-fuchsia-500/15 to-fuchsia-500/0",
  BIO: "from-emerald-500/15 to-emerald-500/0",
  CS: "from-violet-500/15 to-violet-500/0",
  PE: "from-orange-500/15 to-orange-500/0",
};

export function ParentHomeworkClient({ child, initialList, dueTodayCount, overdueCount }: Props) {
  const qc = useQueryClient();
  const [filter, setFilter] = React.useState<Filter>("All");
  const [list, setList] = React.useState<Item[]>(initialList);

  const markMutation = useMutation({
    mutationFn: (homeworkId: string) => markHomeworkDone(homeworkId, child.id),
    onMutate: (homeworkId) => {
      setList((prev) =>
        prev.map((h) =>
          h.id === homeworkId ? { ...h, status: "SUBMITTED", markedDoneAt: new Date().toISOString() } : h
        )
      );
      toast.success("Marked as done 🎉", { description: "Teacher ko notify kar diya." });
    },
    onError: () => {
      toast.error("Update fail");
      qc.invalidateQueries({ queryKey: ["parent-homework"] });
    },
  });

  const filtered = list.filter((h) => {
    if (filter === "All") return true;
    if (filter === "Pending") return h.status === "ASSIGNED";
    if (filter === "Submitted") return h.status === "SUBMITTED";
    if (filter === "Late") return h.status === "LATE" || h.status === "MISSING";
    return true;
  });

  const groups = React.useMemo(() => {
    const byDate = new Map<string, Item[]>();
    for (const h of filtered) {
      const d = h.dueDate.slice(0, 10);
      if (!byDate.has(d)) byDate.set(d, []);
      byDate.get(d)!.push(h);
    }
    return Array.from(byDate.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Homework"
        subtitle={`${child.name} ke liye assigned ${list.length} homeworks · ${child.className}`}
      />

      {/* Today's banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "rounded-2xl border p-4",
          dueTodayCount > 0
            ? "border-amber-200/60 bg-amber-50/60 dark:border-amber-900/30 dark:bg-amber-950/20"
            : "border-emerald-200/60 bg-emerald-50/60 dark:border-emerald-900/30 dark:bg-emerald-950/20"
        )}
      >
        <div className="flex items-start gap-3">
          <span className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full",
            dueTodayCount > 0 ? "bg-amber-500/15 text-amber-600" : "bg-emerald-500/15 text-emerald-600"
          )}>
            {dueTodayCount > 0 ? <Clock className="size-5" /> : <Sparkles className="size-5" />}
          </span>
          <div>
            <div className="font-semibold">
              {dueTodayCount > 0 ? `${dueTodayCount} homework due today` : "All caught up 🎉"}
            </div>
            <p className="text-xs text-muted-foreground">
              {overdueCount > 0
                ? `${overdueCount} overdue — please submit ASAP.`
                : "Iss waqt koi homework pending nahi hai."}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <div className="inline-flex items-center rounded-full border bg-secondary/40 p-0.5 text-xs font-medium">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className="relative rounded-full px-3 py-1 transition-colors"
          >
            {filter === f && (
              <motion.span
                layoutId="hw-filter-pill"
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                className="absolute inset-0 -z-10 rounded-full bg-background shadow-soft-sm"
              />
            )}
            <span className={filter === f ? "" : "text-muted-foreground"}>{f}</span>
          </button>
        ))}
      </div>

      {/* Grouped cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-card p-12 text-center text-sm text-muted-foreground">
          Koi homework {filter === "Pending" ? "pending" : filter.toLowerCase()} nahi hai.
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map(([date, items]) => (
            <section key={date}>
              <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {formatDate(date)}
              </div>
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <AnimatePresence>
                  {items.map((h) => (
                    <HomeworkRow
                      key={h.id}
                      hw={h}
                      onMarkDone={() => markMutation.mutate(h.id)}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function HomeworkRow({ hw, onMarkDone }: { hw: Item; onMarkDone: () => void }) {
  const tint = SUBJECT_TINTS[hw.subjectCode] ?? SUBJECT_TINTS.MATH!;
  const icon = SUBJECT_ICON[hw.subjectCode] ?? "📚";
  const due = new Date(hw.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((due.getTime() - today.getTime()) / 86400000);
  const dueText =
    hw.status === "SUBMITTED"
      ? "Submitted"
      : days < 0
      ? `Overdue by ${Math.abs(days)}d`
      : days === 0
      ? "Due today"
      : `Due in ${days}d`;
  const dueTone =
    hw.status === "SUBMITTED" ? "success" : days < 0 ? "destructive" : days === 0 ? "warning" : "outline";

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      className="relative overflow-hidden rounded-2xl border bg-card p-4 shadow-soft-sm"
    >
      <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 -z-0 h-20 bg-gradient-to-b", tint)} />
      <div className="relative flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background/80 text-xl backdrop-blur">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Badge variant="soft" className="rounded-md text-[10px]">{hw.subjectCode}</Badge>
            <Badge variant={dueTone} className="rounded-full text-[10px]">
              <CalendarClock className="-mt-0.5 mr-0.5 inline size-3" />
              {dueText}
            </Badge>
          </div>
          <h3 className="mt-1.5 text-sm font-semibold leading-snug">{hw.title}</h3>
          {hw.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{hw.description}</p>
          )}
          <div className="mt-2 text-[11px] text-muted-foreground">
            {hw.className} · {hw.teacherName}
          </div>
        </div>
      </div>
      <div className="relative mt-3 flex items-center justify-end gap-2 border-t pt-3">
        {hw.status === "SUBMITTED" ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 16 }}
              className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white"
            >
              <CheckCircle2 className="size-3" />
            </motion.span>
            Done {hw.markedDoneAt ? formatDate(hw.markedDoneAt, { short: true }) : ""}
          </span>
        ) : (
          <Button onClick={onMarkDone} size="sm" className="bg-emerald-500 text-white hover:bg-emerald-600">
            <CheckCircle2 className="size-3.5" /> Mark as done
          </Button>
        )}
      </div>
    </motion.li>
  );
}
