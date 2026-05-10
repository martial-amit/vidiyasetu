"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCheck,
  Clock,
  Eye,
  FileText,
  Filter,
  Loader2,
  MessageSquare,
  Moon,
  RefreshCw,
  Send,
  Settings as SettingsIcon,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/app/dashboard/admin/students/switch";
import {
  listMessages,
  previewBroadcast,
  sendBroadcast,
  setCommQuietHours,
  setCommTriggers,
  type BroadcastTarget,
} from "@/app/actions/communications";
import { TEMPLATES, type AutoTriggers, type DeliveryStatus, type QuietHours, type WhatsAppMessage, type TemplateName } from "@/lib/whatsapp";
import { renderTemplate } from "@/lib/whatsapp/templates";
import { cn, formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

interface Props {
  initialMessages: WhatsAppMessage[];
  classes: { id: string; name: string; studentCount: number }[];
  initialSettings: { triggers: AutoTriggers; quietHours: QuietHours };
}

const TABS = [
  { id: "broadcast", label: "Send broadcast", icon: Send },
  { id: "log", label: "Message log", icon: MessageSquare },
  { id: "templates", label: "Templates", icon: FileText },
  { id: "settings", label: "Settings", icon: SettingsIcon },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function CommunicationsClient({ initialMessages, classes, initialSettings }: Props) {
  const [tab, setTab] = React.useState<TabId>("broadcast");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Communications"
        subtitle="Broadcasts, message log, templates, and auto-triggers — sab ek jagah."
      />

      <div role="tablist" className="flex flex-wrap gap-1 border-b">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {t.label}
              {active && (
                <motion.span
                  layoutId="comm-tab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-x-1 -bottom-px h-[2px] rounded-full bg-primary"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
        >
          {tab === "broadcast" && <BroadcastTab classes={classes} />}
          {tab === "log" && <MessageLogTab initialMessages={initialMessages} />}
          {tab === "templates" && <TemplatesTab />}
          {tab === "settings" && <SettingsTab initialSettings={initialSettings} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ----- Broadcast tab -----------------------------------------------------

function BroadcastTab({ classes }: { classes: Props["classes"] }) {
  const [audience, setAudience] = React.useState<BroadcastTarget["audience"]>("PARENTS");
  const [classIds, setClassIds] = React.useState<string[]>([]);
  const [template, setTemplate] = React.useState<TemplateName>("notice_general");
  const [vars, setVars] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    // Seed variables with examples on template change
    setVars(Object.fromEntries(TEMPLATES[template].variables.map((v) => [v.key, v.example])));
  }, [template]);

  const target: BroadcastTarget = audience === "CLASS" ? { audience, classIds } : { audience };

  const previewQuery = useQuery({
    queryKey: ["bcast-preview", audience, classIds.join(",")],
    queryFn: () => previewBroadcast(target),
    staleTime: 5_000,
  });

  const sendMutation = useMutation({
    mutationFn: () => sendBroadcast({ template, variables: vars, target }),
    onSuccess: ({ queued }) => {
      toast.success(`${queued} messages queued 📨`, {
        description: `Cron processor 1-2 minute me bhej dega.`,
      });
    },
    onError: () => toast.error("Broadcast fail"),
  });

  const previewBody = renderTemplate(template, vars);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-5">
        {/* Audience */}
        <Card>
          <CardLabel>Audience</CardLabel>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                { v: "ALL", label: "All parents", caption: "Every linked phone" },
                { v: "CLASS", label: "Specific classes", caption: "Pick classes" },
                { v: "PARENTS", label: "Parents", caption: "All parent users" },
                { v: "TEACHERS", label: "Teachers only", caption: "Faculty broadcast" },
              ] as const
            ).map((opt) => {
              const active = audience === opt.v;
              return (
                <button
                  key={opt.v}
                  onClick={() => setAudience(opt.v)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all",
                    active
                      ? "border-primary bg-primary/5 shadow-soft-sm"
                      : "border-border bg-card hover:border-primary/40"
                  )}
                >
                  <div className="text-sm font-medium leading-tight">{opt.label}</div>
                  <div className="text-[11px] text-muted-foreground">{opt.caption}</div>
                </button>
              );
            })}
          </div>
          {audience === "CLASS" && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {classes.map((c) => {
                const on = classIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() =>
                      setClassIds((prev) => (on ? prev.filter((x) => x !== c.id) : [...prev, c.id]))
                    }
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/40"
                    )}
                  >
                    {c.name} <span className="opacity-70">· {c.studentCount}</span>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Template */}
        <Card>
          <CardLabel>Template</CardLabel>
          <select
            value={template}
            onChange={(e) => setTemplate(e.target.value as TemplateName)}
            className="mt-3 h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            {Object.values(TEMPLATES).map((t) => (
              <option key={t.name} value={t.name}>
                {t.label} · {t.category}
              </option>
            ))}
          </select>

          <div className="mt-4 space-y-2.5">
            {TEMPLATES[template].variables.map((v) => (
              <div key={v.key}>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {v.label}
                  <span className="ml-1.5 font-mono text-[10px] normal-case text-muted-foreground/70">
                    {`{{${v.key}}}`}
                  </span>
                </label>
                <Input
                  value={vars[v.key] ?? ""}
                  onChange={(e) => setVars({ ...vars, [v.key]: e.target.value })}
                  placeholder={v.example}
                  className="mt-1"
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Preview + send */}
      <div className="space-y-5">
        <Card>
          <CardLabel>Preview</CardLabel>
          <div className="mt-3 rounded-2xl border bg-emerald-50/70 p-3 dark:bg-emerald-950/20">
            <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <span>WhatsApp · Vidiya Setu</span>
              <span className="font-mono">+91 98XXXX XXXX</span>
            </div>
            <p className="whitespace-pre-line text-[13px] leading-snug text-foreground/85">{previewBody}</p>
          </div>
        </Card>

        <Card>
          <CardLabel>Recipients</CardLabel>
          <div className="mt-3 text-3xl font-semibold tabular-nums">
            {previewQuery.isLoading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              previewQuery.data?.recipientCount ?? 0
            )}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            people will receive this message.
          </div>
          {previewQuery.data && previewQuery.data.sample.length > 0 && (
            <ul className="mt-3 space-y-1 text-xs">
              {previewQuery.data.sample.map((s, i) => (
                <li key={i} className="flex items-center justify-between rounded-md bg-secondary/40 px-2 py-1">
                  <span className="truncate">{s.name}</span>
                  <span className="font-mono tabular-nums text-muted-foreground">+91 {s.phone}</span>
                </li>
              ))}
              {previewQuery.data.recipientCount > previewQuery.data.sample.length && (
                <li className="px-2 py-1 text-muted-foreground">
                  …and {previewQuery.data.recipientCount - previewQuery.data.sample.length} more
                </li>
              )}
            </ul>
          )}
          <Button
            onClick={() => sendMutation.mutate()}
            disabled={
              sendMutation.isPending ||
              !previewQuery.data?.recipientCount ||
              (audience === "CLASS" && classIds.length === 0)
            }
            variant="glow"
            size="lg"
            className="mt-4 w-full rounded-xl"
          >
            {sendMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            Send to {previewQuery.data?.recipientCount ?? 0}
          </Button>
        </Card>
      </div>
    </div>
  );
}

