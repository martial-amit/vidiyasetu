/**
 * Friendly error helper. Maps technical errors to bilingual user
 * messages in the canonical "[What] [Why] [Action]" format the team
 * agreed on:
 *
 *   "Attendance save nahi ho payi. Internet check karein aur dobara
 *    try karein. Agar problem rahe to support contact karein."
 *
 * Two entry points:
 *   - friendly(code, opts?) — when the caller already knows the
 *     domain (typed-error code from a server action).
 *   - friendlyFromError(err, fallback) — when all the caller has is
 *     a thrown Error / unknown. Inspects message strings and Error
 *     subclass names to pick the right key.
 *
 * Rules:
 *   - Default to Hindi-Roman first sentence + English second sentence —
 *     this is how WhatsApp parents read.
 *   - Always end with a concrete next action ("Retry", "Contact
 *     support", "Different number try karein").
 *   - Never expose stack traces, SQL fragments, or internal IDs.
 */

export interface FriendlyError {
  /** Short title for toast headings */
  title: string;
  /** Longer description for the toast body */
  description: string;
  /** When `true`, the user should be told it's safe to retry */
  retryable: boolean;
}

export type FriendlyErrorKey =
  // Generic
  | "GENERIC"
  | "NETWORK"
  | "TIMEOUT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "QUOTA_EXCEEDED"
  // Attendance
  | "ATTENDANCE_FUTURE_DATE"
  | "ATTENDANCE_BAD_DATE"
  | "ATTENDANCE_NO_STUDENTS"
  // Fees
  | "FEES_INVALID_AMOUNT"
  | "FEES_OVERPAYMENT"
  | "FEES_ALREADY_PAID"
  | "FEES_NO_PAYMENTS"
  | "FEES_RAZORPAY_DOWN"
  // Students
  | "STUDENT_DUPLICATE_ADMISSION_NO"
  | "STUDENT_INVALID_PHONE"
  | "STUDENT_MISSING_PARENT"
  // WhatsApp
  | "WHATSAPP_PROVIDER_DOWN"
  | "WHATSAPP_PHONE_INVALID"
  // Files / uploads
  | "FILE_TOO_LARGE"
  | "FILE_BAD_TYPE";

const MAP: Record<FriendlyErrorKey, FriendlyError> = {
  GENERIC: {
    title: "Kuch galat ho gaya",
    description: "Dobara try karein. Agar problem rahe to support@vidiyasetu.school contact karein.",
    retryable: true,
  },
  NETWORK: {
    title: "Internet connection nahi mil raha",
    description: "Aapka Wi-Fi ya mobile data check karein, phir refresh karein.",
    retryable: true,
  },
  TIMEOUT: {
    title: "Server jawab nahi de raha",
    description: "Server thoda busy hai. 30 second baad dobara try karein.",
    retryable: true,
  },
  UNAUTHORIZED: {
    title: "Session expire ho gaya",
    description: "Suraksha ke liye dobara sign in karein.",
    retryable: false,
  },
  FORBIDDEN: {
    title: "Permission nahi hai",
    description: "Yeh kaam karne ke liye aapke account ko aur permissions chahiye. Admin ko bolen.",
    retryable: false,
  },
  NOT_FOUND: {
    title: "Record mil nahi paayi",
    description: "Page refresh karein — ho sakta hai kisi aur ne delete kar di ho.",
    retryable: false,
  },
  RATE_LIMITED: {
    title: "Bahut zyada try kar liye",
    description: "Ek minute ruk ke dobara try karein.",
    retryable: true,
  },
  QUOTA_EXCEEDED: {
    title: "Plan limit poori ho gayi",
    description: "Aapka school is mahine ki limit cross kar chuka hai. Plan upgrade karein ya kal try karein.",
    retryable: false,
  },
  ATTENDANCE_FUTURE_DATE: {
    title: "Future date nahi chal sakti",
    description: "Attendance sirf aaj ya kisi past date ke liye mark kar sakte hain.",
    retryable: false,
  },
  ATTENDANCE_BAD_DATE: {
    title: "Date format galat hai",
    description: "Date YYYY-MM-DD format me honi chahiye (jaise 2026-05-10).",
    retryable: false,
  },
  ATTENDANCE_NO_STUDENTS: {
    title: "Class me students nahi hain",
    description: "Pehle students add karein, fir attendance mark karein.",
    retryable: false,
  },
  FEES_INVALID_AMOUNT: {
    title: "Amount sahi nahi hai",
    description: "Amount zero ya negative nahi ho sakti.",
    retryable: false,
  },
  FEES_OVERPAYMENT: {
    title: "Amount due se zyada hai",
    description: "Sirf jitna due hai utna hi collect karein. Excess payment ke liye refund flow alag hai.",
    retryable: false,
  },
  FEES_ALREADY_PAID: {
    title: "Pehle se paid hai",
    description: "Selected fees already PAID hain. Refund ke liye support contact karein.",
    retryable: false,
  },
  FEES_NO_PAYMENTS: {
    title: "Fee record mil nahi paayi",
    description: "Page refresh karein aur dobara try karein.",
    retryable: true,
  },
  FEES_RAZORPAY_DOWN: {
    title: "Razorpay abhi available nahi hai",
    description: "Online payment temporarily down hai. Cash/cheque/UPI direct se collect karein, ya 5 minute baad try karein.",
    retryable: true,
  },
  STUDENT_DUPLICATE_ADMISSION_NO: {
    title: "Admission number pehle se kisi ka hai",
    description: "Naya unique admission number try karein.",
    retryable: false,
  },
  STUDENT_INVALID_PHONE: {
    title: "Phone number sahi nahi hai",
    description: "10-digit Indian mobile number daalein (jaise 9876543210).",
    retryable: false,
  },
  STUDENT_MISSING_PARENT: {
    title: "Parent contact zaroori hai",
    description: "Kam se kam ek parent ka naam aur phone dijiye.",
    retryable: false,
  },
  WHATSAPP_PROVIDER_DOWN: {
    title: "WhatsApp service abhi down hai",
    description: "Messages queue ho rahe hain — service restore hote hi auto-send ho jayenge.",
    retryable: false,
  },
  WHATSAPP_PHONE_INVALID: {
    title: "Parent ka phone WhatsApp pe nahi hai",
    description: "Ya number galat hai, ya WhatsApp install nahi. Parent ko call karke confirm karein.",
    retryable: false,
  },
  FILE_TOO_LARGE: {
    title: "File bahut badi hai",
    description: "Maximum 5 MB ki file upload kar sakte hain. File compress karein ya chhoti file try karein.",
    retryable: false,
  },
  FILE_BAD_TYPE: {
    title: "File type allowed nahi hai",
    description: "Sirf JPG, PNG, ya PDF files upload kar sakte hain.",
    retryable: false,
  },
};

