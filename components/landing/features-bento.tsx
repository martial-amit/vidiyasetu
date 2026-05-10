"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarCheck,
  IndianRupee,
  MessageSquare,
  BookOpen,
  GraduationCap,
  BarChart3,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function FeaturesBento() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="container">
        <SectionHeader
          eyebrow="Features"
          title={
            <>
              Need it all? <span className="text-primary">It&apos;s all here.</span>
            </>
          }
          subtitle="One dashboard, one password, full control. Every feature is mobile-first — easy enough to use over a cup of chai."
        />

        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5 [grid-auto-rows:minmax(0,1fr)]">
          <BentoCard
            className="md:col-span-2 md:row-span-2 lg:min-h-[420px]"
            icon={<CalendarCheck />}
            title="Attendance"
            hindi="taking roll, instantly"
            highlight="30 seconds"
            tagline="One-tap class-wise attendance, automatic WhatsApp absent alerts to parents."
            visual={<AttendanceVisual />}
            accent="primary"
            featured
          />
          <BentoCard
            icon={<IndianRupee />}
            title="Fees Management"
            hindi="collect fees, automatically"
            tagline="Razorpay/UPI links, due reminders, defaulter list — all on WhatsApp."
            visual={<FeesVisual />}
            accent="emerald"
          />
          <BentoCard
            icon={<MessageSquare />}
            title="WhatsApp First"
            hindi="parents on WhatsApp"
            tagline="Bilingual templates. No app download needed."
            visual={<WhatsAppVisual />}
            accent="green"
          />
          <BentoCard
            icon={<BookOpen />}
            title="Homework"
            hindi="homework, made easy"
            tagline="Drop a photo, pick the class, send to parents — done."
            visual={<HomeworkVisual />}
            accent="violet"
          />
          <BentoCard
            icon={<GraduationCap />}
            title="Results"
            hindi="report cards in one click"
            tagline="Import marks from Excel. Branded PDFs generated automatically."
            visual={<ResultsVisual />}
            accent="amber"
          />
          <BentoCard
            className="md:col-span-2"
            icon={<BarChart3 />}
            title="Reports & Insights"
            hindi="decisions backed by data"
            tagline="Class-wise trends, fee defaulters, attendance dips — at a glance."
            visual={<ReportsVisual />}
            accent="primary"
          />
        </div>
      </div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-15%" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "mx-auto max-w-3xl",
        align === "center" ? "text-center" : "text-left"
      )}
    >
      <span className="inline-flex items-center gap-2 rounded-full border bg-secondary/60 px-3 py-1 text-xs font-medium text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        {eyebrow}
      </span>
      <h2 className="mt-5 text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-5 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

function BentoCard({
  className,
  icon,
  title,
  hindi,
  tagline,
  visual,
  highlight,
  accent,
  featured,
}: {
  className?: string;
  icon: React.ReactNode;
  title: string;
  hindi: string;
  tagline: string;
  visual: React.ReactNode;
  highlight?: string;
  accent: "primary" | "emerald" | "green" | "violet" | "amber";
  featured?: boolean;
}) {
  const reduced = useReducedMotion();
  const accentMap: Record<string, string> = {
    primary: "from-primary/12 to-primary/2 text-primary",
    emerald: "from-emerald-500/12 to-emerald-500/2 text-emerald-600",
    green: "from-emerald-400/15 to-emerald-400/2 text-emerald-600",
    violet: "from-violet-500/12 to-violet-500/2 text-violet-600",
    amber: "from-amber-500/14 to-amber-500/2 text-amber-600",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      whileHover={reduced ? {} : { y: -4 }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-6 shadow-soft-sm transition-shadow hover:shadow-soft",
        className
      )}
      data-cursor="hover"
    >
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 -z-10 h-44 bg-gradient-to-b opacity-90",
          accentMap[accent]
        )}
      />

      <div className="flex items-center justify-between">
        <span
          className={cn(
            "grid size-10 place-items-center rounded-xl bg-background/70 ring-1 ring-border/60 backdrop-blur",
            accentMap[accent].split(" ").pop()
          )}
        >
          <span className="[&>svg]:size-5">{icon}</span>
        </span>
        {highlight && (
          <span className="rounded-full bg-foreground/8 px-2.5 py-1 text-[11px] font-semibold tracking-wide">
            {highlight}
          </span>
        )}
      </div>

      <div className="mt-6">
        <div className={cn("text-xl font-semibold tracking-tight", featured && "text-2xl sm:text-3xl")}>
          {title}
        </div>
        <div className="mt-0.5 text-xs text-muted-foreground">— {hindi}</div>
        <p className={cn("mt-2 max-w-md text-sm text-muted-foreground", featured && "sm:text-base")}>
          {tagline}
        </p>
      </div>

      <div className="mt-6 flex-1">{visual}</div>
    </motion.div>
  );
}