// ----- Message Log -------------------------------------------------------

function MessageLogTab({ initialMessages }: { initialMessages: WhatsAppMessage[] }) {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = React.useState<DeliveryStatus | "ALL">("ALL");
  const [categoryFilter, setCategoryFilter] = React.useState<"ALL" | "broadcast" | "attendance" | "fees" | "manual">("ALL");

  const { data: messages = initialMessages, refetch, isFetching } = useQuery<WhatsAppMessage[]>({
    queryKey: ["wa-log", statusFilter, categoryFilter],
    queryFn: () =>
      listMessages({
        status: statusFilter === "ALL" ? undefined : statusFilter,
        category: categoryFilter === "ALL" ? undefined : categoryFilter,
        limit: 200,
      }),
    initialData: initialMessages,
    refetchInterval: 5_000,
  });

  React.useEffect(() => {
    qc.invalidateQueries({ queryKey: ["wa-log"] });
  }, [statusFilter, categoryFilter, qc]);

  const counts = React.useMemo(() => {
    const c: Record<DeliveryStatus, number> = { QUEUED: 0, SENT: 0, DELIVERED: 0, READ: 0, FAILED: 0 };
    for (const m of messages) c[m.status]++;
    return c;
  }, [messages]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-full border bg-secondary/40 p-0.5 text-xs font-medium">
          {(["ALL", "QUEUED", "SENT", "DELIVERED", "READ", "FAILED"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              aria-pressed={statusFilter === s}
              className="relative rounded-full px-3 py-1 transition-colors"
            >
              {statusFilter === s && (
                <motion.span
                  layoutId="comm-status-pill"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="absolute inset-0 -z-10 rounded-full bg-background shadow-soft-sm"
                />
              )}
              <span className={statusFilter === s ? "" : "text-muted-foreground"}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
                {s !== "ALL" && counts[s as DeliveryStatus] > 0 && (
                  <span className="ml-1 text-[10px] tabular-nums opacity-75">{counts[s as DeliveryStatus]}</span>
                )}
              </span>
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as "ALL" | "broadcast" | "attendance" | "fees" | "manual")}
          className="h-8 rounded-full border bg-background px-3 text-xs font-medium"
        >
          <option value="ALL">All categories</option>
          <option value="broadcast">Broadcast</option>
          <option value="attendance">Attendance</option>
          <option value="fees">Fees</option>
          <option value="manual">Manual</option>
        </select>

        <Button variant="ghost" size="sm" onClick={() => refetch()} className="ml-auto" disabled={isFetching}>
          <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} /> Refresh
        </Button>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border bg-card p-12 text-center text-sm text-muted-foreground">
          No messages yet. Send a broadcast to see them here in real-time.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft-sm">
          <ul className="divide-y">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.li
                  layout
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <StatusIcon status={m.status} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{TEMPLATES[m.template as TemplateName]?.label ?? m.template}</span>
                      {m.category && (
                        <Badge variant="soft" className="rounded-md text-[10px] uppercase">{m.category}</Badge>
                      )}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      <span className="font-mono tabular-nums">+91 {m.to}</span>
                      {m.variables.parentName && <> · {m.variables.parentName}</>}
                      {m.variables.studentName && m.variables.studentName !== "—" && <> · {m.variables.studentName}</>}
                    </div>
                  </div>
                  <div className="text-right text-[10px] text-muted-foreground">
                    <StatusBadge status={m.status} />
                    <div className="mt-0.5 tabular-nums">{formatDate(m.createdAt, { short: true })}</div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: DeliveryStatus }) {
  const map = {
    QUEUED: { icon: <Clock className="size-3.5" />, tone: "bg-secondary text-muted-foreground" },
    SENT: { icon: <Send className="size-3.5" />, tone: "bg-primary/10 text-primary" },
    DELIVERED: { icon: <CheckCheck className="size-3.5" />, tone: "bg-emerald-500/10 text-emerald-600" },
    READ: { icon: <Eye className="size-3.5" />, tone: "bg-violet-500/10 text-violet-600" },
    FAILED: { icon: <XCircle className="size-3.5" />, tone: "bg-rose-500/10 text-rose-600" },
  }[status];
  return <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", map.tone)}>{map.icon}</span>;
}

