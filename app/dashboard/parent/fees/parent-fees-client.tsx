"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  FileText,
  IndianRupee,
  Loader2,
  Receipt as ReceiptIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { NumberCounter } from "@/components/animations";
import { ReceiptDownloadLink } from "@/components/fees/receipt-pdf";
import { openRazorpayCheckout } from "@/components/fees/razorpay-checkout";
import { features } from "@/lib/config";
import { cn, formatINR, formatDate } from "@/lib/utils";
import type { FeePaymentDTO, ReceiptDTO } from "@/lib/fees-store";
import { generateTaxCertificate } from "@/app/actions/fees";
import { toast } from "@/components/ui/toast";

interface Props {
  student: {
    id: string;
    name: string;
    avatarUrl: string | null;
    className: string | null;
    admissionNo: string;
    parentName: string | null;
    parentPhone: string | null;
  };
  payments: FeePaymentDTO[];
  receipts: ReceiptDTO[];
}

export function ParentFeesClient({ student, payments: initialPayments, receipts: initialReceipts }: Props) {
  const qc = useQueryClient();
  const { data: payments = initialPayments } = useQuery<FeePaymentDTO[]>({
    queryKey: ["parent-fees", student.id],
    queryFn: async () => initialPayments,
    initialData: initialPayments,
  });

  const pending = payments.filter((p) => p.status !== "PAID" && p.amount - p.paidAmount > 0);
  const totalDue = pending.reduce((s, p) => s + (p.amount - p.paidAmount), 0);
  const overdueCount = pending.filter((p) => p.status === "OVERDUE").length;

  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [paying, setPaying] = React.useState<{ ids: string[]; amount: number } | null>(null);
  const [success, setSuccess] = React.useState<{ receiptId: string } | null>(null);

  async function pay(ids: string[]) {
    const items = pending.filter((p) => ids.includes(p.id));
    const amount = items.reduce((s, p) => s + (p.amount - p.paidAmount), 0);
    if (amount === 0) return;
    setPaying({ ids, amount });
    try {
      const result = await openRazorpayCheckout({
        studentId: student.id,
        studentName: student.name,
        parentName: student.parentName ?? undefined,
        parentPhone: student.parentPhone ?? undefined,
        paymentIds: ids,
        amountPaise: amount,
        schoolName: "DAV Public School, Ludhiana",
      });
      setPaying(null);
      if (result.status === "success") {
        setSuccess({ receiptId: result.receiptId });
        qc.invalidateQueries({ queryKey: ["parent-fees", student.id] });
        toast.success(`${formatINR(amount / 100)} pay ho gayi 🎉`, {
          description: "Receipt generate ho gayi · WhatsApp pe link bhej diya gaya.",
        });
      } else if (result.status === "failed") {
        toast.error("Payment fail", { description: result.reason });
      }
    } catch {
      setPaying(null);
      toast.error("Checkout error");
    }
  }

  const taxCertMutation = useMutation({
    mutationFn: () => generateTaxCertificate(student.id, "2024-25"),
    onSuccess: (cert) => {
      if (!cert) return;
      toast.success("Tax certificate ready", {
        description: `Total paid in FY ${cert.fy}: ${formatINR(cert.totalPaid)}. Download soon (PDF).`,
      });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Fees" subtitle={`${student.name} ki saari payments aur receipts.`} />

      {!features.razorpay && pending.length > 0 && (
        <DemoBanner />
      )}

      {/* Hero: total pending + Pay All */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.06] via-card to-card p-6 shadow-soft-sm"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar className="size-14 border-2 border-background shadow-soft">
            {student.avatarUrl && <AvatarImage src={student.avatarUrl} alt="" />}
            <AvatarFallback
              className="text-base font-semibold text-white"
              style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}
            >
              {student.name[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Total pending
            </div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <div className="text-4xl font-semibold tabular-nums sm:text-5xl">
                <NumberCounter
                  to={totalDue / 100}
                  format={(n) =>
                    "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n))
                  }
                  duration={1.4}
                />
              </div>
              {pending.length > 0 && (
                <Badge variant="warning" className="rounded-full">
                  {pending.length} item{pending.length === 1 ? "" : "s"}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {pending.length === 0
                ? "All clear — saari fees paid hain 🎉"
                : overdueCount > 0
                ? `${overdueCount} overdue · please pay soon`
                : "Time se pay karein, late fee se bachein"}
            </p>
          </div>
          {pending.length > 0 && (
            <Button
              onClick={() => pay(pending.map((p) => p.id))}
              disabled={!!paying}
              variant="glow"
              size="lg"
              className="h-12 min-w-44 rounded-xl text-base"
            >
              {paying ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CreditCard className="size-4" />
              )}
              Pay all · {formatINR(totalDue / 100)}
            </Button>
          )}
        </div>
      </motion.div>

      {/* Pending list */}
      {pending.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Pending fees</h2>
            <span className="text-xs text-muted-foreground">{pending.length} items</span>
          </div>
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {pending.map((p) => {
                const remaining = p.amount - p.paidAmount;
                const isOverdue = p.status === "OVERDUE";
                return (
                  <motion.li
                    layout
                    key={p.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 60 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      "relative overflow-hidden rounded-xl border bg-card p-4 shadow-soft-sm",
                      isOverdue && "border-rose-200/60 bg-rose-50/40 dark:border-rose-900/30 dark:bg-rose-950/15"
                    )}
                  >
                    {isOverdue && (
                      <motion.span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-rose-500/20"
                        animate={{ opacity: [0.4, 0.85, 0.4] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                      />
                    )}
                    <div className="relative flex items-center gap-3">
                      <span
                        className={cn(
                          "grid size-10 place-items-center rounded-xl",
                          isOverdue ? "bg-rose-500/15 text-rose-600" : "bg-primary/10 text-primary"
                        )}
                      >
                        {isOverdue ? <AlertCircle className="size-4" /> : <IndianRupee className="size-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold">{p.feeName}</div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                          <CalendarDays className="-mt-0.5 mr-1 inline size-3" />
                          Due {formatDate(p.dueDate)}
                          {p.status === "PARTIAL" && (
                            <>
                              {" · "}
                              <span className="text-amber-700">
                                {formatINR(p.paidAmount / 100)} already paid
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={cn("text-base font-semibold tabular-nums", isOverdue ? "text-rose-700" : "text-foreground")}>
                          {formatINR(remaining / 100)}
                        </div>
                        <Button
                          size="sm"
                          onClick={() => pay([p.id])}
                          disabled={!!paying}
                          className={cn(
                            "mt-1 h-8 rounded-md",
                            isOverdue ? "bg-rose-600 text-white hover:bg-rose-700" : ""
                          )}
                        >
                          Pay
                        </Button>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </section>
      )}

      {/* Payment history (collapsible) */}
      <section className="rounded-2xl border bg-card shadow-soft-sm">
        <button
          onClick={() => setHistoryOpen((o) => !o)}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <div>
            <h2 className="text-base font-semibold">Payment history</h2>
            <p className="text-xs text-muted-foreground">
              {initialReceipts.length} receipts · click to {historyOpen ? "collapse" : "expand"}
            </p>
          </div>
          <motion.span
            animate={{ rotate: historyOpen ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            className="grid size-8 place-items-center rounded-full border bg-background"
          >
            <ChevronDown className="size-4" />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {historyOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden border-t"
            >
              <ul className="divide-y">
                {initialReceipts.length === 0 && (
                  <li className="px-5 py-8 text-center text-sm text-muted-foreground">
                    Abhi tak koi payment receipt nahi.
                  </li>
                )}
                {initialReceipts.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600">
                      <ReceiptIcon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{r.receiptNo}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {formatDate(r.collectedAt)} · {r.method} · {r.items.map((i) => i.name).join(", ")}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold tabular-nums">{formatINR(r.amount / 100)}</div>
                      <ReceiptDownloadLink
                        receipt={r}
                        className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                      >
                        {({ loading }) => (
                          <>
                            <Download className="size-3" />
                            {loading ? "Preparing..." : "Receipt"}
                          </>
                        )}
                      </ReceiptDownloadLink>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Tax certificate */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex items-start gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-violet-500/10 text-violet-600">
            <FileText className="size-4" />
          </span>
          <div className="flex-1">
            <h3 className="text-sm font-semibold">Tax certificate · FY 2024-25</h3>
            <p className="text-xs text-muted-foreground">
              80C eligible portion ke liye yearly statement download karein. PAN + school details ke saath.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => taxCertMutation.mutate()}
            disabled={taxCertMutation.isPending}
          >
            {taxCertMutation.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Download className="size-3.5" />
            )}
            Download
          </Button>
        </div>
      </section>

      {/* Success overlay (full-screen on success) */}
      <AnimatePresence>
        {success && (
          <SuccessOverlay
            receiptId={success.receiptId}
            onClose={() => setSuccess(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DemoBanner() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200/60 bg-amber-50/60 px-4 py-3 text-sm dark:border-amber-900/30 dark:bg-amber-950/20">
      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-600" />
      <div>
        <div className="font-medium text-amber-900 dark:text-amber-200">Demo mode</div>
        <p className="text-xs text-amber-900/85 dark:text-amber-200/80">
          Razorpay keys configure nahi hain — payments simulated honge (~2 sec delay), real money nahi katega.
          Dashboard pe RAZORPAY_KEY_ID set kar dene par live ho jayega.
        </p>
      </div>
    </div>
  );
}

function SuccessOverlay({ receiptId, onClose }: { receiptId: string; onClose: () => void }) {
  const [receipt, setReceipt] = React.useState<ReceiptDTO | null>(null);
  React.useEffect(() => {
    void import("@/app/actions/fees").then(({ fetchReceipt }) =>
      fetchReceipt(receiptId).then(setReceipt)
    );
  }, [receiptId]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-center bg-background/80 backdrop-blur-md"
      onClick={onClose}
    >
      <Confetti />
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 18 }}
        className="mx-4 max-w-md rounded-3xl border bg-card p-8 text-center shadow-soft-lg"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.05 }}
          className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500 text-white shadow-glow"
        >
          <CheckCircle2 className="size-7" />
        </motion.div>
        <h3 className="mt-5 text-2xl font-semibold tracking-tight">Payment successful 🎉</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Receipt aapke WhatsApp pe bhej di gayi. Aap yahan se bhi download kar sakte hain.
        </p>
        {receipt && (
          <div className="mt-5 rounded-xl border bg-secondary/30 p-3 text-left text-xs">
            <div className="text-muted-foreground">Receipt #{receipt.receiptNo}</div>
            <div className="mt-0.5 text-base font-semibold tabular-nums">{formatINR(receipt.amount / 100)}</div>
            <div className="text-[11px] text-muted-foreground">
              {receipt.method} · {formatDate(receipt.collectedAt)}
            </div>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {receipt && (
            <ReceiptDownloadLink
              receipt={receipt}
              className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-4 py-2 text-sm font-medium hover:bg-secondary"
            >
              {({ loading }) => (
                <>
                  <Download className="size-4" />
                  {loading ? "Preparing..." : "Download receipt"}
                </>
              )}
            </ReceiptDownloadLink>
          )}
          <Button variant="glow" onClick={onClose}>
            <Sparkles className="size-4" /> Done
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Confetti() {
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.6 + Math.random() * 1.4,
        rotate: Math.random() * 720,
        color: ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#06B6D4"][i % 6]!,
      })),
    []
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: 720, rotate: p.rotate, opacity: [0, 1, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeOut" }}
          style={{ left: `${p.left}%`, backgroundColor: p.color }}
          className="absolute top-0 h-3 w-1.5 rounded-sm"
        />
      ))}
    </div>
  );
}
