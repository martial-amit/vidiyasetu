"use server";

import { revalidatePath } from "next/cache";
import {
  bulkSend,
  enqueue,
  getSettings,
  listQueue,
  updateQuietHours,
  updateTriggers,
  type AutoTriggers,
  type QuietHours,
  type SendInput,
  type TemplateName,
  type DeliveryStatus,
  type WhatsAppMessage,
} from "@/lib/whatsapp";
import { listClasses, listStudents } from "@/lib/mock-store";

function tinyDelay(ms = 220) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 200));
}

export interface BroadcastTarget {
  audience: "ALL" | "PARENTS" | "TEACHERS" | "CLASS";
  classIds?: string[];
}

export async function previewBroadcast(target: BroadcastTarget): Promise<{
  recipientCount: number;
  sample: { name: string; phone: string }[];
}> {
  await tinyDelay(120);
  if (target.audience === "TEACHERS") {
    return {
      recipientCount: 4,
      sample: [
        { name: "Sunita Sharma", phone: "9876500001" },
        { name: "Ramesh Verma", phone: "9876500002" },
      ],
    };
  }
  const all = listStudents({ pageSize: 5000 }).rows;
  const target_ids = target.classIds ?? [];
  const filtered =
    target.audience === "CLASS"
      ? all.filter((s) => s.classId && target_ids.includes(s.classId))
      : all;
  const recipients = filtered
    .map((s) => s.parents.find((p) => p.isPrimary) ?? s.parents[0])
    .filter((p): p is NonNullable<typeof p> => !!p);
  return {
    recipientCount: recipients.length,
    sample: recipients.slice(0, 5).map((p) => ({ name: p.name, phone: p.phone })),
  };
}

export async function sendBroadcast(input: {
  template: TemplateName;
  variables: Record<string, string>;
  target: BroadcastTarget;
}): Promise<{ queued: number }> {
  await tinyDelay();
  const all = listStudents({ pageSize: 5000 }).rows;
  const target_ids = input.target.classIds ?? [];
  let recipients: { studentName: string; parentName: string; phone: string }[] = [];

  if (input.target.audience === "TEACHERS") {
    recipients = [
      { studentName: "—", parentName: "Sunita Sharma", phone: "9876500001" },
      { studentName: "—", parentName: "Ramesh Verma", phone: "9876500002" },
      { studentName: "—", parentName: "Anjali Kapoor", phone: "9876500003" },
      { studentName: "—", parentName: "Vikram Singh", phone: "9876500004" },
    ];
  } else {
    const filtered =
      input.target.audience === "CLASS"
        ? all.filter((s) => s.classId && target_ids.includes(s.classId))
        : all;
    for (const s of filtered) {
      const p = s.parents.find((x) => x.isPrimary) ?? s.parents[0];
      if (!p) continue;
      recipients.push({ studentName: s.fullName, parentName: p.name, phone: p.phone });
    }
  }

  const items: SendInput[] = recipients.map((r) => ({
    to: r.phone,
    template: input.template,
    variables: { ...input.variables, parentName: r.parentName, studentName: r.studentName },
    category: "broadcast",
  }));

  // Don't await — drop into queue and let cron processor send.
  void bulkSend(items);

  revalidatePath("/dashboard/admin/communications");
  return { queued: items.length };
}

export async function sendOneOff(input: {
  to: string;
  template: TemplateName;
  variables: Record<string, string>;
}): Promise<WhatsAppMessage> {
  return enqueue({ ...input, category: "manual" });
}

export async function listMessages(opts?: {
  status?: DeliveryStatus | "ALL";
  category?: string | "ALL";
  limit?: number;
}): Promise<WhatsAppMessage[]> {
  return listQueue({
    status: opts?.status === "ALL" ? undefined : opts?.status,
    category: opts?.category === "ALL" ? undefined : opts?.category,
    limit: opts?.limit ?? 100,
  });
}

export async function getCommSettings() {
  return getSettings();
}

export async function setCommTriggers(next: Partial<AutoTriggers>) {
  return updateTriggers(next);
}

export async function setCommQuietHours(next: Partial<QuietHours>) {
  return updateQuietHours(next);
}

export async function classesForBroadcast() {
  return listClasses().map((c) => ({ id: c.id, name: c.name, studentCount: c.studentCount }));
}