export function friendly(key: FriendlyErrorKey, override?: Partial<FriendlyError>): FriendlyError {
  return { ...MAP[key], ...override };
}

/**
 * Translates a thrown Error / unknown into a friendly message.
 * Heuristic — looks at message contents and Error name. Always returns
 * something usable; falls back to GENERIC.
 */
export function friendlyFromError(err: unknown, fallbackKey: FriendlyErrorKey = "GENERIC"): FriendlyError {
  if (!err) return MAP[fallbackKey];
  const message = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : "";

  if (name === "FeeCollectionError") {
    if (/INVALID_AMOUNT/.test(message)) return MAP.FEES_INVALID_AMOUNT;
    if (/OVERPAYMENT/.test(message) || /exceeds total due/i.test(message)) return MAP.FEES_OVERPAYMENT;
    if (/already paid/i.test(message)) return MAP.FEES_ALREADY_PAID;
    if (/not found/i.test(message)) return MAP.FEES_NO_PAYMENTS;
  }
  if (name === "StudentValidationError") {
    if (/DUPLICATE_ADMISSION_NO/.test(message) || /admission number .* taken/i.test(message))
      return MAP.STUDENT_DUPLICATE_ADMISSION_NO;
    if (/phone/i.test(message)) return MAP.STUDENT_INVALID_PHONE;
    if (/parent/i.test(message)) return MAP.STUDENT_MISSING_PARENT;
  }
  if (name === "QuotaExceededError" || /quota.*exceeded/i.test(message)) return MAP.QUOTA_EXCEEDED;

  if (/future date/i.test(message)) return MAP.ATTENDANCE_FUTURE_DATE;
  if (/calendar date|YYYY-MM-DD/.test(message)) return MAP.ATTENDANCE_BAD_DATE;
  if (/network|fetch failed|failed to fetch/i.test(message)) return MAP.NETWORK;
  if (/timeout|timed out/i.test(message)) return MAP.TIMEOUT;
  if (/unauthori[sz]ed|unauthenticated/i.test(message)) return MAP.UNAUTHORIZED;
  if (/forbidden|permission/i.test(message)) return MAP.FORBIDDEN;
  if (/not found|404/i.test(message)) return MAP.NOT_FOUND;
  if (/rate.?limit|too many requests|429/i.test(message)) return MAP.RATE_LIMITED;

  return MAP[fallbackKey];
}
