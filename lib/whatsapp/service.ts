/**
 * Legacy entrypoint — kept for callers still importing from
 * "@/lib/whatsapp/service". New code should use "@/lib/whatsapp".
 */
export {
  clearQueue,
  enqueue,
  getDeliveryStatus,
  listQueue,
  processQueue,
  renderTemplate,
  sendMedia,
  sendTemplate,
  bulkSend,
} from "./index";
export type { WhatsAppMessage, SendResult } from "./types";

import { renderTemplate } from "./templates";
/** Deprecated: prefer renderTemplate("attendance_absent", vars). Kept for back-compat. */
export function renderAbsentAlert(vars: {
  parentName: string;
  studentName: string;
  date: string;
  schoolName: string;
}): string {
  return renderTemplate("attendance_absent", vars as unknown as Record<string, string>);
}

export { sendBulkByIds as flushIds } from "./compat";
