"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import {
  BookOpen,
  CalendarClock,
  Loader2,
  MessageCircle,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/app/dashboard/admin/students/switch";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { useFormDraft } from "@/hooks/use-form-draft";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/toast";
import { createHomeworkAction, loadTeacherHomework } from "@/app/actions/homework";
import type { HomeworkDTO } from "@/lib/homework-store";

interface Props {
  initialHomework: (HomeworkDTO & { total: number; submitted: number })[];
  classes: { id: string; name: string }[];
  subjects: { id: string; code: string; name: string }[];
}

const SUBJECT_TONES: Record<string, string> = {
  ENG: "from-amber-500/15 to-amber-500/0 text-amber-700",
  HIN: "from-rose-500/15 to-rose-500/0 text-rose-700",
  MATH: "from-primary/15 to-primary/0 text-primary",
  SCI: "from-emerald-500/15 to-emerald-500/0 text-emerald-700",
  SST: "from-violet-500/15 to-violet-500/0 text-violet-700",
  PHY: "from-cyan-500/15 to-cyan-500/0 text-cyan-700",
  CHEM: "from-fuchsia-500/15 to-fuchsia-500/0 text-fuchsia-700",
  BIO: "from-emerald-500/15 to-emerald-500/0 text-emerald-700",
  CS: "from-violet-500/15 to-violet-500/0 text-violet-700",
  PE: "from-orange-500/15 to-orange-500/0 text-orange-700",
};

const QK = ["teacher-homework"] as const;

const schema = z.object({
  classId: z.string().min(1, "Class select karein"),
  subjectId: z.string().min(1, "Subject select karein"),
  title: z.string().min(3, "Title chahiye").max(100, "Bahut lamba — 100 chars"),
  description: z.string().max(800, "800 chars max").optional().or(z.literal("")),
  dueDate: z.string().min(1, "Due date select karein"),
  sendWhatsApp: z.boolean(),
  attachmentUrls: z.array(z.string()).optional(),
});

type FormValues = z.infer<typeof schema>;

