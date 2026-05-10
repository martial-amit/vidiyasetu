"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  Globe,
  Hash,
  Landmark,
  Loader2,
  Receipt,
  Send,
  Smartphone,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { listPaymentsForStudent } from "@/lib/fees-store";
import type { FeePaymentDTO, PaymentMethod } from "@/lib/fees-store";
import { collectFee, sendPaymentLinkWhatsApp, createRazorpayOrderForPayments } from "@/app/actions/fees";
import type { ReceiptDTO } from "@/lib/fees-store";
import { ReceiptDownloadLink } from "@/components/fees/receipt-pdf";
import { getStudent } from "@/lib/mock-store";
import { cn, formatINR, formatDate } from "@/lib/utils";
import { toast } from "@/components/ui/toast";

const METHODS: {
  value: PaymentMethod;
  label: string;
  icon: LucideIcon;
  caption: string;
  online?: boolean;
}[] = [
  { value: "CASH", label: "Cash", icon: Banknote, caption: "Hand-to-hand" },
  { value: "UPI", label: "UPI", icon: Smartphone, caption: "GPay/PhonePe ref" },
  { value: "CARD", label: "Card", icon: CreditCard, caption: "POS swipe" },
  { value: "RAZORPAY", label: "Online (Razorpay)", icon: Globe, caption: "Send pay link", online: true },
  { value: "CHEQUE", label: "Cheque", icon: Landmark, caption: "Bank reference" },
];

