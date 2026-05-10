/**
 * WhatsApp parent bot. Handles incoming messages from parents on the
 * school's WhatsApp number, identifies them by phone, parses intent
 * (English + Hindi keywords), and replies with structured data pulled
 * from the existing domain stores.
 *
 * Architecture:
 *   - parseIntent(text) -> Intent
 *   - findParentContext(phone) -> { parent, students[] }
 *   - buildReply(intent, context) -> BotReply (text + optional buttons)
 *
 * The webhook in /api/whatsapp/bot wires the three together. Voice
 * messages are stubbed (transcription returns the original mediaUrl
 * with a TODO). Production will plug in OpenAI Whisper or Sarvam AI.
 */
import { listStudents } from "./mock-store";
import { listPaymentsForStudent } from "./fees-store";
import { listHomeworkForStudent } from "./homework-store";
import { listResultsForStudent } from "./exams-store";
import { listNotices } from "./notices-store";
import { schoolDailySummary, todayISO } from "./attendance-store";

export type IntentCode =
  | "GREETING"
  | "ATTENDANCE"
  | "FEES"
  | "HOMEWORK"
  | "RESULT"
  | "NOTICE"
  | "HELP"
  | "UNKNOWN";

export type Language = "en" | "hi";

export interface ParsedIntent {
  code: IntentCode;
  language: Language;
  /** When multiple children are present, the parent can scope to one */
  studentSelector?: string;
  /** Original text for audit */
  raw: string;
}

const HINDI_KEYWORDS: Record<IntentCode, string[]> = {
  GREETING: ["namaste", "namaskar", "pranam", "hi", "hello"],
  ATTENDANCE: ["haazri", "haziri", "upasthiti", "attendance"],
  FEES: ["fees", "fee", "shulk", "paisa", "payment"],
  HOMEWORK: ["homework", "grih kary", "grihkarya", "kaam", "kaarya"],
  RESULT: ["result", "natija", "marks", "ank"],
  NOTICE: ["notice", "soochna", "suchna", "announcement"],
  HELP: ["help", "madad", "sahayata"],
  UNKNOWN: [],
};

const ENGLISH_KEYWORDS: Record<IntentCode, string[]> = {
  GREETING: ["hi", "hello", "hey", "good morning", "good evening"],
  ATTENDANCE: ["attendance", "present", "absent", "haazri"],
  FEES: ["fee", "fees", "pay", "payment", "due", "balance"],
  HOMEWORK: ["homework", "hw", "assignment"],
  RESULT: ["result", "marks", "score", "report"],
  NOTICE: ["notice", "announcement", "news", "update"],
  HELP: ["help", "menu", "options"],
  UNKNOWN: [],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s\u0900-\u097F]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function detectLanguage(tokens: string[]): Language {
  // If any token contains Devanagari, it's Hindi. Otherwise we look for
  // common transliterated Hindi keywords.
  const hasDevanagari = tokens.some((t) => /[\u0900-\u097F]/.test(t));
  if (hasDevanagari) return "hi";
  const hindiHits = tokens.filter((t) =>
    Object.values(HINDI_KEYWORDS).some((bucket) => bucket.includes(t))
  ).length;
  const englishHits = tokens.filter((t) =>
    Object.values(ENGLISH_KEYWORDS).some((bucket) => bucket.includes(t))
  ).length;
  return hindiHits > englishHits ? "hi" : "en";
}

export function parseIntent(text: string): ParsedIntent {
  const raw = text.trim();
  const tokens = tokenize(raw);
  const language = detectLanguage(tokens);
  const dictionary = language === "hi" ? HINDI_KEYWORDS : ENGLISH_KEYWORDS;
  // Score each intent by how many of its keywords appear
  const scores: Array<[IntentCode, number]> = (Object.keys(dictionary) as IntentCode[]).map((code) => {
    const hits = dictionary[code].filter((kw) => tokens.includes(kw)).length;
    return [code, hits];
  });
  scores.sort((a, b) => b[1] - a[1]);
  const top = scores[0];
  const code: IntentCode = !top || top[1] === 0 ? (raw.length === 0 ? "GREETING" : "UNKNOWN") : top[0];
  return { code, language, raw };
}

