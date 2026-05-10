"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { opsStartImpersonation } from "@/app/actions/ops";

/**
 * Impersonation kicked off from the per-school page. Forces the operator
 * to type a reason ≥5 chars — the action also enforces this on the
 * server, so the audit log is always meaningful. The optional ticket
 * number ties the session to a support ticket for downstream review.
 */
export function ImpersonateButton({ schoolId, schoolName }: { schoolId: string; schoolName: string }) {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [ticket, setTicket] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function start() {
    setBusy(true);
    try {
      await opsStartImpersonation({ schoolId, schoolName, reason, ticketNumber: ticket || undefined });
      toast.success("Impersonation logged. (In prod this would set a session cookie and redirect to /dashboard/admin)");
      setOpen(false);
      setReason("");
      setTicket("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not start impersonation");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outline" size="sm" className="gap-1.5">
        <ShieldAlert className="size-3.5" /> Impersonate
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="w-full max-w-md rounded-2xl border bg-card p-5 shadow-soft-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-baseline justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-base font-bold">
                  <ShieldAlert className="size-4 text-rose-500" /> Impersonate {schoolName}
                </h3>
                <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="size-4" />
                </button>
              </div>
              <div className="mt-2 rounded-lg border-2 border-dashed border-amber-500/30 bg-amber-500/5 p-3 text-[11px] text-amber-700">
                Every impersonation is logged with your name, the reason, and the ticket number. The school can see this in their audit log.
              </div>

              <Label className="mt-4 text-xs">Reason (≥ 5 chars)</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reproduce logo bug, walkthrough on success call…"
                className="mt-1"
              />

              <Label className="mt-3 text-xs">Ticket number (optional)</Label>
              <Input
                value={ticket}
                onChange={(e) => setTicket(e.target.value)}
                placeholder="T-2026-0234"
                className="mt-1"
              />

              <div className="mt-4 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={start} disabled={busy || reason.length < 5} size="sm">
                  {busy ? "Logging…" : "Start session"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
