"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  Coffee,
  Copy,
  Download,
  Eraser,
  Loader2,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { ContextualHelp } from "@/components/admin/contextual-help";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import {
  clearTimetableSlot,
  copyClassTimetable,
  setTimetableSlot,
} from "@/app/actions/timetable";
import {
  DAYS,
  PERIODS,
  type DayOfWeek,
  type TimetableSlot,
} from "@/lib/timetable-store";

interface ClassLite {
  id: string;
  name: string;
  grade: number;
}
interface SubjectLite {
  id: string;
  code: string;
  name: string;
}
interface TeacherLite {
  id: string;
  fullName: string;
  subjectCodes: string[];
}
interface Workload {
  teacherId: string;
  teacherName: string;
  totalPeriods: number;
  byDay: Record<DayOfWeek, number>;
}

interface Props {
  classes: ClassLite[];
  subjects: SubjectLite[];
  teachers: TeacherLite[];
  initialClassId: string;
  initialSlots: TimetableSlot[];
  workloads: Workload[];
}

const SUBJECT_TONES: Record<string, string> = {
  ENG: "from-amber-500/15 to-amber-500/0 border-amber-500/30",
  HIN: "from-rose-500/15 to-rose-500/0 border-rose-500/30",
  MAR: "from-rose-500/15 to-rose-500/0 border-rose-500/30",
  MATH: "from-primary/15 to-primary/0 border-primary/30",
  SCI: "from-emerald-500/15 to-emerald-500/0 border-emerald-500/30",
  SST: "from-violet-500/15 to-violet-500/0 border-violet-500/30",
  PHY: "from-cyan-500/15 to-cyan-500/0 border-cyan-500/30",
  CHEM: "from-fuchsia-500/15 to-fuchsia-500/0 border-fuchsia-500/30",
  BIO: "from-emerald-500/15 to-emerald-500/0 border-emerald-500/30",
  CS: "from-violet-500/15 to-violet-500/0 border-violet-500/30",
  PE: "from-orange-500/15 to-orange-500/0 border-orange-500/30",
};

const QK = ["timetable"] as const;

