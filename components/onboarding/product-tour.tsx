"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    title: "Welcome to your school OS 🙏",
    body: "Vidiya Setu runs 200+ schools. Yours will be set up in 5 minutes.",
  },
  {
    title: "Students first",
    body: "Open Students from the sidebar — add one in a tap, or import 100 students from Excel in 30 seconds.",
  },
  {
    title: "Attendance · 30 seconds a day",
    body: "Tap a class, everyone is marked present by default; tap whoever's absent. Done. Parents get a WhatsApp.",
  },
  {
    title: "Fees · cash + UPI + Razorpay",
    body: "Set up fee structures once, each month auto-generates. Razorpay links go to parents on WhatsApp automatically.",
  },
  {
    title: "Communications",
    body: "Auto-triggers (absent alerts, fee due, results published) are ON by default. They respect quiet hours.",
  },
  {
    title: "Settings · profile, branding",
    body: "Upload your logo, set the primary colour — receipts and report cards pick it up.",
  },
  {
    title: "All set! 🎉",
    body: "The Help page (top-right) has FAQs and WhatsApp support. Any question — just message us.",
  },
];

const STORAGE_KEY = "vidiyasetu.tour.dismissed";

interface Props {
  /** Pass force={true} to override the localStorage dismissal (e.g. from a "Take tour again" button). */
  force?: boolean;
}

export function ProductTour({ force = false }: Props) {
  const [step, setStep] = React.useState(0);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if (force) {
      setOpen(true);
      return;
    }
    try {
      if (localStorage.getItem(STORAGE_KEY) !== "1") setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [force]);

  function close(remember = true) {
    setOpen(false);
    if (remember) {
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
    }
  }

  const isLast = step === STEPS.length - 1;
  const current = STEPS[step]!;
  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="tour"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] grid place-items-end bg-foreground/40 backdrop-blur-sm sm:place-items-center"
          onClick={() => close()}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="w-full max-w-md rounded-t-3xl border-t bg-card p-6 shadow-soft-lg sm:m-4 sm:rounded-3xl sm:border"
          >
            <div className="flex items-start justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="size-3.5" />
                Quick tour · {step + 1}/{STEPS.length}
              </span>
              <button onClick={() => close()} className="grid size-8 place-items-center rounded-full hover:bg-secondary" aria-label="Close tour">
                <X className="size-4" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.35 }}
                className="mt-5"
              >
                <h3 className="text-balance text-xl font-semibold tracking-tight">{current.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{current.body}</p>
              </motion.div>
            </AnimatePresence>

            {/* Progress bar */}
            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-secondary">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary to-blue-500"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            <div className="mt-5 flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={() => close()}>
                Skip tour
              </Button>
              <div className="flex gap-2">
                {step > 0 && (
                  <Button variant="outline" size="sm" onClick={() => setStep((s) => Math.max(0, s - 1))}>
                    Back
                  </Button>
                )}
                <Button
                  variant="glow"
                  size="sm"
                  onClick={() => {
                    if (isLast) close();
                    else setStep((s) => s + 1);
                  }}
                >
                  {isLast ? "Get started" : "Next"} <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
