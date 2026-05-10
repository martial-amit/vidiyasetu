import type { WhatsAppMessage, WhatsAppProvider, DeliveryStatus } from "../types";

/**
 * AiSensy adapter — production-ready surface, but actual API calls are guarded
 * so dev environments without keys never hit the network. Replace the URL
 * + payload to match AiSensy's current /v1/messaging endpoint when you're
 * sure of the version (their docs change).
 *
 * Reference: https://wiki.aisensy.com/
 */

const BASE_URL = "https://backend.aisensy.com";

function authHeader() {
  const key = process.env.AISENSY_API_KEY;
  if (!key) throw new Error("AISENSY_API_KEY missing");
  return { Authorization: `Bearer ${key}` };
}

export const AiSensyProvider: WhatsAppProvider = {
  name: "aisensy",
  async sendTemplate(message: WhatsAppMessage) {
    const res = await fetch(`${BASE_URL}/v1/messaging/send-template`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader() },
      body: JSON.stringify({
        to: `91${message.to}`,
        template: message.template,
        variables: message.variables,
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`AiSensy ${res.status}: ${await res.text().catch(() => "")}`);
    const body = (await res.json()) as { messageId?: string; id?: string };
    return { providerMessageId: body.messageId ?? body.id ?? "unknown" };
  },
  async sendMedia(message: WhatsAppMessage) {
    const res = await fetch(`${BASE_URL}/v1/messaging/send-media`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader() },
      body: JSON.stringify({
        to: `91${message.to}`,
        mediaUrl: message.mediaUrl,
        caption: message.variables?.caption ?? "",
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`AiSensy ${res.status}`);
    const body = (await res.json()) as { messageId?: string };
    return { providerMessageId: body.messageId ?? "unknown" };
  },
  async getDeliveryStatus(providerMessageId: string): Promise<DeliveryStatus> {
    const res = await fetch(`${BASE_URL}/v1/messaging/status/${providerMessageId}`, {
      headers: { ...authHeader() },
      cache: "no-store",
    });
    if (!res.ok) return "FAILED";
    const body = (await res.json()) as { status?: string };
    const s = (body.status ?? "").toUpperCase();
    if (s === "READ") return "READ";
    if (s === "DELIVERED") return "DELIVERED";
    if (s === "SENT") return "SENT";
    if (s === "FAILED") return "FAILED";
    return "QUEUED";
  },
};
