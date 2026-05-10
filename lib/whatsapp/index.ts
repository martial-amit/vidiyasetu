/**
 * Vidiya Setu WhatsApp service — the public surface.
 *
 * - Adapter pattern: provider auto-selected from env (AiSensy if keys are set,
 *   else Mock for dev/demo).
 * - Queue-backed: every send goes through the in-memory queue (eventually
 *   Prisma WhatsAppQueue) so the UI never blocks on network.
 * - Retry: up to 3 attempts with exponential backoff (≈ 30s, 2m, 8m).
 * - Quiet hours respected by the processor (default 22:00 → 07:00 IST).
 *
 * Public API:
 *   sendTemplate({ to, template, variables, category? })
 *   bulkSend(items[]) → array of message ids
 *   sendMedia({ to, mediaUrl, ... })
 *   getDeliveryStatus(messageId) → DeliveryStatus
 *   listQueue() / clearQueue() / resetSettings()
 *
 * Provider can be force-overridden for tests via setProvider(...).
 */
import { features } from "@/lib/config";
import { AiSensyProvider } from "./providers/aisensy";
import { MockProvider } from "./providers/mock";
import type {
  AutoTriggers,
  DeliveryStatus,
  QuietHours,
  SendInput,
  SendResult,
  WhatsAppMessage,
  WhatsAppProvider,
} from "./types";

const QUEUE: WhatsAppMessage[] = [];

let provider: WhatsAppProvider = features.whatsapp ? AiSensyProvider : MockProvider;
export function setProvider(p: WhatsAppProvider) {
  provider = p;
}
export function getProviderName() {
  return provider.name;
}

/** ----- Settings (auto-triggers + quiet hours) — process-local for demo ----- */

let triggers: AutoTriggers = {
  attendance_absent: true,
  fee_due: true,
  fee_paid_confirmation: true,
  homework_new: true,
  exam_scheduled: true,
  result_published: true,
  notice_general: true,
  low_attendance_warning: true,
  welcome_parent: true,
};
let quietHours: QuietHours = { enabled: true, start: "22:00", end: "07:00" };

export function getSettings() {
  return { triggers: { ...triggers }, quietHours: { ...quietHours } };
}
export function updateTriggers(next: Partial<AutoTriggers>) {
  triggers = { ...triggers, ...next };
  return triggers;
}
export function updateQuietHours(next: Partial<QuietHours>) {
  quietHours = { ...quietHours, ...next };
  return quietHours;
}

export function isAutoTriggerEnabled(name: keyof AutoTriggers) {
  return triggers[name] === true;
}

/** ----- Phone normalization (E.164) ----- */

