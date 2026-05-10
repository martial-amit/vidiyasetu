"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bug, Loader2, Lightbulb, MessageSquare, Send, Sparkles, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type Mode = "menu" | "nps" | "bug" | "feature" | "thanks";

interface NPSPayload {
  type: "nps";
  score: number;
  comment: string;
  page: string;
}
interface BugPayload {
  type: "bug";
  title: string;
  steps: string;
  page: string;
  userAgent: string;
}
interface FeaturePayload {
  type: "feature";
  title: string;
  why: string;
  page: string;
}

type FeedbackPayload = NPSPayload | BugPayload | FeaturePayload;

/**
 * In-app feedback widget — opens from a header pill. Three modes:
 *   - NPS (0-10 + optional comment)
 *   - Bug report (title + steps to reproduce + auto-captured user-agent)
 *   - Feature request (title + why)
 *
 * Submits via fetch to /api/feedback (TODO: wire to a backend table or to
 * Linear/Notion). For now we just toast + log so the demo flow works.
 */
export function FeedbackButton({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState<Mode>("menu");
  const [submitting, setSubmitting] = React.useState(false);

  function reset() {
    setMode("menu");
    setSubmitting(false);
  }

  async function submit(payload: FeedbackPayload) {
    setSubmitting(true);
    try {
      // TODO(prod): POST to /api/feedback persisting to DB or Linear/Notion.
      console.log("[feedback]", payload);
      await new Promise((r) => setTimeout(r, 600));
      setMode("thanks");
      toast.success("Thanks for the feedback 🙏", { description: "We'll review and get back to you." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          setMode("menu");
        }}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground",
          className
        )}
      >
        <MessageSquare className="size-3.5" /> Feedback
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setOpen(false);
                reset();
              }}
              className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md overflow-hidden rounded-3xl border bg-card shadow-soft-lg sm:inset-auto sm:right-6 sm:top-20"
              role="dialog"
            >
              <div className="flex items-center justify-between border-b px-5 py-4">
                <div>
                  <h3 className="text-sm font-semibold">Share feedback</h3>
                  <p className="text-[11px] text-muted-foreground">Vidiya Setu learns from users like you.</p>
                </div>
                <button
                  onClick={() => {
                    setOpen(false);
                    reset();
                  }}
                  aria-label="Close"
                  className="grid size-8 place-items-center rounded-full hover:bg-secondary"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="p-5">
                <AnimatePresence mode="wait">
                  {mode === "menu" && (
                    <motion.div
                      key="menu"
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.25 }}
                      className="grid gap-2"
                    >
                      <ModeBtn icon={<Star className="size-4" />} title="Quick rating" caption="0-10 NPS · 30 sec" onClick={() => setMode("nps")} />
                      <ModeBtn icon={<Bug className="size-4" />} title="Report a bug" caption="Auto-captures your context" onClick={() => setMode("bug")} />
                      <ModeBtn icon={<Lightbulb className="size-4" />} title="Suggest a feature" caption="Tell us what's missing" onClick={() => setMode("feature")} />
                    </motion.div>
                  )}

                  {mode === "nps" && <NPSForm submitting={submitting} onSubmit={submit} onBack={() => setMode("menu")} />}
                  {mode === "bug" && <BugForm submitting={submitting} onSubmit={submit} onBack={() => setMode("menu")} />}
                  {mode === "feature" && <FeatureForm submitting={submitting} onSubmit={submit} onBack={() => setMode("menu")} />}

                  {mode === "thanks" && (
                    <motion.div key="thanks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid place-items-center py-6 text-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 240, damping: 14 }}
                        className="grid size-14 place-items-center rounded-full bg-emerald-500 text-white shadow-glow"
                      >
                        <Sparkles className="size-6" />
                      </motion.div>
                      <h3 className="mt-4 text-lg font-semibold">Thank you!</h3>
                      <p className="mt-1 text-xs text-muted-foreground">We&apos;ll get back to you within 1 working day.</p>
                      <Button onClick={() => setOpen(false)} variant="outline" size="sm" className="mt-4">
                        Close
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function ModeBtn({ icon, title, caption, onClick }: { icon: React.ReactNode; title: string; caption: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-3 rounded-xl border bg-background p-3 text-left transition-all hover:-translate-y-px hover:border-primary/40 hover:shadow-soft-sm"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">{icon}</span>
      <div className="min-w-0">
        <div className="text-sm font-medium">{title}</div>
        <div className="text-[11px] text-muted-foreground">{caption}</div>
      </div>
    </button>
  );
}

function NPSForm({ submitting, onSubmit, onBack }: { submitting: boolean; onSubmit: (p: NPSPayload) => Promise<void>; onBack: () => void }) {
  const [score, setScore] = React.useState<number | null>(null);
  const [comment, setComment] = React.useState("");
  return (
    <motion.div key="nps" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
      <div className="text-sm font-medium">Would you recommend Vidiya Setu?</div>
      <p className="text-[11px] text-muted-foreground">0 = not at all, 10 = absolutely.</p>
      <div className="mt-4 flex flex-wrap gap-1">
        {Array.from({ length: 11 }).map((_, n) => (
          <button
            key={n}
            onClick={() => setScore(n)}
            className={cn(
              "size-9 rounded-md border text-sm font-semibold tabular-nums transition-colors",
              score === n
                ? n >= 9
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : n >= 7
                  ? "border-amber-500 bg-amber-500 text-white"
                  : "border-rose-500 bg-rose-500 text-white"
                : "border-border bg-background hover:border-primary/40"
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <Input className="mt-4" placeholder="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <div className="mt-4 flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          Back
        </Button>
        <Button
          variant="glow"
          size="sm"
          disabled={score == null || submitting}
          onClick={() =>
            onSubmit({
              type: "nps",
              score: score ?? 0,
              comment,
              page: typeof window !== "undefined" ? window.location.pathname : "",
            })
          }
        >
          {submitting ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
          Submit
        </Button>
      </div>
    </motion.div>
  );
}

function BugForm({ submitting, onSubmit, onBack }: { submitting: boolean; onSubmit: (p: BugPayload) => Promise<void>; onBack: () => void }) {
  const [title, setTitle] = React.useState("");
  const [steps, setSteps] = React.useState("");
  return (
    <motion.div key="bug" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
      <div className="space-y-3">
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Title</label>
          <Input className="mt-1" placeholder="e.g. Attendance save fails on slow 3G" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Steps to reproduce</label>
          <textarea
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            rows={4}
            placeholder="1. Go to /dashboard/teacher/attendance ..."
            className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Your browser and current page are captured automatically.</p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>Back</Button>
        <Button
          variant="glow"
          size="sm"
          disabled={!title || submitting}
          onClick={() =>
            onSubmit({
              type: "bug",
              title,
              steps,
              page: typeof window !== "undefined" ? window.location.pathname : "",
              userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
            })
          }
        >
          {submitting ? <Loader2 className="size-3.5 animate-spin" /> : <Bug className="size-3.5" />}
          Report
        </Button>
      </div>
    </motion.div>
  );
}

function FeatureForm({ submitting, onSubmit, onBack }: { submitting: boolean; onSubmit: (p: FeaturePayload) => Promise<void>; onBack: () => void }) {
  const [title, setTitle] = React.useState("");
  const [why, setWhy] = React.useState("");
  return (
    <motion.div key="feature" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
      <div className="space-y-3">
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Idea</label>
          <Input className="mt-1" placeholder="e.g. Hostel management module" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Why does this matter?</label>
          <textarea
            value={why}
            onChange={(e) => setWhy(e.target.value)}
            rows={4}
            placeholder="What problem does it solve for your school?"
            className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>Back</Button>
        <Button
          variant="glow"
          size="sm"
          disabled={!title || submitting}
          onClick={() =>
            onSubmit({
              type: "feature",
              title,
              why,
              page: typeof window !== "undefined" ? window.location.pathname : "",
            })
          }
        >
          {submitting ? <Loader2 className="size-3.5 animate-spin" /> : <Lightbulb className="size-3.5" />}
          Submit
        </Button>
      </div>
    </motion.div>
  );
}
