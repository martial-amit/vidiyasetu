"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUp,
  Download,
  FileText,
  IndianRupee,
  MessageCircle,
  TrendingUp,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NumberCounter } from "@/components/animations";
import { sendDefaulterReminders } from "@/app/actions/fees";
import { toast } from "@/components/ui/toast";
import { cn, formatINR, formatDate } from "@/lib/utils";

interface Props {
  monthly: { month: string; amount: number; count: number }[];
  classWise: { classId: string; className: string; total: number; collected: number; pct: number }[];
  aging: { bucket: string; count: number; amount: number }[];
  defaulters: {
    studentId: string;
    studentName: string;
    studentAvatar: string | null;
    className: string | null;
    pendingAmount: number;
    paidAmount: number;
    lastPaidAt: string | null;
  }[];
}

export function ReportsClient({ monthly, classWise, aging, defaulters }: Props) {
  const totalRevenue = monthly.reduce((s, m) => s + m.amount, 0);
  const lastMonth = monthly[monthly.length - 1]?.amount ?? 0;
  const prevMonth = monthly[monthly.length - 2]?.amount ?? 0;
  const monthDelta = prevMonth ? Math.round(((lastMonth - prevMonth) / prevMonth) * 100) : 0;

  const reminderMutation = useMutation({
    mutationFn: sendDefaulterReminders,
    onSuccess: ({ queued }) => toast.success(`${queued} parents ko reminder bheja gaya 📨`),
    onError: () => toast.error("Reminder fail"),
  });

  return (
    <div className="space-y-6">
      {/* Top stats */}
      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard
          icon={IndianRupee}
          label="12-month revenue"
          value={totalRevenue / 100}
          format
          tone="primary"
          caption={`${monthly.reduce((s, m) => s + m.count, 0)} payments`}
        />
        <StatCard
          icon={TrendingUp}
          label="Last month"
          value={lastMonth / 100}
          format
          tone="success"
          captionNode={
            monthDelta !== 0 && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
                  monthDelta >= 0 ? "bg-emerald-500/10 text-emerald-700" : "bg-rose-500/10 text-rose-700"
                )}
              >
                <ArrowUp className={cn("size-3", monthDelta < 0 && "rotate-180")} />
                {Math.abs(monthDelta)}% vs prev
              </span>
            )
          }
        />
        <StatCard
          icon={AlertTriangle}
          label="Defaulters"
          value={defaulters.length}
          tone="rose"
          caption={`${formatINR(defaulters.reduce((s, d) => s + d.pendingAmount, 0) / 100)} overdue`}
        />
      </section>

      {/* Monthly chart */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-baseline justify-between">
          <div>
            <h3 className="text-sm font-semibold">Monthly revenue · last 12 months</h3>
            <p className="text-xs text-muted-foreground">Hover any bar for details.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="size-3.5" /> Excel
            </Button>
            <Button variant="outline" size="sm">
              <FileText className="size-3.5" /> PDF
            </Button>
          </div>
        </div>
        <RevenueChart data={monthly} />
      </section>

      {/* Class-wise + Aging */}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <h3 className="text-sm font-semibold">Class-wise collection %</h3>
          <p className="text-xs text-muted-foreground">Higher = more parents have paid.</p>
          <ul className="mt-4 space-y-3">
            {classWise.map((c, i) => (
              <li key={c.classId}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium">{c.className}</span>
                  <span className="text-xs text-muted-foreground">
                    <span className={cn("font-semibold tabular-nums", toneFor(c.pct))}>{c.pct}%</span>
                    <span className="ml-2">
                      {formatINR(c.collected / 100)} / {formatINR(c.total / 100)}
                    </span>
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${c.pct}%` }}
                    transition={{ duration: 0.9, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className={cn(
                      "h-full rounded-full bg-gradient-to-r",
                      c.pct >= 90
                        ? "from-emerald-400 to-emerald-600"
                        : c.pct >= 75
                        ? "from-amber-400 to-amber-600"
                        : "from-rose-400 to-rose-600"
                    )}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <h3 className="text-sm font-semibold">Outstanding aging</h3>
          <p className="text-xs text-muted-foreground">Days past due date.</p>
          <ul className="mt-4 space-y-3">
            {aging.map((b, i) => {
              const max = Math.max(...aging.map((x) => x.amount), 1);
              const w = (b.amount / max) * 100;
              const tone =
                i === 0
                  ? "from-amber-400 to-amber-600"
                  : i === 1
                  ? "from-orange-400 to-orange-600"
                  : i === 2
                  ? "from-rose-400 to-rose-600"
                  : "from-rose-600 to-red-700";
              return (
                <li key={b.bucket}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium">{b.bucket}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      <span className="font-semibold text-foreground">{b.count}</span> students ·{" "}
                      <span className="font-semibold text-foreground">{formatINR(b.amount / 100)}</span>
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${w}%` }}
                      transition={{ duration: 0.9, delay: i * 0.07 }}
                      className={cn("h-full rounded-full bg-gradient-to-r", tone)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Defaulter list */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-baseline justify-between">
          <div>
            <h3 className="text-sm font-semibold">Defaulters</h3>
            <p className="text-xs text-muted-foreground">
              {defaulters.length} students with overdue fees · click row to drill into student profile.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/5"
            disabled={reminderMutation.isPending || defaulters.length === 0}
            onClick={() => reminderMutation.mutate(defaulters.map((d) => d.studentId))}
          >
            <MessageCircle className="size-3.5" />
            {reminderMutation.isPending ? "Sending..." : "Send reminder to all"}
          </Button>
        </div>

        <div className="mt-3 overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5 text-left">Student</th>
                <th className="px-3 py-2.5 text-left">Class</th>
                <th className="px-3 py-2.5 text-right">Pending</th>
                <th className="px-3 py-2.5 text-left">Last paid</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {defaulters.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No defaulters 🎉 Everyone is up to date.
                  </td>
                </tr>
              )}
              {defaulters.map((d) => (
                <tr key={d.studentId} className="hover:bg-secondary/30">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-7 border">
                        {d.studentAvatar && <AvatarImage src={d.studentAvatar} alt="" />}
                        <AvatarFallback className="text-[10px]">{d.studentName[0]}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{d.studentName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    {d.className && <Badge variant="soft" className="rounded-md">{d.className}</Badge>}
                  </td>
                  <td className="px-3 py-2.5 text-right text-sm font-semibold tabular-nums text-rose-600">
                    {formatINR(d.pendingAmount / 100)}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground">
                    {d.lastPaidAt ? formatDate(d.lastPaidAt, { short: true }) : <span className="italic">never</span>}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-emerald-700 hover:bg-emerald-500/10"
                      onClick={() => reminderMutation.mutate([d.studentId])}
                    >
                      <MessageCircle className="size-3.5" /> Remind
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// ----- Bits --------------------------------------------------------------

function StatCard({
  icon: Icon,
  label,
  value,
  format,
  tone,
  caption,
  captionNode,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  format?: boolean;
  tone: "primary" | "success" | "rose";
  caption?: string;
  captionNode?: React.ReactNode;
}) {
  const t = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600",
    rose: "bg-rose-500/10 text-rose-600",
  }[tone];
  return (
    <div className="rounded-xl border bg-card p-5 shadow-soft-sm">
      <span className={cn("grid size-9 place-items-center rounded-lg", t)}>
        <Icon className="size-4" />
      </span>
      <div className="mt-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">
        {format ? (
          <NumberCounter
            to={value}
            format={(n) =>
              "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n))
            }
            duration={1.6}
          />
        ) : (
          <NumberCounter to={value} duration={1.4} />
        )}
      </div>
      <div className="mt-1.5">
        {captionNode ?? (caption && <span className="text-xs text-muted-foreground">{caption}</span>)}
      </div>
    </div>
  );
}

function RevenueChart({ data }: { data: Props["monthly"] }) {
  const max = Math.max(...data.map((d) => d.amount), 1);
  return (
    <div className="mt-5 grid gap-2">
      <div className="flex h-44 items-end gap-1.5">
        {data.map((d, i) => {
          const h = (d.amount / max) * 100;
          return (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${h}%` }}
              transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group relative flex-1 rounded-md bg-gradient-to-t from-primary/80 to-primary/30 hover:from-primary hover:to-primary/50"
            >
              <div className="pointer-events-none absolute -top-12 left-1/2 hidden -translate-x-1/2 rounded-lg border bg-popover px-2 py-1 text-[10px] shadow-soft group-hover:block">
                <div className="font-semibold tabular-nums">{formatINR(d.amount / 100, { compact: true })}</div>
                <div className="text-[9px] text-muted-foreground">{d.count} payments</div>
              </div>
            </motion.div>
          );
        })}
      </div>
      <div className="flex gap-1.5">
        {data.map((d, i) => (
          <div key={i} className="flex-1 text-center text-[9px] uppercase tracking-wider text-muted-foreground">
            {d.month}
          </div>
        ))}
      </div>
    </div>
  );
}

function toneFor(pct: number) {
  if (pct >= 90) return "text-emerald-600";
  if (pct >= 75) return "text-amber-600";
  return "text-rose-600";
}