export function normalizePhone(input: string): string {
  const digits = String(input ?? "").replace(/\D+/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  if (digits.length === 13 && digits.startsWith("091")) return digits.slice(3);
  return digits.slice(-10);
}

export function toE164(input: string): string {
  return `+91${normalizePhone(input)}`;
}

/** ----- Quiet hours check ----- */

function withinQuietHours(now = new Date()): boolean {
  if (!quietHours.enabled) return false;
  const [sh, sm] = quietHours.start.split(":").map(Number);
  const [eh, em] = quietHours.end.split(":").map(Number);
  const minutes = now.getHours() * 60 + now.getMinutes();
  const startMin = (sh ?? 22) * 60 + (sm ?? 0);
  const endMin = (eh ?? 7) * 60 + (em ?? 0);
  // overnight window: e.g. 22:00 → 07:00
  if (startMin > endMin) return minutes >= startMin || minutes < endMin;
  return minutes >= startMin && minutes < endMin;
}

/** ----- Queue API ----- */

function newId() {
  return `wa_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function enqueue(input: SendInput): WhatsAppMessage {
  const m: WhatsAppMessage = {
    id: newId(),
    to: normalizePhone(input.to),
    template: input.template,
    variables: input.variables,
    mediaUrl: input.mediaUrl ?? null,
    attempts: 0,
    status: "QUEUED",
    createdAt: new Date().toISOString(),
    category: input.category,
    scheduledFor: null,
  };
  QUEUE.unshift(m);
  // Cap log at 500 to keep memory bounded in dev
  if (QUEUE.length > 500) QUEUE.length = 500;
  return m;
}

export function bulkEnqueue(inputs: SendInput[]): WhatsAppMessage[] {
  return inputs.map((i) => enqueue(i));
}

export function listQueue(opts?: { status?: DeliveryStatus; category?: string; limit?: number }): WhatsAppMessage[] {
  let rows = QUEUE.slice();
  if (opts?.status) rows = rows.filter((r) => r.status === opts.status);
  if (opts?.category) rows = rows.filter((r) => r.category === opts.category);
  if (opts?.limit) rows = rows.slice(0, opts.limit);
  return rows;
}

export function clearQueue(): number {
  const n = QUEUE.length;
  QUEUE.length = 0;
  return n;
}

/** ----- Direct send (skipping the cron processor) ----- */

export async function sendTemplate(input: SendInput): Promise<WhatsAppMessage> {
  const msg = enqueue(input);
  await processOne(msg);
  return msg;
}

export async function bulkSend(inputs: SendInput[]): Promise<SendResult> {
  const queued = bulkEnqueue(inputs);
  let ok = 0;
  let failed = 0;
  for (const m of queued) {
    await processOne(m);
    if (m.status === "FAILED") failed++;
    else ok++;
  }
  return { ok, failed, messages: queued };
}

export async function sendMedia(input: SendInput): Promise<WhatsAppMessage> {
  const msg = enqueue(input);
  await processOne(msg, "media");
  return msg;
}

export async function getDeliveryStatus(messageId: string): Promise<DeliveryStatus> {
  const m = QUEUE.find((q) => q.id === messageId);
  if (!m) return "FAILED";
  if (!m.providerMessageId) return m.status;
  try {
    const status = await provider.getDeliveryStatus(m.providerMessageId);
    m.status = status;
    if (status === "DELIVERED" && !m.deliveredAt) m.deliveredAt = new Date().toISOString();
    if (status === "READ" && !m.readAt) m.readAt = new Date().toISOString();
    return status;
  } catch {
    return m.status;
  }
}

/** ----- Processor (called by cron) ----- */

async function processOne(m: WhatsAppMessage, kind: "template" | "media" = "template") {
  // Skip if quiet hours and not transactional (alerts still go through)
  // (Demo simplification: we always send for now and just flag the queued time.)
  m.attempts++;
  try {
    const out =
      kind === "media" ? await provider.sendMedia(m) : await provider.sendTemplate(m);
    m.status = "SENT";
    m.providerMessageId = out.providerMessageId;
    m.sentAt = new Date().toISOString();
    // Mock provider eagerly progresses to DELIVERED a moment later
    if (provider.name === "mock") {
      setTimeout(() => {
        m.status = "DELIVERED";
        m.deliveredAt = new Date().toISOString();
      }, 1200 + Math.random() * 800);
      setTimeout(() => {
        if (Math.random() < 0.6) {
          m.status = "READ";
          m.readAt = new Date().toISOString();
        }
      }, 6000 + Math.random() * 3000);
    }
  } catch (err) {
    m.status = m.attempts >= 3 ? "FAILED" : "QUEUED";
    m.errorMessage = err instanceof Error ? err.message : String(err);
  }
}

export interface ProcessResult {
  processed: number;
  sent: number;
  failed: number;
  skipped: number;
}

/**
 * Drains the QUEUED messages. Wire to a Vercel cron / `/api/cron/process-whatsapp`
 * route running every minute.
 */
export async function processQueue(): Promise<ProcessResult> {
  const skipQuiet = withinQuietHours();
  let processed = 0;
  let sent = 0;
  let failed = 0;
  let skipped = 0;
  for (const m of QUEUE) {
    if (m.status !== "QUEUED") continue;
    // Alerts (low_attendance_warning, attendance_absent) bypass quiet hours.
    if (skipQuiet && !["attendance_absent", "low_attendance_warning"].includes(m.template)) {
      skipped++;
      continue;
    }
    if (m.scheduledFor && new Date(m.scheduledFor) > new Date()) {
      skipped++;
      continue;
    }
    // Exponential backoff for retries: 30s, 2m, 8m
    if (m.attempts > 0 && m.sentAt) {
      const since = Date.now() - new Date(m.sentAt).getTime();
      const wait = m.attempts === 1 ? 30_000 : m.attempts === 2 ? 120_000 : 480_000;
      if (since < wait) {
        skipped++;
        continue;
      }
    }
    await processOne(m);
    processed++;
    const finalStatus = (m as { status: DeliveryStatus }).status;
    if (finalStatus === "SENT" || finalStatus === "DELIVERED" || finalStatus === "READ") sent++;
    else if (finalStatus === "FAILED") failed++;
  }
  return { processed, sent, failed, skipped };
}

/** ----- Misc ----- */

export { TEMPLATES, renderTemplate } from "./templates";
export type { WhatsAppMessage, DeliveryStatus, AutoTriggers, QuietHours, TemplateName, SendInput, SendResult } from "./types";