function StatusBadge({ status }: { status: DeliveryStatus }) {
  const variants = {
    QUEUED: "outline",
    SENT: "soft",
    DELIVERED: "success",
    READ: "default",
    FAILED: "destructive",
  } as const;
  return (
    <Badge variant={variants[status]} className="rounded-full text-[10px]">
      {status}
    </Badge>
  );
}

// ----- Templates ---------------------------------------------------------

function TemplatesTab() {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-amber-200/60 bg-amber-50/60 px-4 py-3 text-sm dark:border-amber-900/30 dark:bg-amber-950/20">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <div>
            <div className="font-medium text-amber-900 dark:text-amber-200">
              AiSensy ke saath sync rakhna padega
            </div>
            <p className="text-xs text-amber-900/85 dark:text-amber-200/80">
              Vidiya Setu templates here are previews. Real templates AiSensy dashboard me approve karwane padte hain
              (Meta WABA policy). Yahan se sirf preview + variables inspect kar sakte hain.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.values(TEMPLATES).map((t) => {
          const sample = Object.fromEntries(t.variables.map((v) => [v.key, v.example]));
          return (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-xl border bg-card p-4 shadow-soft-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{t.label}</span>
                <Badge variant="soft" className="rounded-md text-[10px] uppercase">{t.category}</Badge>
              </div>
              <code className="mt-1 block text-[10px] text-muted-foreground">{t.name}</code>
              <div className="mt-3 max-h-32 overflow-hidden rounded-lg border bg-emerald-50/50 p-2.5 text-[11px] leading-snug dark:bg-emerald-950/20">
                <p className="whitespace-pre-line">{t.body(sample)}</p>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1">
                {t.variables.map((v) => (
                  <span key={v.key} className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[9px]">
                    {`{{${v.key}}}`}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ----- Settings ----------------------------------------------------------

function SettingsTab({ initialSettings }: { initialSettings: Props["initialSettings"] }) {
  const [triggers, setTriggers] = React.useState<AutoTriggers>(initialSettings.triggers);
  const [quietHours, setQuiet] = React.useState<QuietHours>(initialSettings.quietHours);

  const triggerMutation = useMutation({
    mutationFn: setCommTriggers,
    onSuccess: () => toast.success("Auto-triggers updated"),
  });
  const quietMutation = useMutation({
    mutationFn: setCommQuietHours,
    onSuccess: () => toast.success("Quiet hours updated"),
  });

  function toggleTrigger(key: keyof AutoTriggers) {
    const next = { ...triggers, [key]: !triggers[key] };
    setTriggers(next);
    triggerMutation.mutate({ [key]: next[key] } as Partial<AutoTriggers>);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardLabel>Auto-triggers</CardLabel>
        <p className="mt-1 text-xs text-muted-foreground">
          Vidiya Setu automatically sends messages when these events happen. Toggle off if your school
          prefers manual broadcasts.
        </p>
        <ul className="mt-4 space-y-3">
          {Object.entries(triggers).map(([key, on]) => {
            const tmpl = TEMPLATES[key as TemplateName];
            if (!tmpl) return null;
            return (
              <li key={key} className="flex items-start justify-between gap-3 rounded-lg border bg-background p-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium">{tmpl.label}</div>
                  <code className="text-[10px] text-muted-foreground">{key}</code>
                </div>
                <Switch checked={on} onCheckedChange={() => toggleTrigger(key as keyof AutoTriggers)} aria-label={`Toggle ${key}`} />
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="space-y-5">
        <Card>
          <CardLabel>Quiet hours</CardLabel>
          <p className="mt-1 text-xs text-muted-foreground">
            Iss window me sirf urgent alerts (absent, low-attendance) bhejenge. Baaki messages
            morning ko queue ho jayenge.
          </p>
          <div className="mt-4 flex items-center justify-between rounded-lg border bg-background p-3">
            <div>
              <div className="text-sm font-medium">Enable quiet hours</div>
              <div className="text-[11px] text-muted-foreground">Default: 22:00 → 07:00 IST</div>
            </div>
            <Switch
              checked={quietHours.enabled}
              onCheckedChange={(v) => {
                const next = { ...quietHours, enabled: v };
                setQuiet(next);
                quietMutation.mutate({ enabled: v });
              }}
              aria-label="Enable quiet hours"
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                <Moon className="-mt-0.5 mr-1 inline size-3" /> Start
              </label>
              <Input
                type="time"
                value={quietHours.start}
                onChange={(e) => {
                  const next = { ...quietHours, start: e.target.value };
                  setQuiet(next);
                  quietMutation.mutate({ start: e.target.value });
                }}
                className="mt-1 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                End
              </label>
              <Input
                type="time"
                value={quietHours.end}
                onChange={(e) => {
                  const next = { ...quietHours, end: e.target.value };
                  setQuiet(next);
                  quietMutation.mutate({ end: e.target.value });
                }}
                className="mt-1 tabular-nums"
              />
            </div>
          </div>
        </Card>

        <Card>
          <CardLabel>Language</CardLabel>
          <p className="mt-1 text-xs text-muted-foreground">
            Default templates Hinglish me hain — most Indian parents iska prefer karte hain.
          </p>
          <div className="mt-3 inline-flex items-center rounded-full border bg-secondary/40 p-0.5 text-xs font-medium">
            {(["Hinglish", "Hindi", "English"] as const).map((l, i) => (
              <button key={l} className={cn(
                "rounded-full px-3 py-1 transition-colors",
                i === 0 ? "bg-background shadow-soft-sm" : "text-muted-foreground"
              )}>
                {l}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            <Filter className="-mt-0.5 mr-1 inline size-3" /> Roadmap: Punjabi, Marathi, Tamil, Telugu, Bengali.
          </p>
        </Card>
      </div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">{children}</div>;
}
function CardLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{children}</div>;
}
