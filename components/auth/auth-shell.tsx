"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  switcher: React.ReactNode;
}

export function AuthShell({ title, subtitle, children, switcher }: AuthShellProps) {
  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-background">
      <div className="grid min-h-dvh w-full grid-cols-1 lg:grid-cols-[minmax(0,560px)_1fr]">
        {/* Form column */}
        <section className="relative z-10 flex flex-col px-6 py-8 sm:px-10 lg:px-12">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Home
            </Link>
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-primary to-blue-700 text-white shadow-glow">
                <svg viewBox="0 0 24 24" className="size-4" fill="none">
                  <path d="M4 8 L12 4 L20 8 L20 16 L12 20 L4 16 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M8 11.5 L12 13.5 L16 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
              <span className="text-base font-semibold tracking-tight">Saarthi</span>
            </Link>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
            <motion.div
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 max-w-sm text-balance text-base text-muted-foreground">
                {subtitle}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8"
            >
              {children}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-8 text-sm text-muted-foreground"
            >
              {switcher}
            </motion.div>
          </div>

          <div className="mx-auto w-full max-w-md text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} Saarthi · </span>
            <Link href="#" className="hover:text-foreground">
              Privacy
            </Link>{" "}
            ·{" "}
            <Link href="#" className="hover:text-foreground">
              Terms
            </Link>
          </div>
        </section>

        {/* Illustration column */}
        <section className="relative hidden overflow-hidden lg:block">
          <SchoolScene />
        </section>
      </div>
    </main>
  );
}

function SchoolScene() {
  const reduced = useReducedMotion();
  return (
    <div className="absolute inset-0">
      {/* gradient backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-blue-600 to-indigo-700" />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.35),transparent_55%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(circle at center, black 50%, transparent 80%)",
        }}
      />

      {/* floating orbs */}
      {!reduced && (
        <>
          <motion.div
            aria-hidden
            className="absolute -top-12 right-12 h-72 w-72 rounded-full bg-white/15 blur-3xl"
            animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.85, 0.6] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="absolute -bottom-20 left-10 h-72 w-72 rounded-full bg-violet-400/40 blur-3xl"
            animate={{ y: [0, -16, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      )}

      {/* card stack */}
      <div className="relative z-10 flex h-full items-center justify-center p-12">
        <div className="grid w-full max-w-md gap-4">
          {/* WhatsApp-style absent alert */}
          <FloatingCard delay={0.3} y={4}>
            <div className="flex items-start gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-emerald-500 text-white">
                <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.115.553 4.103 1.522 5.832L0 24l6.335-1.659C8.045 23.4 9.97 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-foreground">Saarthi · WhatsApp</div>
                <div className="mt-0.5 text-[13px] leading-snug text-foreground/85">
                  Namaste Sharma ji! Aapke beta Aarav aaj school nahi aaye. Kya sab theek hai?
                </div>
                <div className="mt-2 text-[10px] uppercase tracking-wider text-emerald-600">Delivered · just now</div>
              </div>
            </div>
          </FloatingCard>

          {/* Attendance pill */}
          <FloatingCard delay={0.5} y={-4} className="ml-auto w-fit">
            <div className="flex items-center gap-2 px-1">
              <span className="grid size-7 place-items-center rounded-full bg-success/15 text-success">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <div className="text-xs font-semibold">Attendance done</div>
                <div className="text-[11px] text-muted-foreground">Class 10-A · 38/40 · 32 sec</div>
              </div>
            </div>
          </FloatingCard>

          {/* Stats row */}
          <FloatingCard delay={0.7} y={6}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Aaj ka collection
                </div>
                <div className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums">
                  ₹42,500
                </div>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
                  +18% vs kal
                </span>
              </div>
            </div>
            <div className="mt-3 flex h-10 items-end gap-1">
              {[40, 65, 50, 78, 70, 90, 95].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ duration: 0.8, delay: 1 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 rounded-sm bg-gradient-to-t from-primary/80 to-primary"
                />
              ))}
            </div>
          </FloatingCard>

          {/* small chips */}
          <div className="flex flex-wrap gap-2">
            {[
              { i: <Zap className="size-3.5" />, t: "30 sec attendance" },
              { i: <Sparkles className="size-3.5" />, t: "Hindi + English" },
              { i: <ShieldCheck className="size-3.5" />, t: "Bank-level secure" },
            ].map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.3 + i * 0.1 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-xs font-medium text-white backdrop-blur"
              >
                {c.i} {c.t}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* attribution */}
      <div className="absolute bottom-6 left-6 right-6 z-10 text-balance text-xs text-white/70">
        “Saarthi ne hamare school ka roz ka 3 ghante bachaya.”
        <span className="ml-1 text-white/55">— Ramesh Yadav, Principal</span>
      </div>
    </div>
  );
}

function FloatingCard({
  children,
  delay = 0,
  y = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "rounded-2xl border border-white/40 bg-white/95 p-4 shadow-soft-lg backdrop-blur-xl",
        className
      )}
    >
      {!reduced ? (
        <motion.div
          animate={{ y: [0, y, 0] }}
          transition={{ duration: 5 + Math.abs(y) * 0.5, repeat: Infinity, ease: "easeInOut" }}
        >
          {children}
        </motion.div>
      ) : (
        children
      )}
    </motion.div>
  );
}
