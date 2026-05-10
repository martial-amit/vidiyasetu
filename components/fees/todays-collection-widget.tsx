"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Banknote, CreditCard, Globe, Landmark, Smartphone } from "lucide-react";
import { NumberCounter } from "@/components/animations";
import { formatINR } from "@/lib/utils";

const METHOD_LABELS: { key: "CASH" | "UPI" | "CARD" | "RAZORPAY" | "CHEQUE" | "NETBANKING"; label: string; icon: React.ComponentType<{ className?: string }>; tone: string }[] = [
  { key: "CASH", label: "Cash", icon: Banknote, tone: "from-emerald-500/70 to-emerald-500/15" },
  { key: "UPI", label: "UPI", icon: Smartphone, tone: "from-violet-500/70 to-violet-500/15" },
  { key: "CARD", label: "Card", icon: CreditCard, tone: "from-primary/70 to-primary/15" },
  { key: "RAZORPAY", label: "Online", icon: Globe, tone: "from-amber-500/70 to-amber-500/15" },
  { key: "CHEQUE", label: "Cheque", icon: Landmark, tone: "from-rose-500/70 to-rose-500/15" },
];

interface Props {
  amount: number; // paise
  count: number;
  byMethod: Record<"CASH" | "UPI" | "CARD" | "RAZORPAY" | "CHEQUE" | "NETBANKING", number>;
}

export function TodaysCollectionWidget({ amount, count, byMethod }: Props) {
  const max = Math.max(...METHOD_LABELS.map((m) => byMethod[m.key]), 1);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.05] via-card to-card p-5 shadow-soft-sm sm:p-6"
    >
      <div aria-hidden className="pointer-events-none absolute -right-8 -top-8 size-44 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Today&apos;s collection
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <div className="text-4xl font-semibold tabular-nums sm:text-5xl">
              <NumberCounter
                to={amount / 100}
                format={(n) =>
                  "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n))
                }
                duration={1.6}
              />
            </div>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium tabular-nums">
              {count} payment{count === 1 ? "" : "s"}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {count === 0
              ? "Aaj abhi tak koi collection nahi — first one log karein."
              : "All collections from cash, UPI, online, cheque combined."}
          </p>
        </div>

        <Link
          href="/dashboard/admin/fees/collection"
          className="group inline-flex items-center gap-1.5 rounded-full border bg-background px-4 py-2 text-sm font-medium hover:bg-secondary"
        >
          View details <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Method breakdown */}
      <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {METHOD_LABELS.map((m, i) => {
          const v = byMethod[m.key] ?? 0;
          const w = (v / max) * 100;
          const Icon = m.icon;
          return (
            <motion.div
              key={m.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-xl border bg-background/70 p-3 backdrop-blur"
            >
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Icon className="size-3" /> {m.label}
              </div>
              <div className="mt-1.5 text-sm font-semibold tabular-nums">
                {v > 0 ? formatINR(v / 100) : <span className="text-muted-foreground">—</span>}
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${w}%` }}
                  transition={{ duration: 0.7, delay: 0.3 + i * 0.05 }}
                  className={`h-full rounded-full bg-gradient-to-r ${m.tone}`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
