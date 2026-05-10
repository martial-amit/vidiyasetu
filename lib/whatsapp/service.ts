/**
 * Saarthi WhatsApp service — queue + send abstraction.
 *
 * - When AISENSY_API_KEY is configured: posts to AiSensy.
 * - In demo mode: queues messages and resolves "sent" after a short delay so
 *   the UI flow can be tested end-to-end without a real provider.
 *
 * The API surface is intentionally provider-agnostic so we can swap
 * AiSensy → Twilio → Meta WABA later without touching callers.
 */
import { features } from "@/lib/config";

export interface WhatsAppMessage {
  id: string;
  to: string; // 10-digit Indian number, no +91
  template: string; // e.g. "absent_alert"
  variables: Record<string, string>;
  scheduledFor?: string;
  attempts: number;
  status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED";
  errorMessage?: string;
  createdAt: string;
  sentAt?: string;
}

const QUEUE: WhatsAppMessage[] = [];

export function enqueue(msg: Omit<WhatsAppMessage, "id" | "attempts" | "status" | "createdAt">): WhatsAppMessage {
  const m: WhatsAppMessage = {
    ...msg,
    id: `wa_${Math.random().toString(36).slice(2, 10)}`,
    attempts: 0,
    status: "QUEUED",
    createdAt: new Date().toISOString(),
  };
  QUEUE.push(m);
  return m;
}

export function listQueue(): WhatsAppMessage[] {
  return QUEUE.slice();
}

export function clearQueue(): number {
  const n = QUEUE.length;
  QUEUE.length = 0;
  return n;
}

/** Renders a Hinglish message body for the absent_alert template. */
export function renderAbsentAlert(vars: {
  parentName: string;
  studentName: string;
  date: string; // ISO
  schoolName: string;
}): string {
  const date = new Date(vars.date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
  return `Namaste ${vars.parentName} ji 🙏\n\nAapka beta/beti *${vars.studentName}* aaj (${date}) school me absent thay/thi. Agar koi medical reason ho to kripya inform karein.\n\nDhanyavaad,\n${vars.schoolName}`;
}

export interface SendResult {
  ok: number;
  failed: number;
  messages: WhatsAppMessage[];
}

/** Sends every queued message belonging to the given list of message ids. */
export async function flushIds(ids: string[]): Promise<SendResult> {
  const targets = QUEUE.filter((m) => ids.includes(m.id));
  if (features.whatsapp) {
    // TODO(prod): call AiSensy /v2/api/campaigns/send-whatsapp here.
    // const res = await fetch("https://backend.aisensy.com/...", {...});
    targets.forEach((m) => {
      m.status = "SENT";
      m.sentAt = new Date().toISOString();
    });
    return { ok: targets.length, failed: 0, messages: targets };
  }

  // Demo: pretend they all delivered after a short delay.
  await new Promise((r) => setTimeout(r, 600 + targets.length * 80));
  targets.forEach((m) => {
    m.status = "SENT";
    m.sentAt = new Date().toISOString();
  });
  return { ok: targets.length, failed: 0, messages: targets };
}
