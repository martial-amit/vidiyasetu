"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GraduationCap, MessageCircle, Phone, Plus, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { ClassDTO, SubjectDTO, TeacherDTO, TeacherInput } from "@/lib/domain";
import { createTeacher } from "@/app/actions/teachers";
import { AddTeacherDrawer } from "./add-teacher-drawer";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface Props {
  initialTeachers: TeacherDTO[];
  classes: ClassDTO[];
  subjects: SubjectDTO[];
}

const QK = ["teachers"] as const;

export function TeachersPageClient({ initialTeachers, classes, subjects }: Props) {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [rawQuery, setRawQuery] = React.useState("");
  const query = useDebouncedValue(rawQuery, 180);
  const [subjectFilter, setSubjectFilter] = React.useState<string>("all");

  const { data: teachers = initialTeachers } = useQuery<TeacherDTO[]>({
    queryKey: QK,
    queryFn: async () => initialTeachers,
    initialData: initialTeachers,
    staleTime: 30_000,
  });

  const filtered = teachers.filter((t) => {
    if (subjectFilter !== "all" && !t.subjects.some((s) => s.id === subjectFilter)) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      t.fullName.toLowerCase().includes(q) ||
      (t.email ?? "").toLowerCase().includes(q) ||
      (t.phone ?? "").includes(q) ||
      t.subjects.some((s) => s.name.toLowerCase().includes(q))
    );
  });

  const addMutation = useMutation({
    mutationFn: createTeacher,
    onMutate: async (input: TeacherInput) => {
      await qc.cancelQueries({ queryKey: QK });
      const prev = qc.getQueryData<TeacherDTO[]>(QK) ?? [];
      const optimistic: TeacherDTO = {
        id: `temp_${Date.now()}`,
        userId: "tmp",
        firstName: input.firstName,
        lastName: input.lastName ?? null,
        fullName: [input.firstName, input.lastName].filter(Boolean).join(" "),
        email: input.email ?? null,
        phone: input.phone,
        avatarUrl: input.avatarUrl ?? null,
        employeeId: input.employeeId ?? null,
        designation: input.designation ?? null,
        qualification: input.qualification ?? null,
        joinedAt: input.joinedAt ?? new Date().toISOString(),
        subjects: subjects.filter((s) => input.subjectIds.includes(s.id)),
        classes: classes
          .filter((c) => input.classIds.includes(c.id))
          .map((c) => ({ id: c.id, name: c.name, isClassTeacher: false })),
        homeworkCount: 0,
        attendanceMarkedCount: 0,
      };
      qc.setQueryData<TeacherDTO[]>(QK, [optimistic, ...prev]);
      return { prev, optimisticId: optimistic.id };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(QK, ctx.prev);
      toast.error("Add fail ho gaya");
    },
    onSuccess: (created, _v, ctx) => {
      qc.setQueryData<TeacherDTO[]>(QK, (prev = []) =>
        [created, ...prev.filter((t) => t.id !== ctx?.optimisticId)]
      );
      toast.success(`${created.firstName} added 🎉`);
      setDrawerOpen(false);
    },
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Teachers"
        subtitle="Faculty roster — subjects, classes, contact, performance."
        right={
          <>
            <Badge variant="soft" className="rounded-full text-xs">
              {teachers.length} {teachers.length === 1 ? "teacher" : "teachers"}
            </Badge>
            <Button onClick={() => setDrawerOpen(true)} variant="glow" size="sm">
              <Plus className="size-4" /> Add teacher
            </Button>
          </>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Naam, email, subject search karein..."
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSubjectFilter("all")}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              subjectFilter === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/40"
            )}
          >
            All subjects
          </button>
          {subjects.slice(0, 8).map((s) => (
            <button
              key={s.id}
              onClick={() => setSubjectFilter(s.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                subjectFilter === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/40"
              )}
            >
              {s.code}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={query.trim() ? Search : GraduationCap}
          illustration={query.trim() ? "search" : "teachers"}
          title={query.trim() ? "Kuch nahi mila" : "Pehla teacher add karein"}
          description={
            query.trim()
              ? "Search query badal kar try karein."
              : "Faculty add karne ke baad subjects aur classes assign kar sakte hain."
          }
          action={
            !query.trim() ? (
              <Button variant="glow" onClick={() => setDrawerOpen(true)}>
                <Plus className="size-4" /> Add teacher
              </Button>
            ) : undefined
          }
        />
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((t) => (
              <TeacherCard key={t.id} teacher={t} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AddTeacherDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        subjects={subjects}
        classes={classes}
        onSubmit={(values) => addMutation.mutate(values)}
        submitting={addMutation.isPending}
      />
    </div>
  );
}

function TeacherCard({ teacher }: { teacher: TeacherDTO }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -3 }}
    >
      <Link
        href={`/dashboard/admin/teachers/${teacher.id}`}
        className="group relative block overflow-hidden rounded-2xl border bg-card p-5 shadow-soft-sm transition-shadow hover:shadow-soft"
      >
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-24 bg-gradient-to-b from-primary/[0.06] to-transparent" />
        <div className="relative flex items-start gap-3">
          <Avatar className="size-14 border-2 border-background shadow-soft-sm">
            {teacher.avatarUrl && <AvatarImage src={teacher.avatarUrl} alt="" />}
            <AvatarFallback className="text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}>
              {(teacher.firstName[0] ?? "") + (teacher.lastName?.[0] ?? "")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold leading-tight">{teacher.fullName}</div>
            <div className="truncate text-[11px] text-muted-foreground">
              {teacher.designation ?? "Teacher"}
              {teacher.employeeId && <> · {teacher.employeeId}</>}
            </div>
          </div>
        </div>

        <div className="relative mt-3 flex flex-wrap gap-1">
          {teacher.subjects.slice(0, 3).map((s) => (
            <span key={s.id} className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium">
              {s.code}
            </span>
          ))}
          {teacher.subjects.length > 3 && (
            <span className="rounded-md border bg-background px-2 py-0.5 text-[10px] text-muted-foreground">
              +{teacher.subjects.length - 3}
            </span>
          )}
        </div>

        <div className="relative mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" />
            <span className="tabular-nums text-foreground">{teacher.classes.length}</span> classes
          </span>
          {teacher.classes.some((c) => c.isClassTeacher) && (
            <Badge variant="soft" className="rounded-md text-[10px]">
              Class teacher
            </Badge>
          )}
        </div>

        {teacher.phone && (
          <div className="relative mt-4 flex items-center gap-2">
            <a
              href={`https://wa.me/91${teacher.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-1.5 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-500/20"
            >
              <MessageCircle className="size-3" /> WhatsApp
            </a>
            <a
              href={`tel:+91${teacher.phone}`}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-[11px] font-medium text-foreground/80 transition-colors hover:bg-secondary"
            >
              <Phone className="size-3" /> Call
            </a>
          </div>
        )}
      </Link>
    </motion.div>
  );
}
