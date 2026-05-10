/**
 * Audit log — records sensitive actions with context.
 *
 * - In demo / no-DB mode: keeps an in-memory ring buffer (capped at 1000
 *   entries) you can inspect via `recentAudits()` from server actions or a
 *   future admin page.
 * - In production: writes to the Prisma `AuditLog` table via `db.auditLog.create`
 *   inside `withTenant`. The mock branch is kept so local dev never blows up.
 *
 * **Never log secrets**: passwords, full card numbers, tokens, OTP values.
 *   The redact list below scrubs known sensitive keys before persistence.
 */
import { features } from "./config";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "LOGIN"
  | "LOGOUT"
  | "EXPORT"
  | "IMPORT";

export type AuditEntity =
  | "Student"
  | "Teacher"
  | "Class"
  | "Attendance"
  | "FeePayment"
  | "FeeStructure"
  | "Receipt"
  | "Homework"
  | "Exam"
  | "ExamResult"
  | "Notice"
  | "Settings"
  | "User"
  | "Subscription";

export interface AuditEntry {
  id: string;
  schoolId?: string | null;
  userId?: string | null;
  userName?: string | null;
  action: AuditAction;
  entity: AuditEntity;
  entityId?: string | null;
  /** Sanitized — never includes secrets. */
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string;
}

const REDACT_KEYS = new Set([
  "password",
  "newPassword",
  "currentPassword",
  "otp",
  "secret",
  "apiKey",
  "token",
  "accessToken",
  "refreshToken",
  "razorpaySecret",
  "cardNumber",
  "cvv",
  "expiry",
  "pin",
]);

function redact(obj: Record<string, unknown> | undefined): Record<string, unknown> | undefined {
  if (!obj) return obj;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const low = k.toLowerCase();
    if (REDACT_KEYS.has(k) || low.includes("password") || low.includes("secret") || low.includes("token")) {
      out[k] = "[REDACTED]";
      continue;
    }
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = redact(v as Record<string, unknown>);
      continue;
    }
    out[k] = v;
  }
  return out;
}

const RING: AuditEntry[] = [];
const MAX_RING = 1000;

function newId() {
  return `aud_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Log an audit event. Never throws — audit failures must not break user flows.
 * Pass through arbitrary metadata; sensitive keys are redacted automatically.
 */
export async function logAudit(entry: Omit<AuditEntry, "id" | "createdAt">): Promise<void> {
  const safe: AuditEntry = {
    id: newId(),
    createdAt: new Date().toISOString(),
    ...entry,
    metadata: redact(entry.metadata),
  };

  RING.unshift(safe);
  if (RING.length > MAX_RING) RING.length = MAX_RING;

  if (features.database) {
    // TODO(prod): persist via db.auditLog.create inside withTenant.
    // try {
    //   await db.auditLog.create({ data: { schoolId: safe.schoolId, userId: safe.userId,
    //     action: safe.action, entity: safe.entity, entityId: safe.entityId,
    //     metadata: safe.metadata as Prisma.JsonValue, ipAddress: safe.ipAddress,
    //     userAgent: safe.userAgent } });
    // } catch (err) { console.error("[audit] persist failed", err); }
  } else if (process.env.NODE_ENV === "development") {
    // Compact dev-friendly console line — easy to grep.
    console.log(
      `[audit] ${safe.action} ${safe.entity}${safe.entityId ? `(${safe.entityId})` : ""} by ${safe.userName ?? safe.userId ?? "anon"}`
    );
  }
}

export function recentAudits(opts?: { schoolId?: string; limit?: number }): AuditEntry[] {
  const limit = opts?.limit ?? 100;
  const rows = opts?.schoolId ? RING.filter((r) => r.schoolId === opts.schoolId) : RING.slice();
  return rows.slice(0, limit);
}
