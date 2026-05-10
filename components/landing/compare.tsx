"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock4, AlertTriangle, BookX, MessageSquareOff, FileWarning, IndianRupee, Zap, ShieldCheck, MessageCircle, FileCheck2, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./features-bento";

const before = [
  { icon: Clock4, title: "Roz 30 min attendance register", sub: "Pen, paper, finger crossing." },
  { icon: AlertTriangle, title: "Late fees defaulter list", sub: "Excel sheet jo kabhi update nahi hoti." },
  { icon: MessageSquareOff, title: "Parents ko 50 phone calls", sub: "Aadhi calls miss ho jaati hain." },
  { icon: BookX, title: "Homework note book me", sub: "Bachcha bhool jaata hai, parent ko pata nahi." },
  { icon: FileWarning, title: "Result card hand-written", sub: "Galtiyan, rewrites, late distribution." },
  { icon: IndianRupee, title: "Fees cash + cheque", sub: "Reconciliation horror story." },
];

const after = [
  { icon: Zap, title: "30 second me ho gaya", sub: "Tap, tap, done. Excel auto-export." },
  { icon: ShieldCheck, title: "Defaulter list real-time", sub: "Auto-reminder WhatsApp pe har Monday." },
  { icon: MessageCircle, title: "Parents ko ek click pe msg", sub: "Bilingual templates, delivery proof." },
  { icon: BookX, title: "Homework photo + notification", sub: "Parents ko 7 baje aaya hai message." },
  { icon: FileCheck2, title: "Result PDF, branded, instant", sub: "Excel se import → 200 PDFs in 1 min." },
  { icon: BadgeCheck, title: "UPI / Razorpay / Cash — all in one", sub: "Receipt auto-generate, GST ready." },
];

export function CompareSection() {
  const [view, setView] = React.useState<"before" | "after">("before");

  return (
    <section id="compare" className="relative py-24 sm:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-fade-y opacity-40" />
      <div className="container">
        <SectionHeader
          eyebrow="Pehle vs Saarthi ke baad"
          title={
            <>
              Roz ki tension. <span className="text-primary">Ab khatam.</span>
            </>
          }
          subtitle="Toggle dabaiye aur dekhiye kya badalta hai. Real schools ne yehi feedback diya hai."
        />

        <div className="mx-auto mt-10 max-w-3xl">
          <div className="mx-auto inline-flex w-full max-w-md rounded-full border bg-background p-1 shadow-soft-sm">
            {(
              [
                { v: "before", label: "Pehle (Manual)", emoji: "😩" },
                { v: "after", label: "Saarthi ke baad", emoji: "✨" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.v}
                onClick={() => setView(opt.v)}
                aria-pressed={view === opt.v}
                className="relative flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors"
              >
                {view === opt.v && (
                  <motion.span
                    layoutId="compare-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className={cn(
                      "absolute inset-0 -z-10 rounded-full",
                      opt.v === "before" ? "bg-rose-500/12" : "bg-primary"
                    )}
                  />
                )}
                <span>{opt.emoji}</span>
                <span className={view === opt.v && opt.v === "after" ? "text-primary-foreground" : ""}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto mt-10 max-w-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {(view === "before" ? before : after).map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={cn(
                      "rounded-xl border bg-card p-4",
                      view === "before"
                        ? "border-rose-200/60 bg-rose-50/50 dark:bg-rose-950/10"
                        : "border-emerald-200/60 bg-emerald-50/40 dark:bg-emerald-950/10"
                    )}
                  >
                    <div
                      className={cn(
                        "inline-flex size-9 items-center justify-center rounded-lg",
                        view === "before"
                          ? "bg-rose-500/12 text-rose-600"
                          : "bg-emerald-500/12 text-emerald-600"
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="mt-3 text-sm font-semibold leading-tight">{item.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{item.sub}</div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