interface Props {
  studentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CollectFeeDrawer({ studentId, open, onOpenChange }: Props) {
  const qc = useQueryClient();
  const student = React.useMemo(() => getStudent(studentId), [studentId]);
  const primary = student?.parents.find((p) => p.isPrimary) ?? student?.parents[0];

  // Query payments for this student
  const { data: payments = [] } = useQuery<FeePaymentDTO[]>({
    queryKey: ["fees", "student", studentId],
    queryFn: async () => listPaymentsForStudent(studentId),
    initialData: listPaymentsForStudent(studentId),
    staleTime: 5_000,
  });

  const pendingPayments = React.useMemo(
    () => payments.filter((p) => p.status !== "PAID" && p.amount - p.paidAmount > 0),
    [payments]
  );

  const pendingIdsKey = React.useMemo(
    () => pendingPayments.map((p) => p.id).join(","),
    [pendingPayments]
  );

  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(
    () => new Set(pendingPayments.map((p) => p.id))
  );

  React.useEffect(() => {
    setSelectedIds(new Set(pendingPayments.map((p) => p.id)));
    // pendingIdsKey is a stable string of the current pending payment IDs;
    // depending on the array directly would re-fire every render and reset
    // the user's selection mid-edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, pendingIdsKey]);

  const selectedPayments = pendingPayments.filter((p) => selectedIds.has(p.id));
  const totalDuePaise = selectedPayments.reduce((s, p) => s + (p.amount - p.paidAmount), 0);

  const [method, setMethod] = React.useState<PaymentMethod>("CASH");
  const [amountRupees, setAmountRupees] = React.useState<number>(totalDuePaise / 100);
  const [reference, setReference] = React.useState("");
  const [notes, setNotes] = React.useState("");

  React.useEffect(() => {
    setAmountRupees(totalDuePaise / 100);
  }, [totalDuePaise]);

  // ----- success state -----
  const [phase, setPhase] = React.useState<"idle" | "saving" | "success" | "online-pending">("idle");
  const [receipt, setReceipt] = React.useState<ReceiptDTO | null>(null);

  function reset() {
    setPhase("idle");
    setReceipt(null);
    setReference("");
    setNotes("");
  }

  React.useEffect(() => {
    if (!open) setTimeout(reset, 300);
  }, [open]);

  const collectMutation = useMutation({
    mutationFn: collectFee,
    onSuccess: (r) => {
      if (!r.ok) {
        // Map domain error codes to caller-actionable toasts.
        const friendly: Record<typeof r.code, { title: string; desc: string }> = {
          INVALID_AMOUNT: { title: "Amount sahi nahi hai", desc: "Amount zero ya negative nahi ho sakti." },
          OVERPAYMENT: {
            title: "Amount zyada hai",
            desc: r.dueTotal != null
              ? `Total due sirf ₹${(r.dueTotal / 100).toLocaleString("en-IN")} hai. Bilkul utna hi collect karein.`
              : "Selected fees ka total due check karein.",
          },
          ALREADY_PAID: { title: "Pehle se paid hai", desc: "Selected fees already PAID hain. Refund ke liye support contact karein." },
          NO_PAYMENTS: { title: "Fee mil nahi paayi", desc: "Selected fees ki list page reload ke baad dobara try karein." },
        };
        const msg = friendly[r.code];
        toast.error(msg.title, { description: msg.desc });
        setPhase("idle");
        return;
      }
      setReceipt(r.receipt);
      setPhase("success");
      qc.invalidateQueries({ queryKey: ["fees"] });
      qc.invalidateQueries({ queryKey: ["fees", "balances"] });
      qc.invalidateQueries({ queryKey: ["fees", "student", studentId] });
      toast.success(`Collected ${formatINR(r.receipt.amount / 100)} from ${r.receipt.studentName}`, {
        description: "Receipt generate ho gayi · WhatsApp bheja gaya.",
        action: {
          label: "View receipt",
          onClick: () => {
            // Receipt opens via PDFDownloadLink in success card
          },
        },
      });
    },
    onError: () => {
      toast.error("Collection nahi ho payi", {
        description: "Internet check karein aur dobara try karein. Problem rahe to support contact karein.",
      });
      setPhase("idle");
    },
  });

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const isOnline = method === "RAZORPAY";
  const refRequired = method === "UPI" || method === "CHEQUE";
  const refValid = !refRequired || reference.trim().length > 0;
  const amountPaise = Math.round(amountRupees * 100);
  const amountValid = amountPaise > 0 && amountPaise <= totalDuePaise;
  const canSubmit = selectedPayments.length > 0 && amountValid && refValid && phase === "idle";

  function submit() {
    if (!canSubmit) return;
    if (isOnline) return; // handled by sendPayLink
    setPhase("saving");
    collectMutation.mutate({
      paymentIds: Array.from(selectedIds),
      method,
      amount: amountPaise,
      reference: reference.trim() || null,
      notes: notes.trim() || null,
      collectedBy: "Harpreet Singh",
    });
  }

  async function sendPayLink() {
    if (!student) return;
    setPhase("online-pending");
    try {
      const order = await createRazorpayOrderForPayments({
        paymentIds: Array.from(selectedIds),
        studentId: student.id,
        amountPaise,
      });
      await sendPaymentLinkWhatsApp({
        studentId: student.id,
        paymentIds: Array.from(selectedIds),
        amountPaise,
        orderId: order.orderId,
      });
      toast.success("Payment link bheja gaya 📨", {
        description: "Parent ko WhatsApp pe Razorpay link mil gaya. Auto-update hoga jab pay karenge.",
      });
      // Webhook will update; we leave the drawer in pending state.
    } catch {
      toast.error("Link generate fail");
      setPhase("idle");
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} dismissible={phase !== "saving"}>
      <DrawerContent className="ml-auto flex h-[100dvh] !max-w-2xl flex-col !rounded-l-2xl !rounded-r-none border-l">
        <DrawerHeader className="flex items-start justify-between border-b p-5">
          <div>
            <DrawerTitle className="text-xl tracking-tight">Collect fee</DrawerTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Cash / UPI / Card / Razorpay — sab kuch ek jagah.
            </p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={() => onOpenChange(false)}>
            <X className="size-4" />
          </Button>
        </DrawerHeader>

        {/* Student card */}
        {student && (
          <div className="border-b bg-gradient-to-br from-primary/[0.04] to-card px-5 py-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-12 border-2 border-background shadow-soft-sm">
                {student.avatarUrl && <AvatarImage src={student.avatarUrl} alt="" />}
                <AvatarFallback className="text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}>
                  {student.firstName[0]}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate text-base font-semibold">{student.fullName}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {student.className} · {student.admissionNo}
                  {primary && (
                    <>
                      {" · "}
                      {primary.name} · +91 {primary.phone}
                    </>
                  )}
                </div>
              </div>
              <Badge variant="warning" className="rounded-full">
                Due {formatINR(totalDuePaise / 100)}
              </Badge>
            </div>
          </div>
        )}

        {phase === "success" && receipt ? (
          <SuccessCard
            receipt={receipt}
            parentPhone={primary?.phone ?? null}
            onClose={() => onOpenChange(false)}
          />
        ) : phase === "online-pending" ? (
          <OnlinePendingState onCancel={() => setPhase("idle")} />
        ) : (
          <>
            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              {/* Pending items */}
              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Pending fees · {pendingPayments.length}
                </div>
                {pendingPayments.length === 0 ? (
                  <div className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">
                    All clear 🎉 No pending fees.
                  </div>
                ) : (
                  <ul className="divide-y rounded-xl border bg-card">
                    {pendingPayments.map((p) => (
                      <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                        <Checkbox
                          checked={selectedIds.has(p.id)}
                          onCheckedChange={() => toggleOne(p.id)}
                          aria-label={`Select ${p.feeName}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{p.feeName}</div>
                          <div className="text-[11px] text-muted-foreground">
                            Due {formatDate(p.dueDate, { short: true })}
                            {p.status === "OVERDUE" && (
                              <Badge variant="destructive" className="ml-1.5 rounded-full text-[10px]">
                                OVERDUE
                              </Badge>
                            )}
                            {p.status === "PARTIAL" && (
                              <Badge variant="warning" className="ml-1.5 rounded-full text-[10px]">
                                PARTIAL · {formatINR(p.paidAmount / 100)} paid
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold tabular-nums">
                            {formatINR((p.amount - p.paidAmount) / 100)}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Method */}
              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Payment method
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {METHODS.map((m) => {
                    const Icon = m.icon;
                    const active = method === m.value;
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setMethod(m.value)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-xl border p-3 text-left transition-all",
                          active
                            ? "border-primary bg-primary/5 shadow-soft-sm"
                            : "border-border bg-card hover:border-primary/40"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-grid size-7 place-items-center rounded-lg",
                            active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                          )}
                        >
                          <Icon className="size-3.5" />
                        </span>
                        <div className="mt-2 text-sm font-medium leading-tight">{m.label}</div>
                        <div className="text-[11px] text-muted-foreground">{m.caption}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount + ref + notes */}
              {!isOnline && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Amount paid
                    </label>
                    <div className="relative mt-1.5">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-muted-foreground">₹</span>
                      <Input
                        type="number"
                        min={1}
                        step={1}
                        value={amountRupees || 0}
                        onChange={(e) => setAmountRupees(Number(e.target.value || 0))}
                        className="h-11 pl-8 text-base font-semibold tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => setAmountRupees(totalDuePaise / 100)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-secondary/70"
                      >
                        Max
                      </button>
                    </div>
                    <p className={cn("mt-1 text-[11px]", amountValid ? "text-muted-foreground" : "text-destructive")}>
                      {amountValid
                        ? amountPaise < totalDuePaise
                          ? `Partial payment — remaining ${formatINR((totalDuePaise - amountPaise) / 100)}`
                          : "Full payment — clears all selected dues"
                        : `Amount must be between ₹1 and ${formatINR(totalDuePaise / 100)}`}
                    </p>
                  </div>

                  {(method === "UPI" || method === "CHEQUE" || method === "CARD") && (
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Reference / txn no {refRequired && <span className="text-rose-500">*</span>}
                      </label>
                      <div className="relative mt-1.5">
                        <Hash className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          placeholder={method === "UPI" ? "UTR123456789" : method === "CHEQUE" ? "Cheque #345782" : "Card last 4"}
                          value={reference}
                          onChange={(e) => setReference(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Notes (optional)
                    </label>
                    <Input
                      placeholder="e.g. Paid by mother in office"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                </div>
              )}

              {isOnline && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
                  <div className="font-semibold">Online payment via Razorpay</div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Hum parent ko WhatsApp pe payment link bhejenge. Jab woh pay karenge, status auto-update ho jayega
                    aur receipt generate ho jayegi.
                  </p>
                </div>
              )}
            </div>

            <div className="border-t bg-background/95 px-5 py-3 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs text-muted-foreground tabular-nums">
                  Total due:{" "}
                  <span className="font-semibold text-foreground">{formatINR(totalDuePaise / 100)}</span>
                </div>
                {isOnline ? (
                  <Button
                    onClick={sendPayLink}
                    disabled={selectedPayments.length === 0 || phase !== "idle"}
                    variant="glow"
                    className="min-w-44"
                  >
                    <Send className="size-4" /> Send payment link
                  </Button>
                ) : (
                  <Button
                    onClick={submit}
                    disabled={!canSubmit}
                    variant="glow"
                    className="min-w-44"
                  >
                    {phase === "saving" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Receipt className="size-4" />
                    )}
                    {phase === "saving" ? "Collecting..." : "Collect & generate receipt"}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

function SuccessCard({
  receipt,
  parentPhone,
  onClose,
}: {
  receipt: ReceiptDTO;
  parentPhone: string | null;
  onClose: () => void;
}) {
  const waHref = React.useMemo(() => {
    const digits = (parentPhone ?? "").replace(/\D/g, "");
    const phone = digits ? (digits.length === 10 ? "91" + digits : digits) : "";
    const text = [
      `Namaste ${receipt.parentName ?? ""} ji 🙏`,
      ``,
      `${receipt.studentName} ki fees ki receipt:`,
      `Receipt #${receipt.receiptNo} · ${formatINR(receipt.amount / 100)} · ${receipt.method}`,
      ``,
      `Detailed receipt: vidiyasetu.app/r/${receipt.receiptNo}`,
      ``,
      `Dhanyavaad — ${receipt.schoolName}`,
    ].join("\n");
    const base = phone ? `https://wa.me/${phone}` : `https://wa.me/`;
    return `${base}?text=${encodeURIComponent(text)}`;
  }, [parentPhone, receipt]);
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden p-6 text-center">
      <Confetti />
      <motion.div
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 14 }}
        className="grid size-20 place-items-center rounded-full bg-emerald-500 text-white shadow-glow"
      >
        <svg viewBox="0 0 52 52" className="size-10">
          <motion.path
            d="M14 27 L23 36 L40 18"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          />
        </svg>
      </motion.div>
      <h3 className="mt-5 text-2xl font-semibold tracking-tight">
        {formatINR(receipt.amount / 100)} collected
      </h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Receipt #{receipt.receiptNo} generate ho gayi. Parent ko WhatsApp confirmation bheja gaya hai.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <ReceiptDownloadLink
          receipt={receipt}
          className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-4 py-2 text-sm font-medium hover:bg-secondary"
        >
          {({ loading }) => (
            <>
              <Download className="size-4" />
              {loading ? "Preparing PDF..." : "Download receipt"}
            </>
          )}
        </ReceiptDownloadLink>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
        >
          <WhatsAppIcon className="size-4" />
          Share on WhatsApp
        </a>
        <Button variant="glow" onClick={onClose}>
          <Sparkles className="size-4" /> Done
        </Button>
      </div>

      <div className="mt-6 w-full max-w-sm rounded-xl border bg-card p-3 text-left text-xs">
        <div className="text-muted-foreground">Receipt #{receipt.receiptNo}</div>
        <div className="mt-1 grid grid-cols-2 gap-1">
          <div>
            <div className="text-muted-foreground">Method</div>
            <div className="font-medium">{receipt.method}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Reference</div>
            <div className="font-mono tabular-nums">{receipt.reference ?? "—"}</div>
          </div>
          <div className="col-span-2">
            <div className="text-muted-foreground">Items</div>
            <ul className="mt-1 space-y-0.5">
              {receipt.items.map((it, i) => (
                <li key={i} className="flex justify-between">
                  <span>{it.name}</span>
                  <span className="tabular-nums">{formatINR(it.amount / 100)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function OnlinePendingState({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary"
      >
        <CheckCircle2 className="size-7" />
      </motion.div>
      <h3 className="mt-4 text-lg font-semibold">Waiting for parent to pay…</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Razorpay link parent ko WhatsApp pe bheja gaya hai. Pay hote hi yahan auto-update ho jayega
        (webhook). Aap ye drawer close kar sakte hain — payment continue rahega.
      </p>
      <Button variant="ghost" onClick={onCancel} className="mt-5 text-muted-foreground">
        Cancel waiting
      </Button>
    </div>
  );
}

function Confetti() {
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 36 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        duration: 1.5 + Math.random() * 1.2,
        rotate: Math.random() * 720,
        color: ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444"][i % 5]!,
      })),
    []
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: 600, rotate: p.rotate, opacity: [0, 1, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeOut" }}
          style={{ left: `${p.left}%`, backgroundColor: p.color }}
          className="absolute top-0 h-2.5 w-1.5 rounded-sm"
        />
      ))}
    </div>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.04 21.785h-.005a9.87 9.87 0 0 1-5.03-1.378l-.36-.214-3.74.98 1-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.886-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.892 6.992c-.002 5.45-4.437 9.888-9.886 9.888m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.413" />
    </svg>
  );
}
