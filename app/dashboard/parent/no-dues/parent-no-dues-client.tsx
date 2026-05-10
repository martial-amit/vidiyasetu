"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Award, Check, CreditCard, Download, FileText, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn, formatINR } from "@/lib/utils";
import { useT } from "@/components/providers/language-provider";
import {
  DEPARTMENT_LABEL,
  REASON_LABEL,
  type ClearanceRequest,
  type DueItem,
} from "@/lib/no-dues-store";

interface Props {
  childId: string;
  childName: string;
  childClass: string;
  childAvatar: string | null;
  dues: DueItem[];
  openRequest: ClearanceRequest | null;
}

export function ParentNoDuesClient({
  childId,
  childName,
  childClass,
  childAvatar,
  dues,
  openRequest,
}: Props) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [requesting, setRequesting] = React.useState(false);

  async function payDue(id: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/no-dues/dues/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pay", by: "Parent (UPI demo)" }),
      });
      if (!res.ok) throw new Error();
      toast.success(t("Payment successful · receipt sent on WhatsApp", "Payment successful · receipt sent on WhatsApp"));
      router.refresh();
    } catch {
      toast.error(t("Payment failed — try again", "Payment failed — try again"));
    } finally {
      setBusy(null);
    }
  }

  async function requestClearance() {
    setRequesting(true);
    try {
      const res = await fetch("/api/no-dues/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: childId, reason: "TRANSCRIPT" }),
      });
      if (!res.ok) throw new Error();
      toast.success(t("Clearance request submitted", "Clearance request submitted"));
      router.refresh();
    } catch {
      toast.error(t("Could not submit — try again", "Could not submit — try again"));
    } finally {
      setRequesting(false);
    }
  }

  const pending = dues.filter((d) => d.status === "PENDING");
  const total = pending.reduce((s, d) => s + d.amount, 0);
  const allClear = pending.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("No-Due Clearance", "No-Due Clearance")}
        subtitle={t(
          "Pending dues across departments — pay here and request your No-Due Certificate.",
          "Pending dues across departments — pay here and request your No-Due Certificate."
        )}
      />

      {/* Child card */}
      <div className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft-sm">
        <Avatar className="size-12 border">
          {childAvatar && <AvatarImage src={childAvatar} alt="" />}
          <AvatarFallback>{childName[0]}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold">{childName}</span>
            <Badge variant="soft" className="rounded-full">
              {childClass}
            </Badge>
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {allClear
              ? t("No outstanding dues", "No outstanding dues")
              : `${pending.length} ${t("open due", "open due")}${pending.length === 1 ? "" : "s"} · ${formatINR(total / 100)}`}
          </div>
        </div>
      </div>

      {/* All clear banner */}
      {allClear ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3 rounded-2xl border border-emerald-300/40 bg-emerald-50/60 p-5 shadow-soft-sm sm:flex-row sm:items-center sm:justify-between dark:border-emerald-900/30 dark:bg-emerald-950/15"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 text-emerald-600" />
            <div>
              <h2 className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                {t("All clear!", "All clear!")}
              </h2>
              <p className="text-xs text-emerald-900/80 dark:text-emerald-200/80">
                {t(
                  "No pending dues across any department — you can request your No-Due Certificate now.",
                  "No pending dues across any department — you can request your No-Due Certificate now."
                )}
              </p>
            </div>
          </div>
          {!openRequest && (
            <Button variant="glow" onClick={requestClearance} disabled={requesting}>
              {requesting ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
              {t("Request certificate", "Request certificate")}
            </Button>
          )}
        </motion.div>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-300/40 bg-amber-50/60 p-5 shadow-soft-sm sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/30 dark:bg-amber-950/15">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-amber-800/70 dark:text-amber-200/80">
              {t("Total pending", "Total pending")}
            </div>
            <div className="mt-1 text-2xl font-semibold tabular-nums text-amber-900 dark:text-amber-100">
              {formatINR(total / 100)}
            </div>
            <div className="text-xs text-amber-900/70 dark:text-amber-200/80">
              {pending.length} {t("open due", "open due")}{pending.length === 1 ? "" : "s"} · {t("clear all to get certificate", "clear all to get certificate")}
            </div>
          </div>
        </div>
      )}

      {/* Active clearance request */}
      {openRequest && (
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">{t("Clearance request", "Clearance request")}</h3>
                <Badge
                  variant={openRequest.status === "CLEARED" ? "success" : "warning"}
                  className="rounded-full text-[10px]"
                >
                  {openRequest.status}
                </Badge>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {REASON_LABEL[openRequest.reason]}
                {openRequest.certificateNo ? ` · ${openRequest.certificateNo}` : ""}
              </div>
            </div>
            {openRequest.status === "CLEARED" && openRequest.certificateNo && (
              <Button asChild variant="outline" size="sm">
                <a href={`/api/no-dues/requests/${openRequest.id}/certificate`} target="_blank" rel="noopener noreferrer">
                  <Download className="size-3.5" /> {t("Download certificate", "Download certificate")}
                </a>
              </Button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {openRequest.departments.map((d) => (
              <span
                key={d.department}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                  d.status === "CLEARED"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : d.status === "REJECTED"
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                    : "border-border bg-secondary text-muted-foreground"
                )}
              >
                {d.status === "CLEARED" && <Check className="size-2.5" />}
                {DEPARTMENT_LABEL[d.department]}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Pending dues list */}
      {pending.length > 0 && (
        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("Pending dues", "Pending dues")}
          </h3>
          <ul className="space-y-2">
            {pending.map((d) => (
              <li key={d.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-soft-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="soft" className="rounded-full text-[10px] uppercase">
                      {DEPARTMENT_LABEL[d.department]}
                    </Badge>
                    <span className="text-sm font-medium">{d.description}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {t("Raised", "Raised")} {new Date(d.raisedAt).toLocaleDateString("en-IN")}
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <div className="text-base font-semibold tabular-nums">{formatINR(d.amount / 100)}</div>
                  <Button variant="glow" size="sm" disabled={busy === d.id} onClick={() => payDue(d.id)}>
                    {busy === d.id ? <Loader2 className="size-3.5 animate-spin" /> : <CreditCard className="size-3.5" />}
                    {t("Pay now", "Pay now")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Resolved (paid + waived) for transparency */}
      {dues.some((d) => d.status !== "PENDING") && (
        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("Resolved", "Resolved")}
          </h3>
          <ul className="space-y-2">
            {dues
              .filter((d) => d.status !== "PENDING")
              .map((d) => (
                <li key={d.id} className="flex items-center justify-between rounded-xl border bg-background p-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Award className="size-4 text-emerald-500" />
                    <span className="font-medium">{d.description}</span>
                    <Badge variant="soft" className="rounded-full text-[10px]">
                      {DEPARTMENT_LABEL[d.department]}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {d.status === "PAID" ? t("Paid", "Paid") : t("Waived", "Waived")} ·{" "}
                    {d.resolvedAt ? new Date(d.resolvedAt).toLocaleDateString("en-IN") : "—"}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
