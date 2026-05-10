"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  IndianRupee,
  MessageSquare,
  TrendingUp,
  Users,
  CheckCircle2,
} from "lucide-react";
import { NumberCounter } from "@/components/animations";
import { cn } from "@/lib/utils";

/**
 * Stylized product mockup — not a real screenshot. Hand-crafted SVG/CSS so the
 * page hits Lighthouse hard without a 200KB PNG.
 */
export function DashboardMockup() {
  return (
    <div className="relative" data-cursor="hover">
      {/* glow ring */}
      <div
        aria-hidden
        className="absolute -inset-6 -z-10 rounded-[36px] bg-gradient-to-br from-primary/30 via-transparent to-violet-500/20 blur-2xl"
      />

      {/* main browser frame */}
      <div className="relative rounded-2xl border bg-card shadow-soft-lg ring-1 ring-black/[0.03]">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          </div>
          <div className="ml-3 hidden flex-1 items-center justify-center sm:flex">
            <div className="flex w-2/3 items-center gap-2 rounded-md bg-secondary px-3 py-1 text-xs text-muted-foreground">
              <span className="size-3 rounded-full bg-primary/40" />
              app.saarthi.school / dashboard
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3 p-4 sm:p-5">
          {/* Sidebar */}
          <aside className="col-span-3 hidden sm:block">
            <div className="space-y-1.5">
              {[
                { label: "Dashboard", active: true },
                { label: "Students" },
                { label: "Attendance" },
                { label: "Fees" },
                { label: "Reports" },
              ].map((i) => (
                <div
                  key={i.label}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs",
                    i.active
                      ? "bg-primary/10 font-medium text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      i.active ? "bg-primary" : "bg-muted-foreground/30"
                    )}
                  />
                  {i.label}
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl border bg-secondary/50 p-3">
              <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Aaj
              </div>
              <div className="mt-1 text-lg font-semibold leading-none">
                <NumberCounter to={847} />
                <span className="ml-1 text-xs font-normal text-muted-foreground">
                  / 892
                </span>
              </div>
              <div className="mt-1 text-[11px] text-success">95% present</div>
            </div>
          </aside>

          {/* Main content */}
          <div className="col-span-12 sm:col-span-9">
            <div className="grid grid-cols-3 gap-3">
              <StatCard
                icon={<Users className="size-3.5" />}
                label="Total Students"
                value={<NumberCounter to={892} />}
                trend="+12 this week"
                tone="primary"
              />
              <StatCard
                icon={<IndianRupee className="size-3.5" />}
                label="Fees collected"
                value={<><span className="text-[0.85em]">₹</span><NumberCounter to={4.2} format={(n) => n.toFixed(1)} /><span className="text-[0.85em]">L</span></>}
                trend="+18%"
                tone="success"
              />
              <StatCard
                icon={<TrendingUp className="size-3.5" />}
                label="Avg Result"
                value={<><NumberCounter to={78} />%</>}
                trend="+4 pts"
                tone="violet"
              />
            </div>

            {/* Chart */}
            <div className="mt-3 rounded-xl border bg-card p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-xs font-medium">Attendance — Last 7 days</div>
                <div className="text-[10px] text-muted-foreground">Mon → Sun</div>
              </div>
              <MiniChart />
            </div>

            {/* Recent activity */}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl border bg-card p-3">
                <div className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Live Activity
                </div>
                <div className="space-y-2">
                  <ActivityRow icon={<CalendarCheck className="size-3" />} text="Class 6-A ki attendance ho gayi" tone="success" />
                  <ActivityRow icon={<MessageSquare className="size-3" />} text="42 parents ko WhatsApp msg sent" tone="primary" />
                  <ActivityRow icon={<IndianRupee className="size-3" />} text="Rohit Sharma ne ₹4,500 fees pay ki" tone="amber" />
                </div>
              </div>
              <div className="rounded-xl border bg-gradient-to-br from-primary/8 to-primary/2 p-3">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-primary">
                  <CheckCircle2 className="size-3" />
                  Saved this week
                </div>
                <div className="text-2xl font-semibold leading-none">
                  <NumberCounter to={14.5} format={(n) => n.toFixed(1)} duration={2} /> hours
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  vs manual register & calls
                </div>
                <div className="mt-3 grid grid-cols-7 gap-0.5">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 4, opacity: 0.3 }}
                      animate={{ height: [4, 10 + (i % 4) * 6, 4 + i * 2], opacity: 1 }}
                      transition={{ duration: 1.6, delay: 0.6 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                      className="rounded-sm bg-primary/70"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* floating phone mockup */}
      <motion.div
        initial={{ opacity: 0, x: 30, y: 20, rotate: 6 }}
        animate={{ opacity: 1, x: 0, y: 0, rotate: 6 }}
        transition={{ duration: 1, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -bottom-10 -right-3 hidden w-44 rounded-[24px] border bg-card p-2 shadow-soft-lg sm:block lg:w-52"
      >
        <div className="rounded-[18px] bg-gradient-to-br from-emerald-50 to-emerald-100 p-3">
          <div className="flex items-center gap-2 border-b border-emerald-200/70 pb-2">
            <span className="grid size-7 place-items-center rounded-full bg-emerald-500 text-white">
              <MessageSquare className="size-3.5" />
            </span>
            <div>
              <div className="text-[10px] font-semibold leading-none">Saarthi</div>
              <div className="mt-1 text-[8px] text-emerald-700/80">via WhatsApp</div>
            </div>
          </div>
          <div className="mt-2 space-y-1.5">
            <div className="rounded-2xl rounded-tl-sm bg-white px-2 py-1.5 text-[9px] leading-tight shadow-soft-sm">
              Namaste! Aapke beta Aarav aaj school nahi aaye.
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-white px-2 py-1.5 text-[9px] leading-tight shadow-soft-sm">
              Fees ₹4,500 due 15 Jan ko. Pay karein 👇
            </div>
            <div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-emerald-500 px-2 py-1.5 text-[9px] leading-tight text-white">
              Theek hai 🙏
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  trend,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  trend: string;
  tone: "primary" | "success" | "violet";
}) {
  const toneCls = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600",
    violet: "bg-violet-500/10 text-violet-600",
  }[tone];

  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between">
        <span className={cn("inline-flex size-6 items-center justify-center rounded-md", toneCls)}>
          {icon}
        </span>
        <span className="text-[10px] font-medium text-success">{trend}</span>
      </div>
      <div className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-lg font-semibold leading-none">{value}</div>
    </div>
  );
}

