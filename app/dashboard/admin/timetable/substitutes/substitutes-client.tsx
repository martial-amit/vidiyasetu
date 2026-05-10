"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Loader2,
  RotateCcw,
  Sparkles,
  UserCog,
  UserMinus,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import {
  applySubstitution,
  clearSubstitution,
  loadSubstitutionPlan,
} from "@/app/actions/timetable";
import type { DayOfWeek, SubstitutionPlanRow } from "@/lib/timetable-store";

interface TeacherLite {
  id: string;
  fullName: string;
  subjectCodes: string[];
}

interface DayLite {
  code: DayOfWeek;
  label: string;
}

interface Props {
  teachers: TeacherLite[];
  days: DayLite[];
  initialTeacherId: string;
  initialDay: DayOfWeek;
  initialPlan: SubstitutionPlanRow[];
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function SubstitutesClient({
  teachers,
  days,
  initialTeacherId,
  initialDay,
  initialPlan,
}: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();

  const [teacherId, setTeacherId] = React.useState(initialTeacherId);
  const [day, setDay] = React.useState<DayOfWeek>(initialDay);

  React.useEffect(() => {
    const next = new URLSearchParams(params.toString());
    next.set("teacher", teacherId);
    next.set("day", day);
    router.replace(`?${next.toString()}`, { scroll: false });
    // We intentionally exclude `params`/`router` from deps so we don't loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherId, day]);

  const queryKey = React.useMemo(() => ["substitution-plan", teacherId, day] as const, [teacherId, day]);
  const { data: plan = [], isFetching } = useQuery<SubstitutionPlanRow[]>({
    queryKey,
    queryFn: () => loadSubstitutionPlan({ teacherId, dayOfWeek: day }),
    initialData:
      teacherId === initialTeacherId && day === initialDay ? initialPlan : undefined,
    staleTime: 5_000,
  });

  const applyMutation = useMutation({
    mutationFn: applySubstitution,
    onSuccess: (r, vars) => {
      if (!r.ok) {
        toast.error(r.reason ?? "Substitution apply nahi ho saka");
        return;
      }
      const sub = teachers.find((t) => t.id === vars.substituteTeacherId);
      toast.success(`${sub?.fullName ?? "Substitute"} assigned`, {
        description: "Class teacher aur parent ko notify kar diya.",
      });
      qc.invalidateQueries({ queryKey });
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearSubstitution,
    onSuccess: () => {
      toast("Substitution remove kar di");
      qc.invalidateQueries({ queryKey });
    },
  });

  const absentTeacher = teachers.find((t) => t.id === teacherId);
  const totalPeriods = plan.length;
  const covered = plan.filter((r) => r.appliedSubstitute).length;
  const uncovered = totalPeriods - covered;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Substitute teachers"
        subtitle="Kaun teacher absent hai? Hum free aur same-subject teachers suggest kar denge — 1 click me cover."
        right={
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/admin/timetable">
              <ArrowLeft className="size-3.5" /> Back to timetable
            </Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <PickerCard label="Absent teacher" icon={<UserMinus className="size-4 text-rose-600" />}>
          <Select value={teacherId} onValueChange={setTeacherId}>
            <SelectTrigger className="h-10">
              <SelectValue placeholder="Teacher chunein" />
            </SelectTrigger>
            <SelectContent>
              {teachers.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.fullName}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {t.subjectCodes.slice(0, 3).join(", ")}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </PickerCard>

        <PickerCard label="Day" icon={<CalendarDays className="size-4 text-blue-600" />}>
          <div className="grid grid-cols-6 gap-1.5">
            {days.map((d) => (
              <button
                key={d.code}
                onClick={() => setDay(d.code)}
                className={cn(
                  "rounded-md px-2 py-2 text-xs font-medium transition-colors",
                  day === d.code
                    ? "bg-primary text-primary-foreground shadow-soft-sm"
                    : "bg-secondary text-muted-foreground hover:bg-secondary/70"
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
        </PickerCard>

        <PickerCard label="Status" icon={<ClipboardList className="size-4 text-emerald-600" />}>
          <div className="flex items-center gap-3 text-sm">
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700">
              {covered} covered
            </span>
            <span className="rounded-full bg-rose-500/10 px-2 py-0.5 font-medium text-rose-700">
              {uncovered} pending
            </span>
            {totalPeriods === 0 && (
              <span className="text-xs text-muted-foreground">No periods</span>
            )}
          </div>
        </PickerCard>
      </div>

      <div className="rounded-2xl border bg-card shadow-soft-sm">
        <div className="flex items-center justify-between border-b px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold">
              {absentTeacher?.fullName ?? "—"} — {days.find((d) => d.code === day)?.label}
            </h2>
            <p className="text-xs text-muted-foreground">
              {totalPeriods === 0
                ? "Iss din koi period assigned nahi hai."
                : `${totalPeriods} periods affect ho rahe hain.`}
            </p>
          </div>
          {isFetching && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
        </div>

        {totalPeriods === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="Aaj kuch cover karne ka nahi hai"
            description="Iss teacher ka iss din koi period nahi hai — koi action nahi chahiye."
          />
        ) : (
          <ul className="divide-y">
            <AnimatePresence initial={false}>
              {plan.map((row) => (
                <motion.li
                  key={`${row.classId}-${row.periodIndex}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                      <span className="text-xs font-semibold">P{row.periodIndex}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">{row.className}</span>
                        <Badge variant="outline" className="rounded-full text-[10px]">
                          {row.subjectCode}
                        </Badge>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {row.startTime}–{row.endTime}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-muted-foreground">
                        {row.subjectName}
                      </div>
                      {row.appliedSubstitute && (
                        <div className="mt-2 inline-flex items-center gap-2 rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="size-3.5" />
                          Cover: {row.appliedSubstitute.name}
                          <button
                            onClick={() =>
                              clearMutation.mutate({
                                classId: row.classId,
                                dayOfWeek: row.dayOfWeek,
                                periodIndex: row.periodIndex,
                              })
                            }
                            className="ml-1 inline-flex items-center gap-0.5 rounded text-emerald-700/80 hover:text-emerald-900"
                            aria-label="Remove substitution"
                          >
                            <RotateCcw className="size-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:max-w-md sm:justify-end">
                    {row.candidates.length === 0 ? (
                      <span className="rounded-md bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-700">
                        Koi free teacher nahi
                      </span>
                    ) : (
                      row.candidates.slice(0, 4).map((c) => {
                        const isApplied = row.appliedSubstitute?.id === c.id;
                        return (
                          <button
                            key={c.id}
                            disabled={applyMutation.isPending || isApplied}
                            onClick={() =>
                              applyMutation.mutate({
                                classId: row.classId,
                                dayOfWeek: row.dayOfWeek,
                                periodIndex: row.periodIndex,
                                substituteTeacherId: c.id,
                              })
                            }
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                              isApplied
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                                : c.sameSubject
                                ? "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"
                                : "border-border bg-card hover:bg-secondary"
                            )}
                          >
                            <Avatar className="size-5 border bg-background">
                              <AvatarFallback className="bg-primary/10 text-[9px] font-semibold text-primary">
                                {initials(c.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="max-w-[120px] truncate">{c.name}</span>
                            {c.sameSubject && (
                              <span className="ml-0.5 rounded bg-primary/10 px-1 text-[9px] font-semibold text-primary">
                                {row.subjectCode}
                              </span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="rounded-2xl border bg-gradient-to-br from-primary/5 to-card p-4 text-xs text-muted-foreground">
        <div className="mb-1 flex items-center gap-2 text-sm font-medium text-foreground">
          <UserCog className="size-4 text-primary" /> Kaise kaam karta hai
        </div>
        <ul className="ml-5 list-disc space-y-1">
          <li>Same subject padhane wale teachers pehle suggest hote hain (highlighted in blue).</li>
          <li>Hum sirf woh teachers dikhate hain jo us period me free hain — double-booking impossible.</li>
          <li>Ek click me apply, ek click me remove. Substitute teacher ko WhatsApp pe info chala jaata hai.</li>
        </ul>
      </div>
    </div>
  );
}

function PickerCard({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-3 shadow-soft-sm">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      {children}
    </div>
  );
}
