"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { z } from "zod";
import { Award, CalendarDays, CheckCircle2, ChevronRight, Loader2, Plus, Sparkles, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/admin/multi-select";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import {
  createExamAction,
  publishExamAction,
} from "@/app/actions/exams";
import type { ExamDTO } from "@/lib/exams-store";

const QK = ["exams"] as const;

const schema = z.object({
  name: z.string().min(2, "Naam zaroori hai"),
  type: z.enum(["UNIT", "MID_TERM", "FINAL"]),
  classId: z.string().min(1, "Class select karein"),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  subjectIds: z.array(z.string()).min(1, "Kam se kam 1 subject"),
  maxMarks: z.number().int().min(10).max(200),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  initialExams: ExamDTO[];
  classes: { id: string; name: string }[];
  subjects: { id: string; code: string; name: string }[];
}

const STATUS_TONE: Record<ExamDTO["status"], string> = {
  DRAFT: "bg-secondary text-foreground/80",
  GRADING: "bg-amber-500/12 text-amber-700",
  PUBLISHED: "bg-emerald-500/12 text-emerald-700",
};

export function ExamsClient({ initialExams, classes, subjects }: Props) {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [pendingPublish, setPendingPublish] = React.useState<ExamDTO | null>(null);

  const { data: exams = initialExams } = useQuery<ExamDTO[]>({
    queryKey: QK,
    queryFn: async () => initialExams,
    initialData: initialExams,
  });

  const createMutation = useMutation({
    mutationFn: createExamAction,
    onSuccess: (created) => {
      qc.setQueryData<ExamDTO[]>(QK, (prev = []) => [created, ...prev]);
      toast.success(`Exam created: ${created.name}`, {
        description: "Parents ko WhatsApp pe schedule bhej diya.",
      });
      setDrawerOpen(false);
    },
    onError: () => toast.error("Create fail"),
  });

  const publishMutation = useMutation({
    mutationFn: publishExamAction,
    onSuccess: (e) => {
      if (!e) return;
      qc.setQueryData<ExamDTO[]>(QK, (prev = []) =>
        prev.map((x) => (x.id === e.id ? e : x))
      );
      toast.success(`${e.name} results published 🎉`, {
        description: "Parents ko WhatsApp pe inform kar diya.",
      });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exams"
        subtitle="Schedule, grade, publish — har step ek tap me."
        right={
          <Button onClick={() => setDrawerOpen(true)} variant="glow" size="sm">
            <Plus className="size-4" /> New exam
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Section title="Pending grading" caption="Marks abhi enter karne hain">
          {exams.filter((e) => e.status === "GRADING" || e.status === "DRAFT").length === 0 ? (
            <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
              Sab grading complete hai 🎉
            </div>
          ) : (
            <ul className="space-y-2">
              {exams
                .filter((e) => e.status === "GRADING" || e.status === "DRAFT")
                .map((e) => (
                  <ExamRow key={e.id} exam={e} onPublish={() => setPendingPublish(e)} />
                ))}
            </ul>
          )}
        </Section>

        <Section title="Published" caption="Results parents tak pohunch gaye">
          <ul className="space-y-2">
            {exams.filter((e) => e.status === "PUBLISHED").slice(0, 5).map((e) => (
              <ExamRow key={e.id} exam={e} />
            ))}
          </ul>
        </Section>
      </div>

      <CreateExamDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        classes={classes}
        subjects={subjects}
        onSubmit={(values) =>
          createMutation.mutate({
            name: values.name,
            type: values.type,
            classId: values.classId,
            startDate: new Date(values.startDate).toISOString(),
            endDate: new Date(values.endDate).toISOString(),
            subjects: values.subjectIds.map((id) => ({
              subjectId: id,
              maxMarks: values.maxMarks,
              passMarks: Math.round(values.maxMarks * 0.33),
            })),
          })
        }
        submitting={createMutation.isPending}
      />

      <ConfirmDialog
        open={!!pendingPublish}
        onOpenChange={(o) => !o && setPendingPublish(null)}
        title={pendingPublish ? `Publish "${pendingPublish.name}"?` : "Publish?"}
        description="Results lock ho jayenge. Parents ko WhatsApp pe percentage + grade bhej diya jayega."
        confirmLabel="Yes, publish"
        destructive={false}
        pending={publishMutation.isPending}
        onConfirm={() => {
          if (!pendingPublish) return;
          publishMutation.mutate(pendingPublish.id);
          setPendingPublish(null);
        }}
      />
    </div>
  );
}

function Section({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-2.5">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="text-xs text-muted-foreground">{caption}</p>
      </div>
      {children}
    </section>
  );
}

function ExamRow({ exam, onPublish }: { exam: ExamDTO; onPublish?: () => void }) {
  const isGrading = exam.status === "GRADING" || exam.status === "DRAFT";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 rounded-xl border bg-card p-3.5 shadow-soft-sm"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <Award className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{exam.name}</span>
          <Badge className={cn("rounded-full text-[10px] uppercase", STATUS_TONE[exam.status])}>
            {exam.status.replace("_", " ")}
          </Badge>
        </div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground">
          <CalendarDays className="-mt-0.5 mr-1 inline size-3" />
          {formatDate(exam.startDate, { short: true })} → {formatDate(exam.endDate, { short: true })}
          {" · "}
          {exam.className} · {exam.subjects.length} subjects
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {isGrading && (
          <>
            <Button asChild size="sm" variant="outline">
              <Link href={`/dashboard/teacher/marks?exam=${exam.id}`}>
                Enter marks <ChevronRight className="size-3.5" />
              </Link>
            </Button>
            {onPublish && (
              <Button size="sm" onClick={onPublish} variant="glow">
                <CheckCircle2 className="size-3.5" /> Publish
              </Button>
            )}
          </>
        )}
        {!isGrading && (
          <Button asChild size="sm" variant="ghost">
            <Link href={`/dashboard/teacher/marks?exam=${exam.id}`}>
              View <ChevronRight className="size-3.5" />
            </Link>
          </Button>
        )}
      </div>
    </motion.li>
  );
}

const DEFAULTS: FormValues = {
  name: "",
  type: "UNIT",
  classId: "",
  startDate: "",
  endDate: "",
  subjectIds: [],
  maxMarks: 100,
};

function CreateExamDrawer({
  open,
  onOpenChange,
  classes,
  subjects,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: Props["classes"];
  subjects: Props["subjects"];
  onSubmit: (values: FormValues) => void;
  submitting: boolean;
}) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: DEFAULTS, mode: "onBlur" });

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="ml-auto flex h-[100dvh] !max-w-2xl flex-col !rounded-l-2xl !rounded-r-none border-l">
        <DrawerHeader className="flex items-start justify-between border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">Schedule new exam</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">Class + dates + subjects.</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={() => onOpenChange(false)}>
            <X className="size-4" />
          </Button>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exam name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Half-Yearly Exam" autoFocus {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="UNIT">Unit Test</SelectItem>
                            <SelectItem value="MID_TERM">Mid-term</SelectItem>
                            <SelectItem value="FINAL">Final</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="classId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            {classes.map((c) => (
                              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start date</FormLabel>
                      <FormControl><Input type="date" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End date</FormLabel>
                      <FormControl><Input type="date" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="subjectIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subjects</FormLabel>
                    <FormControl>
                      <MultiSelect
                        options={subjects.map((s) => ({ value: s.id, label: s.name, hint: s.code }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select subjects"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="maxMarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max marks per subject</FormLabel>
                    <FormDescription>Pass marks auto-set to 33% of this.</FormDescription>
                    <FormControl>
                      <Input
                        type="number"
                        min={10}
                        max={200}
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="border-t bg-background/95 px-5 py-3 backdrop-blur">
              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
                <Button type="submit" variant="glow" disabled={submitting} className="min-w-32">
                  {submitting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                  Schedule
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  );
}
