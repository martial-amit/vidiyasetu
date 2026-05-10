"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { StepSchool } from "./steps/step-school";
import { StepContact } from "./steps/step-contact";
import { StepBranding } from "./steps/step-branding";
import { StepReview } from "./steps/step-review";

// ----- Schemas (per step) ------------------------------------------------

export const schoolStepSchema = z.object({
  schoolName: z.string().min(2, "School ka naam zaroori hai"),
  type: z.enum(["SCHOOL", "COLLEGE"]),
  board: z.enum(["CBSE", "ICSE", "STATE", "IB", "CAMBRIDGE", "NIOS", "OTHER"]),
  city: z.string().min(2, "City likhiye"),
});

export const contactStepSchema = z.object({
  principalName: z.string().min(2, "Principal/admin ka naam"),
  email: z.string().email("Sahi email daaliye"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "10-digit Indian mobile"),
  address: z.string().min(5, "Address chahiye"),
});

export const brandingStepSchema = z.object({
  logoDataUrl: z.string().optional(),
  primaryColor: z.string().regex(/^#([0-9a-f]{6})$/i, "Color hex chahiye"),
});

export type SchoolStepValues = z.infer<typeof schoolStepSchema>;
export type ContactStepValues = z.infer<typeof contactStepSchema>;
export type BrandingStepValues = z.infer<typeof brandingStepSchema>;

export type OnboardingState = {
  school: SchoolStepValues;
  contact: ContactStepValues;
  branding: BrandingStepValues;
};

const initial: OnboardingState = {
  school: { schoolName: "", type: "SCHOOL", board: "CBSE", city: "" },
  contact: { principalName: "", email: "", phone: "", address: "" },
  branding: { logoDataUrl: undefined, primaryColor: "#2563EB" },
};

const STEPS = [
  { key: "school", label: "Aapka school", caption: "Basic info" },
  { key: "contact", label: "Contact details", caption: "Admin & address" },
  { key: "branding", label: "Logo & branding", caption: "Identity" },
  { key: "review", label: "Almost done!", caption: "Review & confirm" },
] as const;

// ----- Flow root ---------------------------------------------------------

export function OnboardingFlow() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [stepIdx, setStepIdx] = React.useState(0);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [state, setState] = React.useState<OnboardingState>(initial);
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const progress = ((stepIdx + (done ? 1 : 0)) / STEPS.length) * 100;

  function next() {
    setDirection(1);
    setStepIdx((i) => Math.min(i + 1, STEPS.length - 1));
  }
  function back() {
    setDirection(-1);
    setStepIdx((i) => Math.max(i - 1, 0));
  }

  async function submit() {
    setSubmitting(true);
    // TODO(prod): POST to /api/onboarding to create School row, link Clerk
    // metadata (publicMetadata.schoolId, role=SCHOOL_ADMIN), create
    // Subscription (TRIAL), then redirect.
    await new Promise((r) => setTimeout(r, 1100));
    setSubmitting(false);
    setDone(true);
    toast.success("School created!", { description: "Aapka dashboard ready hai." });
    setTimeout(() => router.push("/dashboard"), 1600);
  }

  return (
    <div className="relative min-h-dvh">
      {/* aurora bg */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-60" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-fade-y opacity-40" />

      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 pt-6 sm:px-8">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-primary to-blue-700 text-white shadow-glow">
            <svg viewBox="0 0 24 24" className="size-4" fill="none">
              <path d="M4 8 L12 4 L20 8 L20 16 L12 20 L4 16 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M8 11.5 L12 13.5 L16 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-base font-semibold tracking-tight">Saarthi · Setup</span>
        </div>
        <div className="text-xs font-medium tabular-nums text-muted-foreground">
          Step {Math.min(stepIdx + 1, STEPS.length)}/{STEPS.length}
        </div>
      </header>

      <ProgressBar value={progress} />

      <main className="relative mx-auto max-w-3xl px-4 pb-24 pt-8 sm:px-8">
        <Steps active={stepIdx} />

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={stepIdx}
            custom={direction}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 60 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8"
          >
            {stepIdx === 0 && (
              <StepSchool
                value={state.school}
                onValid={(v) => {
                  setState((s) => ({ ...s, school: v }));
                  next();
                }}
              />
            )}
            {stepIdx === 1 && (
              <StepContact
                value={state.contact}
                onValid={(v) => {
                  setState((s) => ({ ...s, contact: v }));
                  next();
                }}
                onBack={back}
              />
            )}
            {stepIdx === 2 && (
              <StepBranding
                value={state.branding}
                onValid={(v) => {
                  setState((s) => ({ ...s, branding: v }));
                  next();
                }}
                onBack={back}
              />
            )}
            {stepIdx === 3 && (
              <StepReview
                state={state}
                onBack={back}
                onSubmit={submit}
                submitting={submitting}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>{done && <SuccessOverlay />}</AnimatePresence>
    </div>
  );
}

// ----- UI bits -----------------------------------------------------------

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="mx-auto mt-4 max-w-3xl px-4 sm:px-8">
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary to-blue-500"
          initial={false}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}

function Steps({ active }: { active: number }) {
  return (
    <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STEPS.map((s, i) => {
        const status: "done" | "current" | "todo" = i < active ? "done" : i === active ? "current" : "todo";
        return (
          <li key={s.key} className="relative">
            <motion.div
              initial={false}
              animate={{
                backgroundColor:
                  status === "done"
                    ? "hsl(var(--primary))"
                    : status === "current"
                    ? "hsl(var(--background))"
                    : "hsl(var(--secondary))",
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-shadow",
                status === "current" && "border-primary/50 shadow-soft",
                status === "todo" && "border-transparent",
                status === "done" && "border-primary/0"
              )}
            >
              <motion.span
                initial={false}
                animate={{
                  backgroundColor:
                    status === "done"
                      ? "white"
                      : status === "current"
                      ? "hsl(var(--primary))"
                      : "hsl(var(--muted))",
                  color: status === "done" ? "hsl(var(--primary))" : "white",
                }}
                className={cn(
                  "grid size-7 place-items-center rounded-full text-xs font-semibold",
                  status === "todo" && "text-muted-foreground"
                )}
              >
                {status === "done" ? <Check className="size-3.5" /> : i + 1}
              </motion.span>
              <div className="min-w-0">
                <div
                  className={cn(
                    "truncate text-xs font-medium leading-tight sm:text-sm",
                    status === "done" ? "text-primary-foreground" : "text-foreground"
                  )}
                >
                  {s.label}
                </div>
                <div
                  className={cn(
                    "hidden truncate text-[11px] leading-tight sm:block",
                    status === "done" ? "text-primary-foreground/70" : "text-muted-foreground"
                  )}
                >
                  {s.caption}
                </div>
              </div>
            </motion.div>
          </li>
        );
      })}
    </ol>
  );
}

export function StepNav({
  primary,
  primaryDisabled,
  primaryLoading,
  primaryLabel = "Continue",
  onBack,
  finalStep,
}: {
  primary?: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  primaryLabel?: React.ReactNode;
  onBack?: () => void;
  finalStep?: boolean;
}) {
  return (
    <div className="mt-8 flex items-center justify-between gap-3">
      <Button
        variant="ghost"
        size="lg"
        type="button"
        onClick={onBack}
        disabled={!onBack || primaryLoading}
        className={cn(!onBack && "invisible")}
      >
        <ArrowLeft className="size-4" /> Back
      </Button>
      <Button
        type={primary ? "submit" : "submit"}
        size="lg"
        variant="glow"
        className="rounded-xl"
        disabled={primaryDisabled || primaryLoading}
      >
        <AnimatePresence mode="wait" initial={false}>
          {primaryLoading ? (
            <motion.span
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-2"
            >
              <Loader2 className="size-4 animate-spin" />
              {finalStep ? "Creating school..." : "Saving..."}
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-2"
            >
              {finalStep ? (
                <>
                  <Sparkles className="size-4" /> {primaryLabel}
                </>
              ) : (
                <>
                  {primaryLabel} <ArrowRight className="size-4" />
                </>
              )}
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
    </div>
  );
}

// ----- Success overlay (checkmark draw + confetti) -----------------------

function SuccessOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-center bg-background/80 backdrop-blur-md"
    >
      <Confetti />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative mx-6 max-w-md rounded-3xl border bg-card p-10 text-center shadow-soft-lg"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
          className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-glow"
        >
          <DrawnCheck />
        </motion.div>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight">School ready hai! 🎉</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Aapka dashboard 1 second me khulega. Pehle, ek quick tour le lijiye.
        </p>
      </motion.div>
    </motion.div>
  );
}

function DrawnCheck() {
  return (
    <svg viewBox="0 0 52 52" className="size-10">
      <motion.path
        d="M14 27 L23 36 L40 18"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      />
    </svg>
  );
}

function Confetti() {
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 60 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.8 + Math.random() * 1.5,
        rotate: Math.random() * 720,
        color: ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#06B6D4"][i % 6]!,
      })),
    []
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: 720, rotate: p.rotate, opacity: [0, 1, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeOut" }}
          style={{ left: `${p.left}%`, backgroundColor: p.color }}
          className="absolute top-0 h-3 w-1.5 rounded-sm"
        />
      ))}
    </div>
  );
}