export interface ParentContext {
  parent: { name: string; phone: string };
  students: Array<{
    id: string;
    fullName: string;
    className: string | null;
    classId: string | null;
    avatarUrl: string | null;
  }>;
}

export function findParentContext(phone: string): ParentContext | null {
  // Normalise: strip country code, keep last 10 digits
  const digits = phone.replace(/\D/g, "");
  const tail = digits.slice(-10);
  if (tail.length < 10) return null;

  const allStudents = listStudents({ pageSize: 5000 }).rows;
  const linked: ParentContext["students"] = [];
  let parentName = "Parent";
  for (const s of allStudents) {
    const match = s.parents.find((p) => p.phone.replace(/\D/g, "").endsWith(tail));
    if (match) {
      linked.push({ id: s.id, fullName: s.fullName, className: s.className, classId: s.classId, avatarUrl: s.avatarUrl });
      if (linked.length === 1) parentName = match.name;
    }
  }
  if (linked.length === 0) return null;
  return { parent: { name: parentName, phone: tail }, students: linked };
}

// ---------- Reply construction ----------

export interface ReplyButton {
  id: string;
  label: string;
}

export interface BotReply {
  text: string;
  buttons?: ReplyButton[];
  /** Optional list-message rows (AiSensy supports up to 10) */
  list?: { title: string; rows: Array<{ id: string; title: string; description?: string }> };
  language: Language;
}