export function TimetableBuilderClient({
  classes,
  subjects,
  teachers,
  initialClassId,
  initialSlots,
  workloads,
}: Props) {
  const qc = useQueryClient();
  const [classId, setClassId] = React.useState(initialClassId);
  const [copyOpen, setCopyOpen] = React.useState(false);

  const { data: slots = initialSlots } = useQuery<TimetableSlot[]>({
    queryKey: [...QK, classId],
    queryFn: async () => initialSlots,
    initialData: classId === initialClassId ? initialSlots : [],
  });

  function slotAt(day: DayOfWeek, periodIndex: number): TimetableSlot | undefined {
    return slots.find((s) => s.dayOfWeek === day && s.periodIndex === periodIndex);
  }

  const setSlotMutation = useMutation({
    mutationFn: setTimetableSlot,
    onSuccess: (res, vars) => {
      if (!res.ok) {
        toast.error("Conflict", { description: res.conflict?.message });
        return;
      }
      qc.setQueryData<TimetableSlot[]>([...QK, vars.classId], (prev = []) => {
        const without = prev.filter((s) => !(s.dayOfWeek === vars.dayOfWeek && s.periodIndex === vars.periodIndex));
        return [...without, res.slot!];
      });
      toast.success("Slot updated");
    },
    onError: () => toast.error("Save failed"),
  });

  const clearSlotMutation = useMutation({
    mutationFn: ({ day, period }: { day: DayOfWeek; period: number }) =>
      clearTimetableSlot(classId, day, period),
    onMutate: async ({ day, period }) => {
      await qc.cancelQueries({ queryKey: [...QK, classId] });
      const prev = qc.getQueryData<TimetableSlot[]>([...QK, classId]) ?? [];
      qc.setQueryData<TimetableSlot[]>([...QK, classId],
        prev.filter((s) => !(s.dayOfWeek === day && s.periodIndex === period))
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData([...QK, classId], ctx.prev);
      toast.error("Clear failed");
    },
  });

  const copyMutation = useMutation({
    mutationFn: copyClassTimetable,
    onSuccess: ({ copied }) => {
      toast.success(`Copied ${copied} slots`);
      setCopyOpen(false);
      qc.invalidateQueries({ queryKey: QK });
    },
  });

  const currentClass = classes.find((c) => c.id === classId);
  const teacherSlotMap = React.useMemo(() => {
    const map = new Map<string, TimetableSlot[]>();
    for (const s of slots) {
      if (!map.has(s.teacherId)) map.set(s.teacherId, []);
      map.get(s.teacherId)!.push(s);
    }
    return map;
  }, [slots]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Timetable"
        subtitle={`Class-wise period schedule. ${currentClass?.name ?? ""}`}
        right={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/admin/timetable/substitutes">
                <UserCog className="size-3.5" /> Substitutes
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCopyOpen(true)}>
              <Copy className="size-3.5" /> Copy from class
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Download className="size-3.5" /> Print / PDF
            </Button>
          </>
        }
      />

      {/* Class selector chips */}
      <div className="flex flex-wrap gap-1.5">
        {classes.map((c) => {
          const active = c.id === classId;
          return (
            <button
              key={c.id}
              onClick={() => setClassId(c.id)}
              aria-pressed={active}
              className={cn(
                "relative inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/40"
              )}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        {/* Grid */}
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-soft-sm print:border-0 print:shadow-none">
          <div className="min-w-[700px]">
            <div className="sticky top-0 z-10 grid grid-cols-[110px_repeat(6,minmax(0,1fr))] border-b bg-secondary/50 backdrop-blur">
              <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Period
              </div>
              {DAYS.map((d) => (
                <div
                  key={d.code}
                  className="border-l px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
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
                {DAYS.map((d) => (
                  <Cell
                    key={d.code}
                    classId={classId}
                    day={d.code}
                    period={p.index}
                    isBreak={p.isBreak}
                    slot={slotAt(d.code, p.index)}
                    subjects={subjects}
                    teachers={teachers}
                    onSet={(input) => setSlotMutation.mutate(input)}
                    onClear={() => clearSlotMutation.mutate({ day: d.code, period: p.index })}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar — workload + suggestions */}
        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-4 shadow-soft-sm print:hidden">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                <Users className="-mt-0.5 mr-1 inline size-3.5" /> Teacher workload
              </h3>
              <ContextualHelp body="Hours per week per teacher. Schools usually cap at ~25 periods/week." />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Across all classes · this week.
            </p>
            <ul className="mt-3 space-y-1.5">
              {workloads.slice(0, 8).map((w) => {
                const pct = Math.min(100, (w.totalPeriods / 30) * 100);
                const tone =
                  w.totalPeriods > 25
                    ? "from-rose-400 to-rose-600"
                    : w.totalPeriods > 18
                    ? "from-amber-400 to-amber-600"
                    : "from-emerald-400 to-emerald-600";
                return (
                  <li key={w.teacherId} className="rounded-md border bg-background p-2">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="truncate font-medium">{w.teacherName}</span>
                      <span className="font-semibold tabular-nums">{w.totalPeriods}/wk</span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-secondary">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6 }}
                        className={cn("h-full rounded-full bg-gradient-to-r", tone)}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border bg-gradient-to-br from-primary/[0.05] to-card p-4 shadow-soft-sm print:hidden">
            <h3 className="text-sm font-semibold inline-flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary" /> Smart hints
            </h3>
            <ul className="mt-2 space-y-1.5 text-[11px] text-muted-foreground">
              <li>· Click any cell to assign subject + teacher</li>
              <li>· Conflicts show inline (toast + red ring)</li>
              <li>· Use &quot;Copy from class&quot; for parallel sections</li>
              <li>· Print preview produces a clean A4 weekly</li>
            </ul>
            {teacherSlotMap.size > 0 && (
              <div className="mt-3 rounded-md bg-background/70 p-2 text-[11px]">
                <div className="font-medium">{currentClass?.name}</div>
                <div className="text-muted-foreground tabular-nums">
                  {slots.length} of {DAYS.length * PERIODS.filter((p) => !p.isBreak).length} slots filled
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Copy from class dialog */}
      <Dialog open={copyOpen} onOpenChange={setCopyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Copy timetable</DialogTitle>
            <DialogDescription>
              Replace the current class&apos;s timetable with another class&apos;s slots. Teacher conflicts are skipped.
            </DialogDescription>
          </DialogHeader>
          <CopyForm classes={classes} toClassId={classId} onCopy={(fromId) => copyMutation.mutate({ fromClassId: fromId, toClassId: classId })} pending={copyMutation.isPending} />
          <DialogFooter />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ----- Cell --------------------------------------------------------------

function Cell({
  classId,
  day,
  period,
  isBreak,
  slot,
  subjects,
  teachers,
  onSet,
  onClear,
}: {
  classId: string;
  day: DayOfWeek;
  period: number;
  isBreak?: boolean;
  slot?: TimetableSlot;
  subjects: SubjectLite[];
  teachers: TeacherLite[];
  onSet: (input: { classId: string; dayOfWeek: DayOfWeek; periodIndex: number; subjectId: string; teacherId: string }) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = React.useState(false);

  if (isBreak) {
    return (
      <div className="grid place-items-center border-l p-2 text-[10px] text-muted-foreground">
        <Coffee className="size-3" />
      </div>
    );
  }

  const tint = slot ? SUBJECT_TONES[slot.subjectCode] ?? SUBJECT_TONES.MATH! : "";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "group relative h-[68px] border-l p-1.5 text-left transition-colors hover:bg-secondary/40",
            !slot && "border-dashed"
          )}
          aria-label={slot ? `${slot.subjectName} · ${slot.teacherName}` : "Empty slot, click to assign"}
        >
          <AnimatePresence mode="wait">
            {slot ? (
              <motion.div
                key={slot.subjectId + slot.teacherId}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "h-full rounded-md border bg-gradient-to-br p-1.5",
                  tint
                )}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider">
                  {slot.subjectCode}
                </div>
                <div className="mt-0.5 truncate text-[10px] text-foreground/80">
                  {slot.teacherName}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid h-full place-items-center text-[16px] text-muted-foreground/40 group-hover:text-muted-foreground"
              >
                +
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72" align="start" sideOffset={4}>
        <SlotEditor
          classId={classId}
          day={day}
          period={period}
          slot={slot}
          subjects={subjects}
          teachers={teachers}
          onSet={(input) => {
            onSet(input);
            setOpen(false);
          }}
          onClear={() => {
            onClear();
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function SlotEditor({
  classId,
  day,
  period,
  slot,
  subjects,
  teachers,
  onSet,
  onClear,
}: {
  classId: string;
  day: DayOfWeek;
  period: number;
  slot?: TimetableSlot;
  subjects: SubjectLite[];
  teachers: TeacherLite[];
  onSet: (input: { classId: string; dayOfWeek: DayOfWeek; periodIndex: number; subjectId: string; teacherId: string }) => void;
  onClear: () => void;
}) {
  const [subjectId, setSubjectId] = React.useState<string>(slot?.subjectId ?? "");
  const [teacherId, setTeacherId] = React.useState<string>(slot?.teacherId ?? "");

  const selectedSubject = subjects.find((s) => s.id === subjectId);
  const eligibleTeachers = selectedSubject
    ? teachers.filter((t) => t.subjectCodes.includes(selectedSubject.code))
    : teachers;

  return (
    <div className="space-y-3">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {DAYS.find((d) => d.code === day)?.label} · {PERIODS.find((p) => p.index === period)?.label}
      </div>

      <div>
        <label className="text-[11px] font-medium text-muted-foreground">Subject</label>
        <Select value={subjectId} onValueChange={setSubjectId}>
          <SelectTrigger className="mt-1 h-9">
            <SelectValue placeholder="Pick subject" />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name} <span className="text-muted-foreground">· {s.code}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-[11px] font-medium text-muted-foreground">
          Teacher {selectedSubject && <span className="text-[10px]">· {eligibleTeachers.length} eligible</span>}
        </label>
        <Select value={teacherId} onValueChange={setTeacherId}>
          <SelectTrigger className="mt-1 h-9">
            <SelectValue placeholder="Pick teacher" />
          </SelectTrigger>
          <SelectContent>
            {eligibleTeachers.map((t) => (
              <SelectItem key={t.id} value={t.id}>{t.fullName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        {slot ? (
          <Button variant="ghost" size="sm" onClick={onClear} className="text-rose-600">
            <Eraser className="size-3.5" /> Clear
          </Button>
        ) : (
          <span />
        )}
        <Button
          size="sm"
          variant="glow"
          disabled={!subjectId || !teacherId}
          onClick={() =>
            onSet({
              classId,
              dayOfWeek: day,
              periodIndex: period,
              subjectId,
              teacherId,
            })
          }
        >
          Save
        </Button>
      </div>
    </div>
  );
}

function CopyForm({
  classes,
  toClassId,
  onCopy,
  pending,
}: {
  classes: ClassLite[];
  toClassId: string;
  onCopy: (fromId: string) => void;
  pending: boolean;
}) {
  const [fromId, setFromId] = React.useState("");
  const target = classes.find((c) => c.id === toClassId);
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-secondary/40 p-3 text-xs">
        Copying <strong>into</strong>: <span className="font-mono">{target?.name}</span>
        <br />
        <span className="text-muted-foreground">Existing slots in this class will be replaced.</span>
      </div>
      <div>
        <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Copy from
        </label>
        <Select value={fromId} onValueChange={setFromId}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Pick a source class" />
          </SelectTrigger>
          <SelectContent>
            {classes.filter((c) => c.id !== toClassId).map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end">
        <Button variant="glow" disabled={!fromId || pending} onClick={() => onCopy(fromId)}>
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Copy className="size-3.5" />}
          Copy timetable
        </Button>
      </div>
    </div>
  );
}
