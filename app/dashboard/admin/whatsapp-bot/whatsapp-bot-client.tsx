"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCheck,
  Cog,
  ExternalLink,
  Languages,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/components/ui/toast";
import type { BotMessageLogEntry, IntentCode, Language } from "@/lib/whatsapp-bot";
import { cn } from "@/lib/utils";

interface Props {
  initialConversations: BotMessageLogEntry[];
}

interface Conversation {
  phone: string;
  parentName?: string;
  messages: BotMessageLogEntry[];
  lastAt: string;
  unread?: boolean;
}

const INTENT_TONES: Record<IntentCode, string> = {
  GREETING: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  ATTENDANCE: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  FEES: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  HOMEWORK: "bg-violet-500/10 text-violet-700 border-violet-500/20",
  RESULT: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20",
  NOTICE: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  HELP: "bg-slate-500/10 text-slate-700 border-slate-500/20",
  UNKNOWN: "bg-slate-500/10 text-slate-600 border-slate-500/20",
};

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function groupByPhone(messages: BotMessageLogEntry[]): Conversation[] {
  const map = new Map<string, Conversation>();
  for (const m of messages) {
    const tail = m.phone.replace(/\D/g, "").slice(-10);
    if (!map.has(tail)) {
      map.set(tail, {
        phone: tail,
        parentName: m.parentName,
        messages: [],
        lastAt: m.createdAt,
      });
    }
    const conv = map.get(tail)!;
    conv.messages.push(m);
    if (m.parentName && !conv.parentName) conv.parentName = m.parentName;
    if (m.createdAt > conv.lastAt) conv.lastAt = m.createdAt;
  }
  // Each conversation's messages should be chronological
  for (const c of map.values()) {
    c.messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
  return [...map.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

export function WhatsappBotClient({ initialConversations }: Props) {
  const [messages, setMessages] = React.useState(initialConversations);
  const [activePhone, setActivePhone] = React.useState<string | null>(() => {
    const tail = initialConversations[0]?.phone.replace(/\D/g, "").slice(-10);
    return tail ?? null;
  });

  const conversations = React.useMemo(() => groupByPhone(messages), [messages]);
  const active = conversations.find((c) => c.phone === activePhone) ?? conversations[0];

  const totals = React.useMemo(() => {
    const inbound = messages.filter((m) => m.direction === "INBOUND");
    const intentCounts = inbound.reduce<Record<string, number>>((acc, m) => {
      const k = m.intent ?? "UNKNOWN";
      acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    }, {});
    return {
      conversations: conversations.length,
      messagesIn: inbound.length,
      messagesOut: messages.length - inbound.length,
      topIntent: Object.entries(intentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—",
    };
  }, [messages, conversations.length]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="WhatsApp Bot"
        subtitle="Parents WhatsApp the school number → bot replies in seconds. No app download needed."
        right={
          <Button size="sm" variant="outline" disabled className="gap-1.5">
            <Cog className="size-3.5" /> Bot settings
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Conversations" value={totals.conversations} icon={<MessageCircle className="size-4 text-blue-600" />} tone="bg-blue-500/10" />
        <StatCard label="Messages received" value={totals.messagesIn} icon={<User className="size-4 text-violet-600" />} tone="bg-violet-500/10" />
        <StatCard label="Bot replies" value={totals.messagesOut} icon={<Bot className="size-4 text-emerald-600" />} tone="bg-emerald-500/10" />
        <StatCard label="Top intent" value={totals.topIntent.toLowerCase()} icon={<Sparkles className="size-4 text-amber-600" />} tone="bg-amber-500/10" />
      </div>

      <div className="grid h-[640px] gap-0 overflow-hidden rounded-2xl border bg-card shadow-soft-sm sm:grid-cols-[280px_1fr]">
        {/* Conversation list */}
        <aside className="border-r">
          <div className="border-b bg-secondary/20 px-3 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Recent chats
            </span>
          </div>
          <ul className="overflow-y-auto" style={{ maxHeight: "calc(640px - 33px)" }}>
            {conversations.length === 0 && (
              <li className="px-4 py-12 text-center text-xs text-muted-foreground">
                No conversations yet.
              </li>
            )}
            {conversations.map((c) => {
              const last = c.messages[c.messages.length - 1];
              return (
                <motion.li
                  key={c.phone}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setActivePhone(c.phone)}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 border-b px-3 py-2.5 transition-colors hover:bg-secondary/30",
                    active?.phone === c.phone && "bg-secondary/40"
                  )}
                >
                  <Avatar className="size-9 border">
                    <AvatarFallback className="bg-emerald-500/10 text-[10px] font-semibold text-emerald-700">
                      {c.parentName?.[0] ?? "P"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="truncate text-xs font-semibold">
                        {c.parentName ?? "Unknown parent"}
                      </span>
                      <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                        {timeAgo(c.lastAt)}
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {last?.direction === "OUTBOUND" && <CheckCheck className="mr-1 inline size-2.5 text-emerald-600" />}
                      {last?.text ?? "—"}
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </aside>

        {/* Active conversation */}
        <div className="flex min-h-0 flex-col">
          {active ? (
            <ActiveConversationPane
              conversation={active}
              onSendTest={async (text) => {
                const res = await fetch("/api/whatsapp/bot", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ phone: active.phone, text }),
                });
                if (!res.ok) {
                  toast.error("Bot endpoint returned an error");
                  return;
                }
                const data = (await res.json()) as { intent?: string; language?: Language; reply?: string };
                // Optimistically reflect the new turn — the route already
                // logged both messages on the server side.
                const now = new Date().toISOString();
                setMessages((prev) => [
                  ...prev,
                  {
                    id: `local_in_${prev.length}`,
                    phone: active.phone,
                    direction: "INBOUND",
                    text,
                    intent: data.intent as IntentCode | undefined,
                    language: data.language,
                    parentName: active.parentName,
                    createdAt: now,
                  },
                  {
                    id: `local_out_${prev.length}`,
                    phone: active.phone,
                    direction: "OUTBOUND",
                    text: data.reply ?? "",
                    intent: data.intent as IntentCode | undefined,
                    language: data.language,
                    parentName: active.parentName,
                    createdAt: now,
                  },
                ]);
              }}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              Select a conversation
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border-2 border-dashed border-emerald-500/30 bg-emerald-500/5 p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="size-4 shrink-0 text-emerald-700" />
          <div>
            <p className="text-sm font-medium text-emerald-800">
              The bot speaks Hindi and English. Try sending &ldquo;haazri&rdquo;, &ldquo;fees&rdquo;, &ldquo;homework&rdquo; — or&nbsp;
              <span className="font-mono">/api/whatsapp/bot</span> from Postman.
            </p>
            <p className="mt-0.5 text-xs text-emerald-700/80">
              Voice messages are routed through Whisper / Sarvam AI in production.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string | number; tone: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border bg-card p-4 shadow-soft-sm">
      <div className="flex items-center gap-2">
        <div className={cn("grid size-7 place-items-center rounded-lg", tone)}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums capitalize">{value}</div>
    </motion.div>
  );
}

function ActiveConversationPane({
  conversation,
  onSendTest,
}: {
  conversation: Conversation;
  onSendTest: (text: string) => Promise<void>;
}) {
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [conversation.messages.length]);

  async function send(quickText?: string) {
    const text = (quickText ?? draft).trim();
    if (!text) return;
    setDraft("");
    setSending(true);
    try {
      await onSendTest(text);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {/* Header */}
      <header className="flex items-center gap-3 border-b bg-secondary/20 px-4 py-2.5">
        <Avatar className="size-9 border">
          <AvatarFallback className="bg-emerald-500/10 text-[10px] font-semibold text-emerald-700">
            {conversation.parentName?.[0] ?? "P"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{conversation.parentName ?? "Unknown parent"}</div>
          <div className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Phone className="size-3" />
            <span className="tabular-nums">+91 {conversation.phone}</span>
          </div>
        </div>
        <Button asChild variant="ghost" size="sm" className="gap-1">
          <a href={`https://wa.me/91${conversation.phone}`} target="_blank" rel="noreferrer">
            <ExternalLink className="size-3.5" /> Open in WhatsApp
          </a>
        </Button>
      </header>

      {/* Message thread */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22 viewBox=%220 0 40 40%22><circle cx=%221%22 cy=%221%22 r=%221%22 fill=%22%2310b98115%22/></svg>')] bg-secondary/10 p-4"
      >
        <AnimatePresence initial={false}>
          {conversation.messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
        </AnimatePresence>
      </div>

      {/* Quick replies */}
      <div className="border-t bg-card px-3 py-2">
        <div className="flex flex-wrap gap-1">
          {["Attendance", "Fees", "Homework", "Result", "Notice", "haazri", "fees pending"].map((q) => (
            <button
              key={q}
              onClick={() => send(q)}
              disabled={sending}
              className="rounded-full border bg-secondary/30 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-secondary disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t bg-card p-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-center gap-2"
        >
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Test the bot — type as a parent…"
            disabled={sending}
            className="flex-1"
          />
          <Button type="submit" size="sm" disabled={!draft.trim() || sending} className="gap-1">
            <Send className="size-3.5" />
            {sending ? "Sending…" : "Send"}
          </Button>
        </form>
      </div>
    </>
  );
}

function MessageBubble({ message }: { message: BotMessageLogEntry }) {
  const inbound = message.direction === "INBOUND";
  const intent = message.intent ?? "UNKNOWN";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={cn("flex", inbound ? "justify-start" : "justify-end")}
    >
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-3 py-2 text-sm shadow-soft-sm",
          inbound ? "rounded-bl-sm bg-card text-foreground" : "rounded-br-sm bg-emerald-500 text-white"
        )}
      >
        <div className="whitespace-pre-wrap break-words leading-snug">{message.text}</div>
        <div
          className={cn(
            "mt-1 flex items-center gap-1.5 text-[10px]",
            inbound ? "text-muted-foreground" : "text-emerald-50/80"
          )}
        >
          {message.intent && (
            <Badge variant="outline" className={cn("h-4 rounded-full border-0 px-1.5 text-[9px]", inbound ? INTENT_TONES[intent] : "bg-white/20 text-emerald-50")}>
              {intent.toLowerCase()}
            </Badge>
          )}
          {message.language && (
            <span className="inline-flex items-center gap-0.5 uppercase tabular-nums">
              <Languages className="size-2.5" />
              {message.language}
            </span>
          )}
          <span className="ml-auto tabular-nums">
            {new Date(message.createdAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
          </span>
          {!inbound && <CheckCheck className="size-3" />}
        </div>
      </div>
    </motion.div>
  );
}
