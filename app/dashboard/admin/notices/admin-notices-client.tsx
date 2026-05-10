"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  Bell,
  Calendar as CalendarIcon,
  Loader2,
  MessageCircle,
  Pin,
  PinOff,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/app/dashboard/admin/students/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/admin/multi-select";
import {
  createNoticeAction,
  deleteNoticeAction,
  togglePinAction,
} from "@/app/actions/notices";
import type { NoticeAudience, NoticeDTO, NoticePriority } from "@/lib/notices-store";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

const QK = ["notices"] as const;

const schema = z.object({
  title: z.string().min(3, "Title chahiye").max(120),
  body: z.string().min(5, "Content likhiye").max(2000),
  audience: z.enum(["ALL", "PARENTS", "TEACHERS", "STUDENTS", "CLASS"]),
  classIds: z.array(z.string()).optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]),
  pinned: z.boolean(),
  scheduledFor: z.string().optional().or(z.literal("")),
  sendWhatsApp: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

const PRIORITY_TONE: Record<NoticePriority, string> = {
  LOW: "bg-secondary text-foreground/80",
  NORMAL: "bg-primary/10 text-primary",
  HIGH: "bg-amber-500/12 text-amber-700",
  URGENT: "bg-rose-500/12 text-rose-700",
};

const AUDIENCE_LABEL: Record<NoticeAudience, string> = {
  ALL: "Everyone",
  PARENTS: "Parents",
  TEACHERS: "Teachers",
  STUDENTS: "Students",
  CLASS: "Specific classes",
};

interface Props {
  initialNotices: NoticeDTO[];
  classes: { id: string; name: string }[];
}