export function TeacherHomeworkClient({ initialHomework, classes, subjects }: Props) {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const { data: list = initialHomework } = useQuery({
    queryKey: QK,
    queryFn: () => loadTeacherHomework(),
    initialData: initialHomework,
    staleTime: 10_000,
  });

  const createMutation = useMutation({
    mutationFn: createHomeworkAction,
    onSuccess: (created) => {
      qc.setQueryData(QK, (prev: typeof initialHomework = []) => [
        { ...created, total: 0, submitted: 0 },
        ...prev,
      ]);
      toast.success(`Homework assigned · ${created.title}`, {
        description: "Parents ko WhatsApp pe bhej diya.",
      });
      setDrawerOpen(false);
    },
    onError: () => toast.error("Create fail"),
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Homework"
        subtitle="Class-wise homeworks. Photo, description, due date — sab WhatsApp pe parents tak."
        right={
          <Button onClick={() => setDrawerOpen(true)} variant="glow" size="sm" className="hidden sm:inline-flex">
            <Plus className="size-4" /> Add homework
          </Button>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          illustration="search"
          title="Pehla homework assign karein"
          description="Class select, title likho, due date set karo — WhatsApp ke saath ek tap me parents tak."
          action={
            <Button variant="glow" onClick={() => setDrawerOpen(true)}>
              <Plus className="size-4" /> Add homework
            </Button>
          }
        />
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((hw) => (
              <HomeworkCard key={hw.id} hw={hw} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Mobile FAB */}
      <button
        onClick={() => setDrawerOpen(true)}
        className="fixed bottom-20 right-4 z-30 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow sm:hidden"
        aria-label="Add homework"
      >
        <Plus className="size-6" />
      </button>

      <CreateHomeworkDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        classes={classes}
        subjects={subjects}
        onSubmit={(values) =>
          createMutation.mutate({
            classId: values.classId,
            subjectId: values.subjectId,
            title: values.title,
            description: values.description ?? "",
            dueDate: new Date(values.dueDate).toISOString(),
            teacherName: "Sunita Sharma",
            sendWhatsApp: values.sendWhatsApp,
            attachmentUrls: values.attachmentUrls ?? [],
          })
        }
        submitting={createMutation.isPending}
      />
    </div>
  );
}

function HomeworkCard({ hw }: { hw: HomeworkDTO & { total: number; submitted: number } }) {
  const tint = SUBJECT_TONES[hw.subjectCode] ?? SUBJECT_TONES.MATH!;
  const due = new Date(hw.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((due.getTime() - today.getTime()) / 86400000);
  const dueText = days < 0 ? `Overdue by ${Math.abs(days)}d` : days === 0 ? "Due today" : `Due in ${days}d`;
  const subPct = hw.total ? Math.round((hw.submitted / hw.total) * 100) : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-soft-sm transition-shadow hover:shadow-soft"
    >
      <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 -z-0 h-24 bg-gradient-to-b", tint)} />
      <div className="relative flex items-start justify-between">
        <Badge variant="soft" className="rounded-md text-[10px] uppercase">
          {hw.subjectCode}
        </Badge>
        <Badge variant={days < 0 ? "destructive" : days === 0 ? "warning" : "outline"} className="rounded-full text-[10px]">
          {dueText}
        </Badge>
      </div>
      <h3 className="relative mt-3 text-sm font-semibold leading-snug">{hw.title}</h3>
      {hw.description && (
        <p className="relative mt-1.5 line-clamp-2 text-xs text-muted-foreground">{hw.description}</p>
      )}
      <div className="relative mt-4 grid grid-cols-2 gap-3 border-t pt-3 text-[11px]">
        <div className="text-muted-foreground">
          <CalendarClock className="-mt-0.5 mr-1 inline size-3" />
          {formatDate(hw.dueDate, { short: true })}
        </div>
        <div className="text-right text-muted-foreground">
          <span className="font-medium tabular-nums text-foreground">
            {hw.submitted}/{hw.total}
          </span>{" "}
          submitted
        </div>
      </div>
      <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${subPct}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600"
        />
      </div>
      <div className="relative mt-3 truncate text-[11px] text-muted-foreground">
        {hw.className} · {hw.teacherName}
      </div>
    </motion.div>
  );
}

// ----- Create drawer -----------------------------------------------------

const DEFAULTS: FormValues = {
  classId: "",
  subjectId: "",
  title: "",
  description: "",
  dueDate: "",
  sendWhatsApp: true,
  attachmentUrls: [],
};

function dateOffset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function CreateHomeworkDrawer({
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
  const draft = useFormDraft<FormValues>("draft.homework", DEFAULTS);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (open && draft.hydrated) form.reset(draft.initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, draft.hydrated]);

  React.useEffect(() => {
    const sub = form.watch((v) => draft.save(v as FormValues));
    return () => sub.unsubscribe();
  }, [form, draft]);

  const titleLen = (form.watch("title") ?? "").length;
  const [attachments, setAttachments] = React.useState<{ name: string; preview: string }[]>([]);

  function onFiles(files: FileList | null) {
    if (!files) return;
    const arr = Array.from(files).slice(0, 4);
    Promise.all(
      arr.map(
        (f) =>
          new Promise<{ name: string; preview: string }>((res) => {
            const r = new FileReader();
            r.onload = () => res({ name: f.name, preview: r.result as string });
            r.readAsDataURL(f);
          })
      )
    ).then((rows) => {
      setAttachments((prev) => [...prev, ...rows].slice(0, 6));
      form.setValue(
        "attachmentUrls",
        [...(form.getValues("attachmentUrls") ?? []), ...rows.map((r) => r.preview)].slice(0, 6)
      );
    });
  }

  function submit(v: FormValues) {
    onSubmit(v);
    draft.clear();
    setAttachments([]);
    form.reset(DEFAULTS);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="ml-auto flex h-[100dvh] !max-w-2xl flex-col !rounded-l-2xl !rounded-r-none border-l">
        <DrawerHeader className="flex items-start justify-between border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">New homework</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">Quick assign + auto WhatsApp.</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={() => onOpenChange(false)}>
            <X className="size-4" />
          </Button>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="classId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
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
                <FormField
                  control={form.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                          <SelectContent>
                            {subjects.map((s) => (
                              <SelectItem key={s.id} value={s.id}>
                                {s.name} <span className="text-muted-foreground">· {s.code}</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center justify-between">
                      <span>Title</span>
                      <span className={cn("text-[10px] tabular-nums", titleLen > 90 ? "text-rose-600" : "text-muted-foreground")}>
                        {titleLen}/100
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Linear Equations Ex 3.2" maxLength={100} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormDescription>
                      Plain text for now. <span className="font-mono text-[10px]">**bold**</span> /{" "}
                      <span className="font-mono text-[10px]">_italic_</span> markdown supported in WhatsApp.
                    </FormDescription>
                    <FormControl>
                      <textarea
                        placeholder="Q1-Q12 · Show all working · Submit by Friday"
                        className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        rows={4}
                        maxLength={800}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Attachments */}
              <div>
                <label className="block text-sm font-medium">Attachments (optional)</label>
                <div className="mt-1.5">
                  <label
                    className="grid cursor-pointer place-items-center rounded-xl border-2 border-dashed bg-secondary/30 p-5 text-center transition-colors hover:border-primary/40"
                  >
                    <input type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
                    <Upload className="size-5 text-muted-foreground" />
                    <div className="mt-1 text-xs text-muted-foreground">
                      Drag-drop ya click — photos / PDFs (max 6)
                    </div>
                  </label>
                </div>
                {attachments.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {attachments.map((a, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="aspect-square overflow-hidden rounded-lg border bg-secondary"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.preview} alt={a.name} className="h-full w-full object-cover" />
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Due date with quick chips */}
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due date</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { label: "Tomorrow", v: dateOffset(1) },
                            { label: "Day after", v: dateOffset(2) },
                            { label: "Next week", v: dateOffset(7) },
                          ].map((q) => {
                            const active = field.value === q.v;
                            return (
                              <button
                                key={q.label}
                                type="button"
                                onClick={() => field.onChange(q.v)}
                                aria-pressed={active}
                                className={cn(
                                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                                  active
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-background hover:border-primary/40"
                                )}
                              >
                                {q.label}
                              </button>
                            );
                          })}
                        </div>
                        <Input type="date" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sendWhatsApp"
                render={({ field }) => (
                  <FormItem className="rounded-xl border bg-card p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <FormLabel className="text-sm">
                          <MessageCircle className="-mt-0.5 mr-1 inline size-3.5 text-emerald-600" />
                          Send via WhatsApp to parents
                        </FormLabel>
                        <FormDescription>Default ON. Auto-trigger setting respected.</FormDescription>
                      </div>
                      <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="WhatsApp toggle" />
                    </div>
                  </FormItem>
                )}
              />
            </div>

            <div className="border-t bg-background/95 px-5 py-3 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-muted-foreground">Draft auto-saved</span>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="glow" disabled={submitting} className="min-w-32">
                    {submitting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                    {submitting ? "Publishing..." : "Publish"}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  );
}
