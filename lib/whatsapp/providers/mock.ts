import type { WhatsAppMessage, WhatsAppProvider } from "../types";
import { renderTemplate } from "../templates";

/**
 * Dev/demo provider. Doesn't actually send anything — logs to console and
 * pretends delivery progresses through SENT → DELIVERED over a few seconds.
 */
export const MockProvider: WhatsAppProvider = {
  name: "mock",
  async sendTemplate(message: WhatsAppMessage) {
    const body = renderTemplate(message.template, message.variables);
    console.log(`[whatsapp:mock] → +91${message.to} (${message.template})\n${body}\n`);
    return { providerMessageId: `mock_${Math.random().toString(36).slice(2, 12)}` };
  },
  async sendMedia(message: WhatsAppMessage) {
    console.log(`[whatsapp:mock:media] → +91${message.to} (${message.mediaUrl})`);
    return { providerMessageId: `mock_${Math.random().toString(36).slice(2, 12)}` };
  },
  async getDeliveryStatus(providerMessageId: string) {
    // Pseudo-progressed status based on id hash
    const hash = providerMessageId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    return hash % 7 === 0 ? "READ" : hash % 3 === 0 ? "DELIVERED" : "SENT";
  },
};