export function AdminNoticesClient({ initialNotices, classes }: Props) {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [pendingDelete, setPendingDelete] = React.useState<NoticeDTO | null>(null);
  const [filter, setFilter] = React.useState<"ALL" | "PINNED" | "URGENT" | "SCHEDULED">("ALL");

  const { data: notices = initialNotices } = useQuery<NoticeDTO[]>({
    queryKey: QK,
    queryFn: async () => initialNotices,
    initialData: initialNotices,
    staleTime: 10_000,
  });

  const createMutation = useMutation({
    mutationFn: createNoticeAction,
    onSuccess: (n) => {
      qc.setQueryData<NoticeDTO[]>(QK, (prev = []) => [n, ...prev]);
      toast.success("Notice published 📣", {
        description: n.scheduledFor ? "Scheduled for later." : "Parents ko WhatsApp bhej diya.",
      });
      setDrawerOpen(false);
    },
    onError: () => toast.error("Create fail"),
  });

  const pinMutation = useMutation({
    mutationFn: togglePinAction,
    onSuccess: (n) => {
      if (!n) return;
      qc.setQueryData<NoticeDTO[]>(QK, (prev = []) => prev.map((x) => (x.id === n.id ? n : x)));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNoticeAction,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: QK });
      const prev = qc.getQueryData<NoticeDTO[]>(QK) ?? [];
      qc.setQueryData<NoticeDTO[]>(QK, prev.filter((n) => n.id !== id));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(QK, ctx.prev);
      toast.error("Delete fail");
    },
    onSuccess: () => toast.success("Notice deleted"),
  });

  const filtered = notices.filter((n) => {
    if (filter === "PINNED") return n.pinned;
    if (filter === "URGENT") return n.priority === "URGENT";
    if (filter === "SCHEDULED") return !!n.scheduledFor;
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notices"
        subtitle="Announcements, PTMs, alerts — broadcast to specific audiences."
        right={
          <Button onClick={() => setDrawerOpen(true)} variant="glow" size="sm">
            <Plus className="size-4" /> Create notice
          </Button>
        }
      />

      <div className="inline-flex items-center rounded-full border bg-secondary/40 p-0.5 text-xs font-medium">
        {(["ALL", "PINNED", "URGENT", "SCHEDULED"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className="relative rounded-full px-3 py-1 transition-colors"
          >
            {filter === f && (
              <motion.span
                layoutId="notice-filter"
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                className="absolute inset-0 -z-10 rounded-full bg-background shadow-soft-sm"
              />
            )}
            <span className={filter === f ? "" : "text-muted-foreground"}>
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </span>
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        <AnimatePresence>
          {filtered.map((n) => (
            <motion.li
              layout
              key={n.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "rounded-2xl border bg-card p-5 shadow-soft-sm",
                n.pinned && "border-amber-300/50 bg-amber-50/30 dark:border-amber-900/30 dark:bg-amber-950/10"
              )}
            >
              <div className="flex items-start gap-3">
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", PRIORITY_TONE[n.priority])}>
                  {n.priority === "URGENT" ? <AlertCircle className="size-4" /> : <Bell className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">{n.title}</h3>
                    {n.pinned && (
                      <Badge variant="warning" className="rounded-full text-[10px]">
                        <Pin className="-mt-0.5 mr-0.5 inline size-3" /> Pinned
                      </Badge>
                    )}
                    <Badge variant="soft" className="rounded-full text-[10px] uppercase">{AUDIENCE_LABEL[n.audience]}</Badge>
                    <Badge className={cn("rounded-full text-[10px] uppercase", PRIORITY_TONE[n.priority])}>
                      {n.priority}
                    </Badge>
                    {n.scheduledFor && (
                      <Badge variant="outline" className="rounded-full text-[10px]">
                        <CalendarIcon className="-mt-0.5 mr-0.5 inline size-3" />
                        Scheduled {formatDate(n.scheduledFor, { short: true })}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-3 text-sm text-foreground/80">{n.body}</p>
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    {n.authorName} · {n.publishedAt ? formatDate(n.publishedAt) : "Pending"}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => pinMutation.mutate(n.id)}
                    aria-label={n.pinned ? "Unpin" : "Pin"}
                    title={n.pinned ? "Unpin" : "Pin to top"}
                  >
                    {n.pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setPendingDelete(n)} aria-label="Delete" className="text-rose-600">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <li className="rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">
            No notices in this filter. Create one to get started.
          </li>
        )}
      </ul>

      <CreateNoticeDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        classes={classes}
        onSubmit={(values) =>
          createMutation.mutate({
            title: values.title,
            body: values.body,
            audience: values.audience,
            classIds: values.audience === "CLASS" ? values.classIds ?? [] : undefined,
            priority: values.priority,
            pinned: values.pinned,
            scheduledFor: values.scheduledFor ? new Date(values.scheduledFor).toISOString() : null,
            authorName: "Harpreet Singh, Principal",
            sendWhatsApp: values.sendWhatsApp,
          })
        }
        submitting={createMutation.isPending}
      />

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title={pendingDelete ? `Delete "${pendingDelete.title}"?` : "Delete?"}
        description="Notice permanently delete ho jayega."
        destructive
        confirmLabel="Yes, delete"
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteMutation.mutate(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}

// ----- Create drawer -----------------------------------------------------

const DEFAULTS: FormValues = {
  title: "",
  body: "",
  audience: "ALL",
  classIds: [],
  priority: "NORMAL",
  pinned: false,
  scheduledFor: "",
  sendWhatsApp: true,
};

function CreateNoticeDrawer({
  open,
  onOpenChange,
  classes,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: Props["classes"];
  onSubmit: (values: FormValues) => void;
  submitting: boolean;
}) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: DEFAULTS, mode: "onBlur" });
  const audience = form.watch("audience");

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="ml-auto flex h-[100dvh] !max-w-2xl flex-col !rounded-l-2xl !rounded-r-none border-l">
        <DrawerHeader className="flex items-start justify-between border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">Create notice</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">Audience pick karein, content likhein, schedule ya publish karein.</p>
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
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Republic Day celebration · 26 Jan" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="body"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <textarea
                        rows={6}
                        maxLength={2000}
                        placeholder="Date, time, special instructions..."
                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="audience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Audience</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ALL">Everyone</SelectItem>
                            <SelectItem value="PARENTS">Parents</SelectItem>
                            <SelectItem value="TEACHERS">Teachers</SelectItem>
                            <SelectItem value="STUDENTS">Students</SelectItem>
                            <SelectItem value="CLASS">Specific classes</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="LOW">Low</SelectItem>
                            <SelectItem value="NORMAL">Normal</SelectItem>
                            <SelectItem value="HIGH">High</SelectItem>
                            <SelectItem value="URGENT">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {audience === "CLASS" && (
                <FormField
                  control={form.control}
                  name="classIds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Classes</FormLabel>
                      <FormControl>
                        <MultiSelect
                          options={classes.map((c) => ({ value: c.id, label: c.name }))}
                          value={field.value ?? []}
                          onChange={field.onChange}
                          placeholder="Select classes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="scheduledFor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Schedule (optional)</FormLabel>
                    <FormDescription>Leave empty to publish now.</FormDescription>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pinned"
                render={({ field }) => (
                  <FormItem className="rounded-xl border bg-card p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <FormLabel><Pin className="-mt-0.5 mr-1 inline size-3.5" /> Pin to top</FormLabel>
                        <FormDescription>Highlights notice on every user&apos;s notice board.</FormDescription>
                      </div>
                      <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Pin" />
                    </div>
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
                        <FormLabel>
                          <MessageCircle className="-mt-0.5 mr-1 inline size-3.5 text-emerald-600" />
                          Send WhatsApp blast
                        </FormLabel>
                        <FormDescription>Auto-trigger setting respected.</FormDescription>
                      </div>
                      <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="WhatsApp toggle" />
                    </div>
                  </FormItem>
                )}
              />
            </div>

            <div className="border-t bg-background/95 px-5 py-3 backdrop-blur">
              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
                <Button type="submit" variant="glow" disabled={submitting} className="min-w-32">
                  {submitting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                  Publish
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  );
}