/* ----- Feature visuals ----- */

function AttendanceVisual() {
  const students = [
    { name: "Aarav S.", roll: "01", present: true },
    { name: "Diya P.", roll: "02", present: true },
    { name: "Kabir M.", roll: "03", present: false },
    { name: "Saanvi R.", roll: "04", present: true },
    { name: "Ishaan K.", roll: "05", present: true },
  ];

  return (
    <div className="rounded-xl border bg-background/80 p-3 backdrop-blur">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-xs font-medium">Class 6-A · 8 Jan</div>
        <span className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
          4/5 present
        </span>
      </div>
      <div className="space-y-1.5">
        {students.map((s, i) => (
          <motion.div
            key={s.roll}
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center justify-between rounded-md border bg-background px-2.5 py-1.5"
          >
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-md bg-secondary text-[10px] font-medium">
                {s.roll}
              </span>
              <span className="text-xs">{s.name}</span>
            </div>
            <span
              className={cn(
                "inline-flex size-5 items-center justify-center rounded-md text-[10px] font-bold",
                s.present
                  ? "bg-success text-success-foreground"
                  : "bg-rose-500/15 text-rose-600"
              )}
            >
              {s.present ? <Check className="size-3.5" /> : "A"}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function FeesVisual() {
  return (
    <div className="rounded-xl border bg-background/80 p-3">
      <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        Jan 2026 collection
      </div>
      <div className="mt-1 text-2xl font-semibold leading-none">₹4,28,500</div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: "82%" }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600"
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
        <span>82% collected</span>
        <span>₹93k pending</span>
      </div>
    </div>
  );
}

function WhatsAppVisual() {
  return (
    <div className="rounded-xl border bg-emerald-50 p-3">
      <div className="space-y-1.5">
        <div className="rounded-2xl rounded-tl-sm bg-white px-2.5 py-1.5 text-[11px] shadow-soft-sm">
          📚 Class 6-A homework: Chapter 4, Q1–8
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="ml-auto w-fit rounded-2xl rounded-br-sm bg-emerald-500 px-2.5 py-1.5 text-[11px] text-white"
        >
          Got it 👍
        </motion.div>
      </div>
    </div>
  );
}

function HomeworkVisual() {
  return (
    <div className="rounded-xl border bg-background/80 p-3">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>This week</span>
        <span className="text-violet-600">14 assigned</span>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1">
        {[0.4, 0.7, 0.9, 0.5, 0.8, 0.3, 0.6].map((v, i) => (
          <motion.div
            key={i}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            style={{ height: `${v * 48}px`, transformOrigin: "bottom" }}
            className="rounded-sm bg-violet-500/70"
          />
        ))}
      </div>
    </div>
  );
}

function ResultsVisual() {
  return (
    <div className="rounded-xl border bg-background/80 p-3">
      <div className="flex items-center gap-2">
        <div className="grid size-8 place-items-center rounded-md bg-amber-100 text-amber-700">
          <GraduationCap className="size-4" />
        </div>
        <div>
          <div className="text-[11px] font-medium">Final Term Report</div>
          <div className="text-[10px] text-muted-foreground">Aarav Sharma · Class 6-A</div>
        </div>
        <div className="ml-auto text-right">
          <div className="text-base font-semibold leading-none">A+</div>
          <div className="text-[10px] text-muted-foreground">87.4%</div>
        </div>
      </div>
    </div>
  );
}

function ReportsVisual() {
  const bars = [40, 55, 48, 70, 62, 80, 92];
  return (
    <div className="flex h-32 items-end gap-2 rounded-xl border bg-background/80 p-3">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 rounded-md bg-gradient-to-t from-primary/80 to-primary/30"
        />
      ))}
    </div>
  );
}
