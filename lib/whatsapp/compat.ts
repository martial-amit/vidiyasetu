/** Compat shim for older callers that pass message ids around (e.g. attendance flow). */
import { listQueue, getDeliveryStatus } from "./index";
import type { SendResult, WhatsAppMessage } from "./types";

export async function sendBulkByIds(ids: string[]): Promise<SendResult> {
  const queue = listQueue();
  const targets = queue.filter((m: WhatsAppMessage) => ids.includes(m.id));
  // The processor already handles sending — this just polls statuses.
  let ok = 0;
  let failed = 0;
  for (const m of targets) {
    const status = await getDeliveryStatus(m.id);
    if (status === "FAILED") failed++;
    else ok++;
  }
  return { ok, failed, messages: targets };
}
