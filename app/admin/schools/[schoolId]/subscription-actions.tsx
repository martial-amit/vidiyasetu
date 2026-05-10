"use client";

import * as React from "react";
import { Ban, Calendar, CheckCircle2, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { opsChangePlan, opsExtendTrial, opsTransitionSubscription } from "@/app/actions/ops";
import type { SubscriptionStatus } from "@/lib/billing-store";
import type { PlanTier } from "@/lib/feature-flags";

interface Props {
  schoolId: string;
  status: SubscriptionStatus;
  plan: PlanTier;
}

export function SubscriptionActions({ schoolId, status, plan }: Props) {
  const [busy, setBusy] = React.useState(false);
  const [trialDays, setTrialDays] = React.useState(7);
  const [newPlan, setNewPlan] = React.useState<PlanTier>(plan);
  const [transitionTo, setTransitionTo] = React.useState<SubscriptionStatus>("ACTIVE");
  const [note, setNote] = React.useState("");

  const wrap = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-3">
      {/* Extend trial */}
      <div className="rounded-xl border bg-secondary/20 p-3">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Extend trial</div>
        <Label className="mt-2 text-xs">Days to extend</Label>
        <Input
          type="number"
          min={1}
          max={90}
          value={trialDays}
          onChange={(e) => setTrialDays(Math.max(1, Number(e.target.value)))}
          className="mt-1"
          disabled={status !== "TRIAL"}
        />
        <Button
          size="sm"
          className="mt-2 w-full gap-1"
          disabled={busy || status !== "TRIAL"}
          onClick={() =>
            wrap(async () => {
              await opsExtendTrial({ schoolId, days: trialDays });
              toast.success(`Trial extended by ${trialDays} days`);
            })
          }
        >
          <Calendar className="size-3.5" /> Extend
        </Button>
      </div>

      {/* Change plan */}
      <div className="rounded-xl border bg-secondary/20 p-3">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Change plan</div>
        <Label className="mt-2 text-xs">Move to</Label>
        <Select value={newPlan} onValueChange={(v) => setNewPlan(v as PlanTier)}>
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="free">Starter</SelectItem>
            <SelectItem value="pro">Pro</SelectItem>
            <SelectItem value="enterprise">Enterprise</SelectItem>
          </SelectContent>
        </Select>
        <Button
          size="sm"
          variant="outline"
          className="mt-2 w-full gap-1"
          disabled={busy || newPlan === plan}
          onClick={() =>
            wrap(async () => {
              await opsChangePlan({ schoolId, plan: newPlan, note: note || undefined });
              toast.success(`Plan changed to ${newPlan}`);
            })
          }
        >
          <ChevronRight className="size-3.5" /> Apply
        </Button>
      </div>

      {/* Transition status */}
      <div className="rounded-xl border bg-secondary/20 p-3">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Lifecycle override</div>
        <Label className="mt-2 text-xs">Set status</Label>
        <Select value={transitionTo} onValueChange={(v) => setTransitionTo(v as SubscriptionStatus)}>
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="GRACE">Grace (read-only)</SelectItem>
            <SelectItem value="SUSPENDED">Suspended</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Input
          placeholder="Reason (logged)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-2"
        />
        <Button
          size="sm"
          variant={transitionTo === "SUSPENDED" || transitionTo === "CANCELLED" ? "destructive" : "outline"}
          className="mt-2 w-full gap-1"
          disabled={busy || transitionTo === status || !note.trim()}
          onClick={() =>
            wrap(async () => {
              await opsTransitionSubscription({ schoolId, to: transitionTo, note });
              toast.success(`Status set to ${transitionTo.toLowerCase()}`);
              setNote("");
            })
          }
        >
          {transitionTo === "ACTIVE" ? <CheckCircle2 className="size-3.5" /> : transitionTo === "SUSPENDED" || transitionTo === "CANCELLED" ? <Ban className="size-3.5" /> : <RefreshCw className="size-3.5" />}
          Apply
        </Button>
      </div>
    </div>
  );
}
