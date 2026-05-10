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
  Loader2,
  MessageCircle,
  RotateCcw,
  TrendingUp,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NumberCounter } from "@/components/animations";
import { processRefundAction, sendDefaulterReminders } from "@/app/actions/fees";
import { toast } from "@/components/ui/toast";
import { cn, formatINR, formatDate } from "@/lib/utils";
import { useRouter } from "next/navigation";
import type { PaymentMethod, RefundDTO } from "@/lib/fees-store";

interface RefundableReceipt {
  id: string;
  receiptNo: string;
  studentName: string;
  className: string | null;
  collectedAt: string;
  amount: number;
  method: PaymentMethod;
  refundedSoFar: number;
}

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
  refunds: RefundDTO[];
  refundableReceipts: RefundableReceipt[];
}

export function ReportsClient({ monthly, classWise, aging, defaulters, refunds, refundableReceipts }: Props) {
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

      <RefundsSection refunds={refunds} refundableReceipts={refundableReceipts} />
    </div>
  );
}

// ----- Refunds ----------------------------------------------------------

function RefundsSection({
  refunds,
  refundableReceipts,
}: {
  refunds: RefundDTO[];
  refundableReceipts: RefundableReceipt[];
}) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<RefundableReceipt | null>(null);
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return refundableReceipts.slice(0, 10);
    return refundableReceipts
      .filter(
        (r) =>
          r.receiptNo.toLowerCase().includes(q) ||
          r.studentName.toLowerCase().includes(q) ||
          (r.className ?? "").toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [search, refundableReceipts]);

  const totalRefunded = refunds.reduce((s, r) => s + r.amount, 0);

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <RotateCcw className="size-4 text-rose-600" />
            Refunds
            <Badge variant="outline" className="rounded-full text-[10px]">
              {refunds.length} processed
            </Badge>
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatINR(totalRefunded / 100)} refunded all-time. Receipt search karein, refund process karein.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        {/* Refundable receipts (initiate refund) */}
        <div>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by receipt #, student, class..."
            className="mb-2 h-9 text-sm"
          />
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed bg-secondary/30 px-4 py-8 text-center text-xs text-muted-foreground">
              Koi refundable receipt nahi mili.
            </div>
          ) : (
            <ul className="divide-y rounded-lg border bg-background">
              {filtered.map((r) => {
                const remaining = r.amount - r.refundedSoFar;
                return (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-3 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">#{r.receiptNo}</span>
                        <span className="text-sm font-medium">{r.studentName}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {r.className ?? "—"} · {formatDate(r.collectedAt, { short: true })} · {r.method}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold tabular-nums">{formatINR(remaining / 100)}</div>
                      <button
                        onClick={() => setSelected(r)}
                        className="mt-0.5 text-[11px] font-medium text-rose-600 hover:underline"
                      >
                        Refund →
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recent refunds log */}
        <div>
          <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Recent refunds
          </div>
          {refunds.length === 0 ? (
            <div className="rounded-lg border border-dashed bg-secondary/30 px-4 py-8 text-center text-xs text-muted-foreground">
              Abhi koi refund process nahi hua hai.
            </div>
          ) : (
            <ul className="space-y-2">
              {refunds.slice(0, 6).map((r) => (
                <li key={r.id} className="rounded-lg border bg-background p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{r.studentName}</span>
                    <span className="text-sm font-semibold tabular-nums text-rose-600">
                      −{formatINR(r.amount / 100)}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {r.reason} · {r.method} · {formatDate(r.refundedAt, { short: true })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <RefundDialog
        receipt={selected}
        onClose={() => setSelected(null)}
        onDone={() => {
          setSelected(null);
          router.refresh();
        }}
      />
    </section>
  );
}

const REFUND_METHODS: PaymentMethod[] = ["CASH", "UPI", "RAZORPAY", "NETBANKING", "CHEQUE"];

function RefundDialog({
  receipt,
  onClose,
  onDone,
}: {
  receipt: RefundableReceipt | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [amount, setAmount] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [method, setMethod] = React.useState<PaymentMethod>("UPI");
  const [reference, setReference] = React.useState("");
  const [revertPayment, setRevertPayment] = React.useState(false);

  React.useEffect(() => {
    if (receipt) {
      setAmount(((receipt.amount - receipt.refundedSoFar) / 100).toString());
      setReason("");
      setReference("");
      setMethod(receipt.method ?? "UPI");
      setRevertPayment(false);
    }
  }, [receipt]);

  const refundMutation = useMutation({
    mutationFn: processRefundAction,
    onSuccess: (r) => {
      if (r.ok) {
        toast.success(`Refund of ${formatINR(r.refund.amount / 100)} processed`, {
          description: revertPayment ? "Payment dues wapas open kar di." : "Receipt updated.",
        });
        onDone();
      } else {
        toast.error(r.reason);
      }
    },
    onError: () => toast.error("Refund fail"),
  });

  const remaining = receipt ? receipt.amount - receipt.refundedSoFar : 0;
  const amountPaise = Math.round(Number(amount || 0) * 100);
  const valid =
    !!receipt &&
    amountPaise > 0 &&
    amountPaise <= remaining &&
    reason.trim().length >= 3 &&
    !refundMutation.isPending;

  return (
    <Dialog open={!!receipt} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Process refund</DialogTitle>
          <DialogDescription>
            Receipt #{receipt?.receiptNo} · {receipt?.studentName} · {formatINR((receipt?.amount ?? 0) / 100)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Amount (₹)
            </label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              max={remaining / 100}
              min={1}
              className="mt-1"
            />
            <div className="mt-1 text-[11px] text-muted-foreground">
              Max refundable: {formatINR(remaining / 100)}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Withdrawal in Q2 · transport bus change"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Method</label>
              <Select value={method} onValueChange={(v) => setMethod(v as PaymentMethod)}>
                <SelectTrigger className="mt-1 h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REFUND_METHODS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Reference
              </label>
              <Input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="UPI ref / cheque no"
                className="mt-1"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2 rounded-lg border bg-secondary/40 p-3">
            <input
              type="checkbox"
              checked={revertPayment}
              onChange={(e) => setRevertPayment(e.target.checked)}
              className="mt-0.5 size-4 rounded"
            />
            <div className="flex-1">
              <div className="text-sm font-medium">Revert payment to PENDING</div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                Underlying fee dues wapas open ho jayenge — student fir se pay karna hoga. Adjustment ke liye uncheck rakhein.
              </div>
            </div>
          </label>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={onClose} disabled={refundMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={() =>
              receipt &&
              refundMutation.mutate({
                receiptId: receipt.id,
                amountRupees: Number(amount),
                reason,
                method,
                reference: reference.trim() || undefined,
                refundedBy: "Harpreet Singh",
                revertPayment,
              })
            }
            disabled={!valid}
            variant="destructive"
            className="min-w-32"
          >
            {refundMutation.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
            Process refund
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