function rupees(p: number) {
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

const HELP_MENU_BUTTONS: ReplyButton[] = [
  { id: "ATTENDANCE", label: "Attendance" },
  { id: "FEES", label: "Fees" },
  { id: "HOMEWORK", label: "Homework" },
];

const HELP_TEXT_EN = `Hi {{name}}! 👋 I am Vidiya Setu — your school assistant.

Reply with one of these to get instant info:
• *Attendance* — recent attendance
• *Fees* — pending fees + pay link
• *Homework* — today's homework
• *Result* — latest marks
• *Notice* — recent notices

You can type in English or Hindi.`;

const HELP_TEXT_HI = `Namaste {{name}}! 👋 Main Vidiya Setu hoon — aapke school ka assistant.

Inme se koi bhi reply karein:
• *Haazri* — recent attendance
• *Fees* — pending fees + pay link
• *Homework* — aaj ka homework
• *Result* — naye marks
• *Notice* — recent notices

Aap English ya Hindi me likh sakte hain.`;

function welcome(ctx: ParentContext, language: Language): BotReply {
  const text = (language === "hi" ? HELP_TEXT_HI : HELP_TEXT_EN).replace("{{name}}", ctx.parent.name);
  return { text, buttons: HELP_MENU_BUTTONS, language };
}

function buildAttendanceReply(ctx: ParentContext, language: Language): BotReply {
  const summary = schoolDailySummary(todayISO());
  const lines = ctx.students.map((s) => {
    if (!s.classId) return `• ${s.fullName} — class not assigned`;
    const cls = summary.byClass.get(s.classId);
    const pct = cls && cls.total ? Math.round((cls.present / cls.total) * 100) : 0;
    const todayWord = language === "hi" ? "Aaj" : "Today";
    const classWord = language === "hi" ? "ki class" : "class";
    return `• *${s.fullName}* (${s.className}) — ${todayWord} ${classWord}: ${pct}%`;
  });
  const intro =
    language === "hi"
      ? `📋 *Attendance — ${todayISO()}*`
      : `📋 *Attendance — ${todayISO()}*`;
  const footer =
    language === "hi"
      ? "Detail ke liye Vidiya Setu app open karein."
      : "Tap below for full attendance history.";
  return {
    text: `${intro}\n\n${lines.join("\n")}\n\n${footer}`,
    buttons: [
      { id: "FEES", label: language === "hi" ? "Fees dekhein" : "View fees" },
      { id: "HOMEWORK", label: language === "hi" ? "Homework" : "Homework" },
      { id: "HELP", label: language === "hi" ? "Menu" : "Menu" },
    ],
    language,
  };
}

function buildFeesReply(ctx: ParentContext, language: Language): BotReply {
  const blocks: string[] = [];
  let totalDue = 0;
  for (const s of ctx.students) {
    const payments = listPaymentsForStudent(s.id);
    const overdue = payments.filter((p) => p.status === "OVERDUE" || p.status === "PARTIAL");
    const due = overdue.reduce((acc, p) => acc + (p.amount - p.paidAmount), 0);
    totalDue += due;
    if (due === 0) {
      blocks.push(
        language === "hi"
          ? `✅ *${s.fullName}* — Sab fees clear hai!`
          : `✅ *${s.fullName}* — All fees paid up!`
      );
    } else {
      const next = overdue.sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
      const due_word = language === "hi" ? "Bakaaya" : "Due";
      const date_word = language === "hi" ? "Aakhri tareekh" : "Last date";
      blocks.push(
        `• *${s.fullName}*\n   ${due_word}: ${rupees(due)}\n   ${date_word}: ${
          next ? new Date(next.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"
        }`
      );
    }
  }
  const cta = totalDue > 0
    ? language === "hi"
      ? `\n💳 Pay karein: ${process.env.NEXT_PUBLIC_APP_URL ?? "https://vidiyasetu.school"}/dashboard/parent/fees`
      : `\n💳 Pay now: ${process.env.NEXT_PUBLIC_APP_URL ?? "https://vidiyasetu.school"}/dashboard/parent/fees`
    : "";
  return {
    text: `💰 *Fees status*\n\n${blocks.join("\n\n")}${cta}`,
    buttons: totalDue > 0
      ? [
          { id: "FEES_PAY", label: language === "hi" ? "Abhi pay karein" : "Pay now" },
          { id: "HELP", label: "Menu" },
        ]
      : [{ id: "HELP", label: "Menu" }],
    language,
  };
}

function buildHomeworkReply(ctx: ParentContext, language: Language): BotReply {
  const blocks: string[] = [];
  for (const s of ctx.students) {
    const hw = listHomeworkForStudent(s.id).slice(0, 3);
    if (hw.length === 0) {
      blocks.push(
        language === "hi"
          ? `• *${s.fullName}* — koi pending homework nahi`
          : `• *${s.fullName}* — no pending homework`
      );
      continue;
    }
    const items = hw
      .map((h) => `   📘 ${h.subjectCode}: ${h.title} (${new Date(h.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })})`)
      .join("\n");
    blocks.push(`• *${s.fullName}*\n${items}`);
  }
  return {
    text: `📚 *Homework*\n\n${blocks.join("\n\n")}`,
    buttons: [
      { id: "RESULT", label: language === "hi" ? "Result dekhein" : "Results" },
      { id: "HELP", label: "Menu" },
    ],
    language,
  };
}

function buildResultReply(ctx: ParentContext, language: Language): BotReply {
  const blocks: string[] = [];
  for (const s of ctx.students) {
    const results = listResultsForStudent(s.id).slice(0, 1);
    if (results.length === 0) {
      blocks.push(
        language === "hi"
          ? `• *${s.fullName}* — abhi koi result nahi`
          : `• *${s.fullName}* — no published results yet`
      );
      continue;
    }
    const r = results[0]!;
    const lines = r.summary.subjectMarks.slice(0, 4).map((m) => `   ${m.code}: *${m.marks}/${m.max}*`);
    blocks.push(`• *${s.fullName}* — ${r.exam.name}\n${lines.join("\n")}\n   📊 ${r.summary.pct}% (${r.summary.grade})`);
  }
  return {
    text: `🏆 *Latest results*\n\n${blocks.join("\n\n")}`,
    buttons: [{ id: "HELP", label: "Menu" }],
    language,
  };
}

function buildNoticeReply(ctx: ParentContext, language: Language): BotReply {
  const recent = listNotices({ pinnedFirst: true }).slice(0, 3);
  if (recent.length === 0) {
    return {
      text:
        language === "hi"
          ? "📣 Abhi koi notice nahi hai."
          : "📣 No active notices right now.",
      buttons: [{ id: "HELP", label: "Menu" }],
      language,
    };
  }
  const items = recent
    .map((n) => {
      const when = new Date(n.publishedAt ?? n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      return `📌 *${n.title}* (${when})\n${n.body.slice(0, 140)}${n.body.length > 140 ? "…" : ""}`;
    })
    .join("\n\n");
  void ctx; // not personalised; school-wide notices
  return {
    text: `📣 *Recent notices*\n\n${items}`,
    buttons: [{ id: "HELP", label: "Menu" }],
    language,
  };
}

export function buildReply(intent: ParsedIntent, ctx: ParentContext): BotReply {
  switch (intent.code) {
    case "GREETING":
    case "HELP":
      return welcome(ctx, intent.language);
    case "ATTENDANCE":
      return buildAttendanceReply(ctx, intent.language);
    case "FEES":
      return buildFeesReply(ctx, intent.language);
    case "HOMEWORK":
      return buildHomeworkReply(ctx, intent.language);
    case "RESULT":
      return buildResultReply(ctx, intent.language);
    case "NOTICE":
      return buildNoticeReply(ctx, intent.language);
    case "UNKNOWN":
    default:
      return {
        text:
          intent.language === "hi"
            ? `Maaf kijiye, samajh nahi paya. Ye options try karein:\n${HELP_TEXT_HI.split("\n").slice(2).join("\n")}`
            : `Sorry, I didn't get that. Try one of these:\n${HELP_TEXT_EN.split("\n").slice(2).join("\n")}`,
        buttons: HELP_MENU_BUTTONS,
        language: intent.language,
      };
  }
}

export function unknownParentReply(language: Language = "en"): BotReply {
  return {
    text:
      language === "hi"
        ? "Aapka number school ke records me nahi mila. Kripya school office se sampark karein. 📞"
        : "Sorry, this number isn't linked to any student in our records. Please contact the school office. 📞",
    language,
  };
}

// ---------- Conversation log (for the admin "Bot conversations" page) ----------

export type BotDirection = "INBOUND" | "OUTBOUND";

export interface BotMessageLogEntry {
  id: string;
  phone: string;
  direction: BotDirection;
  text: string;
  intent?: IntentCode;
  language?: Language;
  parentName?: string;
  studentNames?: string[];
  createdAt: string;
}

const conversations: BotMessageLogEntry[] = [];
const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

export function logBotMessage(entry: Omit<BotMessageLogEntry, "id" | "createdAt">) {
  const row: BotMessageLogEntry = {
    ...entry,
    id: id("bot"),
    createdAt: new Date().toISOString(),
  };
  conversations.unshift(row);
  // Keep memory bounded
  if (conversations.length > 200) conversations.length = 200;
  return row;
}

export function listBotConversations(): BotMessageLogEntry[] {
  if (conversations.length === 0) seedDemoConversations();
  return conversations.slice();
}

function seedDemoConversations() {
  const demoStudents = listStudents({ pageSize: 1 }).rows[0];
  if (!demoStudents) return;
  const phone = demoStudents.parents[0]?.phone ?? "9999912345";
  const parentName = demoStudents.parents[0]?.name ?? "Parent";
  const now = Date.now();
  const seed: Array<Omit<BotMessageLogEntry, "id" | "createdAt"> & { mAgo: number }> = [
    { phone, direction: "INBOUND", text: "Fees", intent: "FEES", language: "en", parentName, studentNames: [demoStudents.fullName], mAgo: 8 },
    { phone, direction: "OUTBOUND", text: "💰 Fees status\n\n• Aarav Sharma\n   Due: ₹12,000\n   Last date: 5 May", intent: "FEES", language: "en", parentName, mAgo: 8 },
    { phone, direction: "INBOUND", text: "haazri", intent: "ATTENDANCE", language: "hi", parentName, studentNames: [demoStudents.fullName], mAgo: 22 },
    { phone, direction: "OUTBOUND", text: "📋 Attendance — today\n• Aarav Sharma — class: 92%", intent: "ATTENDANCE", language: "hi", parentName, mAgo: 22 },
    { phone, direction: "INBOUND", text: "Hello", intent: "GREETING", language: "en", parentName, mAgo: 60 },
    { phone, direction: "OUTBOUND", text: "Hi! 👋 I am Vidiya Setu — your school assistant. Reply with: Attendance, Fees, Homework, Result, Notice.", intent: "GREETING", language: "en", parentName, mAgo: 60 },
  ];
  for (const s of seed) {
    const { mAgo, ...rest } = s;
    const row: BotMessageLogEntry = {
      ...rest,
      id: id("bot"),
      createdAt: new Date(now - mAgo * 60 * 1000).toISOString(),
    };
    conversations.push(row);
  }
}