function ActivityRow({ icon, text, tone }: { icon: React.ReactNode; text: string; tone: "success" | "primary" | "amber" }) {
  const toneCls = {
    success: "bg-emerald-500/10 text-emerald-600",
    primary: "bg-primary/10 text-primary",
    amber: "bg-amber-500/10 text-amber-600",
  }[tone];
  return (
    <div className="flex items-start gap-2 text-[11px]">
      <span className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md", toneCls)}>
        {icon}
      </span>
      <span className="leading-tight text-foreground/80">{text}</span>
    </div>
  );
}

function MiniChart() {
  const points = [38, 62, 48, 78, 70, 88, 95];
  const max = 100;
  const w = 280;
  const h = 56;
  const step = w / (points.length - 1);
  const path = points
    .map((v, i) => `${i === 0 ? "M" : "L"} ${i * step} ${h - (v / max) * h}`)
    .join(" ");
  const area = `${path} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full">
      <defs>
        <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="hsl(217 91% 60%)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="hsl(217 91% 60%)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={area}
        fill="url(#g1)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
      />
      <motion.path
        d={path}
        fill="none"
        stroke="hsl(217 91% 60%)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      />
      {points.map((v, i) => (
        <motion.circle
          key={i}
          cx={i * step}
          cy={h - (v / max) * h}
          r="2.5"
          fill="white"
          stroke="hsl(217 91% 60%)"
          strokeWidth="1.5"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.4 + i * 0.05, duration: 0.3 }}
        />
      ))}
    </svg>
  );
}
