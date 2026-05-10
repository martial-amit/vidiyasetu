"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    title: "Welcome to your school OS 🙏",
    body: "Saarthi me 200+ schools ka data run hota hai. Aapka school bhi 5 minute me set up ho jayega.",
  },
  {
    title: "Students sabse pehle",
    body: "Sidebar me Students pe jaaiye — ek tap me add karein, ya bulk Excel import se 100 students 30 second me.",
  },
  {
    title: "Attendance · daily 30 second",
    body: "Class chip pe tap, default sab present, jo absent hain unhe tap kar do. Ho gaya. WhatsApp parents tak.",
  },
  {
    title: "Fees · cash + UPI + Razorpay",
    body: "Fee structure ek baar setup, har month auto-generate. Razorpay link parents ko WhatsApp pe automatically.",
  },
  {
    title: "Communications",
    body: "Auto-triggers (absent alert, fee due, result published) ON hain by default. Quiet hours respect kare.",
  },
  {
    title: "Settings · school profile, branding",
    body: "Logo upload kar lo, primary color set kar do — receipts aur report cards me reflect hoga.",
  },
  {
    title: "All set! 🎉",
    body: "Help page (top-right) pe FAQs + WhatsApp support hai. Koi bhi sawaal — seedha message karo.",
  },
];

const STORAGE_KEY = "saarthi.tour.dismissed";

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
