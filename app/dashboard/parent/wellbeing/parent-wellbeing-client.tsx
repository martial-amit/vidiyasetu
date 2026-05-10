"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/components/ui/toast";
import { HelplineStrip } from "@/components/wellbeing/helpline-strip";
import { cn } from "@/lib/utils";
import { MOOD_OPTIONS, type MoodEntry, type MoodLevel, REPORT_CATEGORIES, type ReportCategory } from "@/lib/wellbeing-store";
import type { ResourceArticle } from "@/lib/wellbeing-store";
import { logMoodCheckIn, submitReport } from "@/app/actions/wellbeing";

interface Props {
  child: {
    id: string;
    name: string;
    classId: string | null;
    className: string | null;
    avatarUrl: string | null;
    grade: number;
  };
  recentEntries: MoodEntry[];
  resources: ResourceArticle[];
  parentResources: ResourceArticle[];
}

export function ParentWellbeingClient({ child, recentEntries, resources, parentResources }: Props) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const todaysCheckIn = recentEntries.find((e) => e.createdAt.slice(0, 10) === todayIso);
  const [entries, setEntries] = React.useState(recentEntries);
  const [done, setDone] = React.useState(!!todaysCheckIn);

  async function checkIn(level: MoodLevel, note?: string) {
    const opt = MOOD_OPTIONS.find((m) => m.level === level)!;
    try {
      const entry = await logMoodCheckIn({
        studentId: child.id,
        studentName: child.name,
        classId: child.classId,
        className: child.className,
        level,
        note,
      });
      setEntries((prev) => [entry, ...prev]);
      setDone(true);
      toast.success(level <= 2 ? `Thank you for sharing — ${opt.hint}` : `Logged · ${opt.label}`, {
        duration: 6000,
      });
    } catch {
      toast.error("Couldn't save — try again.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wellbeing"
        subtitle={`A safe space for ${child.name.split(" ")[0]} to share how they're feeling.`}
      />

      <HelplineStrip />

      {/* Today's check-in */}
      <section className="overflow-hidden rounded-3xl border bg-card shadow-soft-md">
        <div className="flex items-center gap-3 border-b bg-secondary/20 px-5 py-3">
          <Avatar className="size-9 border">
            {child.avatarUrl && <AvatarImage src={child.avatarUrl} alt="" />}
            <AvatarFallback className="text-[10px]">{child.name[0]}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">{child.name}</div>
            <div className="text-[11px] text-muted-foreground">{child.className}</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
            <Lock className="size-3" />
            Counselor only
          </span>
        </div>

        <div className="p-5">
          <h2 className="text-base font-semibold">How is {child.name.split(" ")[0]} feeling today?</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Tap an emoji. Only the school counselor can see individual entries.
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {MOOD_OPTIONS.map((opt) => (
              <MoodButton
                key={opt.level}
                opt={opt}
                disabled={done}
                onClick={() => checkIn(opt.level)}
              />
            ))}
          </div>

          <AnimatePresence>
            {done && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 flex items-center gap-2 rounded-xl border-2 border-emerald-500/30 bg-emerald-500/5 p-3 text-emerald-700"
              >
                <CheckCircle2 className="size-5" />
                <span className="text-sm font-medium">Logged for today. Thanks for checking in.</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 14-day mini history (parent sees their own child only) */}
      {entries.length > 0 && (
        <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <Heart className="size-4 text-rose-500" /> Last 14 days
            </h2>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">private to family</span>
          </div>
          <div className="mt-3 flex items-end gap-1 overflow-x-auto pb-1">
            {Array.from({ length: 14 }).map((_, i) => {
              const date = new Date();
              date.setHours(0, 0, 0, 0);
              date.setDate(date.getDate() - (13 - i));
              const iso = date.toISOString().slice(0, 10);
              const e = entries.find((x) => x.createdAt.slice(0, 10) === iso);
              const opt = e ? MOOD_OPTIONS.find((m) => m.level === e.level) : null;
              return (
                <motion.div
                  key={iso}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.025 }}
                  className="flex min-w-[42px] flex-1 flex-col items-center gap-1"
                >
                  <div
                    className={cn(
                      "grid h-12 w-full place-items-center rounded-lg border text-2xl",
                      opt
                        ? opt.level <= 2
                          ? "border-rose-500/30 bg-rose-500/10"
                          : opt.level === 3
                            ? "border-amber-500/30 bg-amber-500/10"
                            : "border-emerald-500/30 bg-emerald-500/10"
                        : "border-dashed border-foreground/10 bg-secondary/20 text-muted-foreground/40"
                    )}
                  >
                    {opt ? opt.emoji : "·"}
                  </div>
                  <span className="text-[9px] tabular-nums text-muted-foreground">
                    {date.getDate()}/{date.getMonth() + 1}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* Anonymous report */}
      <AnonymousReportSection grade={child.grade} />

      {/* Resources */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <BookOpen className="size-4 text-blue-500" /> Reading for {child.name.split(" ")[0]}
        </h2>
        <ul className="mt-3 space-y-2">
          {resources.map((r) => (
            <ResourceCard key={r.id} article={r} />
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <Sparkles className="size-4 text-violet-500" /> For parents
        </h2>
        <ul className="mt-3 space-y-2">
          {parentResources.map((r) => (
            <ResourceCard key={r.id} article={r} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function MoodButton({ opt, disabled, onClick }: { opt: (typeof MOOD_OPTIONS)[number]; disabled: boolean; onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { y: -3, scale: 1.04 } : undefined}
      whileTap={!disabled ? { scale: 0.95 } : undefined}
      className={cn(
        "flex flex-col items-center gap-1.5 rounded-2xl border bg-secondary/30 p-3 transition-all",
        "hover:bg-card disabled:opacity-50"
      )}
    >
      <span className="text-3xl sm:text-4xl">{opt.emoji}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{opt.label}</span>
    </motion.button>
  );
}

function ResourceCard({ article }: { article: ResourceArticle }) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      className="rounded-xl border bg-secondary/20 p-3"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold leading-snug">{article.title}</span>
        <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">{article.estimatedReadMinutes} min</span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{article.body}</p>
    </motion.li>
  );
}

function AnonymousReportSection({ grade }: { grade: number }) {
  const [open, setOpen] = React.useState(false);
  const [category, setCategory] = React.useState<ReportCategory | null>(null);
  const [body, setBody] = React.useState("");
  const [shareGrade, setShareGrade] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  async function send() {
    if (!category) return toast.error("Pick a topic");
    if (!body.trim()) return toast.error("Tell us a little — even a sentence helps.");
    setSubmitting(true);
    try {
      await submitReport({
        category,
        body: body.trim(),
        classNameVoluntary: shareGrade ? `Grade ${grade}` : undefined,
      });
      setSubmitted(true);
      setBody("");
      setCategory(null);
      setShareGrade(false);
    } catch {
      toast.error("Couldn't send — try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 p-5 text-center"
      >
        <CheckCircle2 className="mx-auto size-8 text-emerald-700" />
        <h3 className="mt-2 text-base font-semibold text-emerald-800">Thank you for sharing</h3>
        <p className="mt-1 text-xs text-emerald-700/80">
          Your report has been sent anonymously to the school counselor. They will look into it carefully and confidentially.
        </p>
        <Button variant="ghost" size="sm" onClick={() => { setSubmitted(false); setOpen(false); }} className="mt-3">
          Close
        </Button>
      </motion.section>
    );
  }

  return (
    <section className="rounded-2xl border bg-card shadow-soft-sm">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 p-5 text-left transition-colors hover:bg-secondary/20"
      >
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-700">
          <ShieldCheck className="size-5" />
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold">Tell us anonymously</div>
          <div className="text-[11px] text-muted-foreground">
            Bullying, family stress, exam pressure — anything. Your name is never shared.
          </div>
        </div>
        <ArrowRight className={cn("size-4 transition-transform", open && "rotate-90")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t"
          >
            <div className="space-y-3 p-5">
              <div>
                <Label className="text-xs">What&apos;s it about?</Label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(Object.keys(REPORT_CATEGORIES) as ReportCategory[]).map((c) => {
                    const def = REPORT_CATEGORIES[c];
                    const active = category === c;
                    return (
                      <button
                        key={c}
                        onClick={() => setCategory(c)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                          active ? def.tone : "bg-secondary/30 text-muted-foreground hover:bg-secondary"
                        )}
                      >
                        <span className="mr-1">{def.emoji}</span>
                        {def.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="text-xs">Share more (in your own words)</Label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={5}
                  placeholder="You can write in English or Hindi. Take your time…"
                  className="mt-1.5 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={shareGrade}
                  onChange={(e) => setShareGrade(e.target.checked)}
                  className="size-3.5 cursor-pointer"
                />
                Share my grade ({grade}) so the counselor knows where to look — only your grade, never your name.
              </label>

              <div className="flex items-center gap-2">
                <Button onClick={send} disabled={submitting || !category || !body.trim()} size="sm" className="gap-1.5">
                  <ShieldCheck className="size-3.5" />
                  {submitting ? "Sending…" : "Send anonymously"}
                </Button>
                <span className="text-[10px] text-muted-foreground">
                  No name, no phone, no IP saved.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
