/**
 * Provider-agnostic WhatsApp service types. All adapters (AiSensy, Mock,
 * future Twilio/Meta WABA) implement {@link WhatsAppProvider}.
 */

export type TemplateName =
  | "attendance_absent"
  | "fee_due"
  | "fee_paid_confirmation"
  | "homework_new"
  | "exam_scheduled"
  | "result_published"
  | "notice_general"
  | "payment_link"
  | "welcome_parent"
  | "low_attendance_warning";

export type DeliveryStatus =
  | "QUEUED"
  | "SENT"
  | "DELIVERED"
  | "READ"
  | "FAILED";

export interface WhatsAppMessage {
  id: string;
  /** 10-digit Indian number, no +91. We normalize before send. */
  to: string;
  template: TemplateName | string;
  variables: Record<string, string>;
  /** Optional ISO timestamp; processor only sends after this time. */
  scheduledFor?: string | null;
  /** Optional URL to a media file (image/pdf) — for sendMedia. */
  mediaUrl?: string | null;
  attempts: number;
  status: DeliveryStatus;
  errorMessage?: string | null;
  providerMessageId?: string | null;
  createdAt: string;
  sentAt?: string | null;
  deliveredAt?: string | null;
  readAt?: string | null;
  /** Tag used for analytics + log filtering ("attendance", "fees", "broadcast"). */
  category?: string;
}

export interface SendResult {
  ok: number;
  failed: number;
  messages: WhatsAppMessage[];
}

export interface SendInput {
  to: string;
  template: TemplateName | string;
  variables: Record<string, string>;
  mediaUrl?: string | null;
  category?: string;
}

export interface WhatsAppProvider {
  name: string;
  sendTemplate(message: WhatsAppMessage): Promise<{ providerMessageId: string }>;
  sendMedia(message: WhatsAppMessage): Promise<{ providerMessageId: string }>;
  getDeliveryStatus(providerMessageId: string): Promise<DeliveryStatus>;
}

export interface AutoTriggers {
  attendance_absent: boolean;
  fee_due: boolean;
  fee_paid_confirmation: boolean;
  homework_new: boolean;
  exam_scheduled: boolean;
  result_published: boolean;
  notice_general: boolean;
  low_attendance_warning: boolean;
  welcome_parent: boolean;
}

export interface QuietHours {
  enabled: boolean;
  /** "HH:mm" 24h format */
  start: string; // 22:00
  end: string;   // 07:00
}
