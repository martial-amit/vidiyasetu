"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/config";
import {
  changePlan as changePlanMock,
  extendTrial as extendTrialMock,
  recordDunning,
  transitionSubscription,
  type SubscriptionStatus,
} from "@/lib/billing-store";
import {
  createIncident as createIncidentMock,
  endImpersonation,
  postIncidentUpdate,
  recordImpersonation,
  setTicketStatus,
  type CreateIncidentInput,
  type IncidentStatus,
  type TicketStatus,
} from "@/lib/ops-store";
import type { PlanTier } from "@/lib/feature-flags";

async function requireSuperAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "SUPER_ADMIN" && !isDemoMode) {
    throw new Error("Only super-admin can perform this action");
  }
  return user;
}

function tinyDelay(ms = 200) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 200));
}

// ---------- Subscription mutations ----------

export async function opsExtendTrial(input: { schoolId: string; days: number }) {
  await requireSuperAdmin();
  await tinyDelay();
  const sub = extendTrialMock(input.schoolId, input.days);
  revalidatePath("/admin");
  revalidatePath("/admin/schools");
  revalidatePath(`/admin/schools/${input.schoolId}`);
  revalidatePath("/admin/billing");
  return sub;
}

export async function opsTransitionSubscription(input: {
  schoolId: string;
  to: SubscriptionStatus;
  note?: string;
}) {
  await requireSuperAdmin();
  await tinyDelay();
  const sub = transitionSubscription(input.schoolId, input.to, input.note);
  revalidatePath("/admin");
  revalidatePath("/admin/schools");
  revalidatePath(`/admin/schools/${input.schoolId}`);
  revalidatePath("/admin/billing");
  return sub;
}

export async function opsChangePlan(input: { schoolId: string; plan: PlanTier; note?: string }) {
  await requireSuperAdmin();
  await tinyDelay();
  const sub = changePlanMock(input.schoolId, input.plan, input.note);
  revalidatePath(`/admin/schools/${input.schoolId}`);
  revalidatePath("/admin/billing");
  return sub;
}

export async function opsRunDunning(input: { invoiceId: string; channel: "EMAIL" | "WHATSAPP" | "CALL" }) {
  await requireSuperAdmin();
  await tinyDelay();
  const entry = recordDunning({ invoiceId: input.invoiceId, attemptNo: 1, channel: input.channel, outcome: "RETRY_QUEUED" });
  revalidatePath("/admin/billing");
  return entry;
}

// ---------- Incidents ----------

export async function opsCreateIncident(input: CreateIncidentInput) {
  await requireSuperAdmin();
  await tinyDelay();
  const inc = createIncidentMock(input);
  revalidatePath("/admin/incidents");
  revalidatePath("/admin/system");
  revalidatePath("/status");
  return inc;
}

export async function opsPostIncidentUpdate(input: { incidentId: string; status: IncidentStatus; message: string }) {
  await requireSuperAdmin();
  await tinyDelay();
  const inc = postIncidentUpdate(input.incidentId, input.status, input.message);
  revalidatePath("/admin/incidents");
  revalidatePath("/admin/system");
  revalidatePath("/status");
  return inc;
}

// ---------- Tickets ----------

export async function opsSetTicketStatus(input: { ticketId: string; status: TicketStatus }) {
  await requireSuperAdmin();
  await tinyDelay();
  const t = setTicketStatus(input.ticketId, input.status);
  revalidatePath("/admin/support");
  return t;
}

// ---------- Impersonation ----------

export async function opsStartImpersonation(input: { schoolId: string; schoolName: string; reason: string; ticketNumber?: string }) {
  const user = await requireSuperAdmin();
  await tinyDelay();
  if (!input.reason || input.reason.length < 5) {
    throw new Error("A reason (≥ 5 chars) is required so the audit log is meaningful.");
  }
  const entry = recordImpersonation({
    superAdminEmail: user.email ?? "ops@vidiyasetu",
    schoolId: input.schoolId,
    schoolName: input.schoolName,
    reason: input.reason,
    ticketNumber: input.ticketNumber,
  });
  revalidatePath(`/admin/schools/${input.schoolId}`);
  return entry;
}

export async function opsEndImpersonation(impersonationId: string) {
  await requireSuperAdmin();
  await tinyDelay();
  const entry = endImpersonation(impersonationId);
  revalidatePath("/admin/schools");
  return entry;
}
