"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextUnderline } from "@/components/animations";
import { DashboardMockup } from "./dashboard-mockup";
import { TrustBar } from "./trust-bar";

export function Hero() {
  const reduced = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden pt-28 sm:pt-36 lg:pt-44">
      {/* aurora background */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-fade-y opacity-60" />
      {/* slow drifting gradient orbs */}
      {!reduced && (
        <>
          <motion.div
            aria-hidden
            className="absolute -top-32 left-1/2 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]"
            animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.85, 0.6] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="absolute -right-24 top-40 -z-10 h-[300px] w-[300px] rounded-full bg-violet-500/15 blur-[100px]"
            animate={{ y: [0, 24, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      )}

      <div className="container relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Copy column */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
            >
              <Sparkles className="size-3.5" />
              India&apos;s own school OS
              <span className="h-1 w-1 rounded-full bg-primary/40" />
              v1.0 launching soon
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
              }}
              className="mt-6 text-balance text-[2.5rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.25rem]"
            >
              {["Running", "a", "school", "is", "now"].map((w, i) => (
                <motion.span
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
                    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
                  }}
                  className="mr-[0.25em] inline-block"
                >
                  {w}
                </motion.span>
              ))}
              <motion.span
                variants={{
                  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
                  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
                }}
                className="inline-block"
              >
                <TextUnderline color="hsl(217 91% 60%)" delay={0.9} duration={1.1}>
                  simple
                </TextUnderline>
              </motion.span>
              <motion.span
                variants={{
                  hidden: { opacity: 0, y: 24 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
                }}
                className="ml-[0.2em] inline-block"
              >
                .
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-6 max-w-xl text-balance text-base text-muted-foreground sm:text-lg lg:mx-0"
            >
              Attendance, fees, homework, results — all in one place, as easy as WhatsApp.
              Trusted by 200+ schools across tier-2 and tier-3 cities.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start"
            >
              <Button asChild size="xl" variant="glow" className="group rounded-full">
                <Link href="#demo">
                  Book a free demo
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline" className="group rounded-full">
                <Link href="#video">
                  <span className="grid size-7 place-items-center rounded-full bg-foreground/8 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Play className="size-3 fill-current" />
                  </span>
                  Watch video
                  <span className="text-xs text-muted-foreground">2 min</span>
                </Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
              className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground lg:justify-start"
            >
              <span className="inline-flex items-center gap-1.5">
                <Dot className="bg-success" />
                Free for first 3 months
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Dot className="bg-primary" />
                Hindi + English UI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Dot className="bg-amber-500" />
                Setup in 24 hours
              </span>
            </motion.div>
          </div>

          {/* Mockup column */}
          <motion.div
            initial={{ opacity: 0, y: 32, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-xl lg:max-w-none"
          >
            {!reduced ? (
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                <DashboardMockup />
              </motion.div>
            ) : (
              <DashboardMockup />
            )}
          </motion.div>
        </div>

        <div className="mt-20 sm:mt-24">
          <TrustBar />
        </div>
      </div>
    </section>
  );
}

function Dot({ className }: { className?: string }) {
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${className}`} />;
}
