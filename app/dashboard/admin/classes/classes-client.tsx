"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, School } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { ClassCard } from "./class-card";
import { AddClassDrawer } from "./add-class-drawer";
import type { ClassDTO, SubjectDTO, TeacherDTO } from "@/lib/domain";
import { createClass } from "@/app/actions/classes";
import { toast } from "@/components/ui/toast";

interface Props {
  initialClasses: ClassDTO[];
  subjects: SubjectDTO[];
  teachers: TeacherDTO[];
}

const QK = ["classes"] as const;

export function ClassesPageClient({ initialClasses, subjects, teachers }: Props) {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const { data: classes = initialClasses } = useQuery<ClassDTO[]>({
    queryKey: QK,
    queryFn: async () => initialClasses, // hydrated from server props
    initialData: initialClasses,
    staleTime: 60_000,
  });

  const addMutation = useMutation({
    mutationFn: createClass,
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: QK });
      const prev = qc.getQueryData<ClassDTO[]>(QK) ?? [];
      const teach = teachers.find((t) => t.id === input.classTeacherId);
      const optimistic: ClassDTO = {
        id: `temp_${Date.now()}`,
        name: `Class ${input.grade} - ${input.section}`,
        grade: input.grade,
        section: input.section,
        classTeacherId: teach?.id ?? null,
        classTeacherName: teach?.fullName ?? null,
        classTeacherAvatar: teach?.avatarUrl ?? null,
        studentCount: 0,
        subjects: subjects.filter((s) => input.subjectIds.includes(s.id)),
        createdAt: new Date().toISOString(),
      };
      qc.setQueryData<ClassDTO[]>(QK, [optimistic, ...prev]);
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(QK, ctx.prev);
      toast.error("Class create nahi hui", { description: "Network check karke try karein." });
    },
    onSuccess: (created) => {
      qc.setQueryData<ClassDTO[]>(QK, (prev = []) => [
        created,
        ...prev.filter((c) => !c.id.startsWith("temp_")),
      ]);
      toast.success(`${created.name} create ho gayi 🎉`);
      setDrawerOpen(false);
    },
  });

  const isEmpty = classes.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes"
        subtitle="Saari classes, sections, aur subject mapping ek jagah."
        right={
          <>
            <Badge variant="soft" className="rounded-full text-xs">
              {classes.length} {classes.length === 1 ? "class" : "classes"}
            </Badge>
            <Button onClick={() => setDrawerOpen(true)} variant="glow" size="sm" className="rounded-lg">
              <Plus className="size-4" /> Add class
            </Button>
          </>
        }
      />

      {isEmpty ? (
        <EmptyState
          icon={School}
          illustration="classes"
          title="Pehli class add karein"
          description="Classes ke bina hum students, attendance, ya homework set up nahi kar sakte. Ek bana lo, baaki ka guide hum karenge."
          action={
            <Button onClick={() => setDrawerOpen(true)} variant="glow" size="lg">
              <Plus className="size-4" /> Add first class
            </Button>
          }
        />
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {classes.map((c) => (
              <ClassCard key={c.id} cls={c} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AddClassDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        subjects={subjects}
        teachers={teachers}
        existingClasses={classes}
        onSubmit={(values) => addMutation.mutate(values)}
        submitting={addMutation.isPending}
      />
    </div>
  );
}
