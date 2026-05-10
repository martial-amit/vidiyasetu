/**
 * Student wellbeing — mood check-ins, anonymous reports, counselor case
 * tracking, and helpline resources.
 *
 * Privacy model:
 *   - Student-level mood entries are visible only to the school counselor.
 *   - Admins see aggregates (school-wide trend, class-wide trend) only,
 *     never an individual student's mood log.
 *   - Anonymous reports do NOT store the reporting student's id by
 *     default — only the optional class context they consented to share.
 *   - Helpline numbers are surfaced on every page so any user in
 *     distress sees them without navigation.
 *
 * Sensitivity:
 *   - Pattern detection (7+ days of low mood) triggers a counselor
 *     alert, never an admin or parent notification. The decision to
 *     loop in parents always sits with the trained counselor.
 *   - "AT_RISK" framing avoids medical labels; we never claim diagnosis.
 */

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface MoodOption {
  level: MoodLevel;
  emoji: string;
  label: string;
  hint: string;
}

export const MOOD_OPTIONS: MoodOption[] = [
  { level: 1, emoji: "😢", label: "Very low", hint: "It's okay to feel this way. Counselor will reach out." },
  { level: 2, emoji: "😟", label: "Down", hint: "Want to talk to someone today?" },
  { level: 3, emoji: "😐", label: "Okay", hint: "Steady — anything you want to share?" },
  { level: 4, emoji: "🙂", label: "Good", hint: "Glad you're feeling good." },
  { level: 5, emoji: "😄", label: "Great", hint: "Wonderful — what made today special?" },
];

export interface MoodEntry {
  id: string;
  studentId: string;
  studentName: string;
  classId: string | null;
  className: string | null;
  level: MoodLevel;
  note?: string;
  createdAt: string;
}

export type ReportCategory = "BULLYING" | "HARASSMENT" | "FAMILY" | "ACADEMIC_STRESS" | "FRIENDSHIP" | "OTHER";

export const REPORT_CATEGORIES: Record<ReportCategory, { label: string; emoji: string; tone: string }> = {
  BULLYING: { label: "Bullying", emoji: "🛑", tone: "bg-rose-500/10 text-rose-700 border-rose-500/20" },
  HARASSMENT: { label: "Harassment", emoji: "⚠️", tone: "bg-rose-500/10 text-rose-700 border-rose-500/20" },
  FAMILY: { label: "Family stress", emoji: "🏠", tone: "bg-amber-500/10 text-amber-700 border-amber-500/20" },
  ACADEMIC_STRESS: { label: "Academic stress", emoji: "📚", tone: "bg-violet-500/10 text-violet-700 border-violet-500/20" },
  FRIENDSHIP: { label: "Friendship issues", emoji: "🤝", tone: "bg-blue-500/10 text-blue-700 border-blue-500/20" },
  OTHER: { label: "Other", emoji: "💬", tone: "bg-slate-500/10 text-slate-700 border-slate-500/20" },
};

export interface AnonymousReport {
  id: string;
  category: ReportCategory;
  body: string;
  /** Only set if the student opts in to share class context */
  classNameVoluntary?: string;
  status: "NEW" | "REVIEWING" | "RESOLVED" | "ESCALATED";
  /** Counselor-only notes */
  counselorNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type CaseStatus = "OPEN" | "FOLLOW_UP" | "RESOLVED";

export interface CounselorCase {
  id: string;
  studentId: string;
  studentName: string;
  className: string | null;
  reason: string;
  status: CaseStatus;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  /** ISO date for next follow-up */
  nextFollowUp?: string;
  notes: { at: string; text: string }[];
  createdAt: string;
}

export interface HelplineResource {
  name: string;
  description: string;
  number: string;
  hours: string;
  audience: "STUDENT" | "PARENT" | "ALL";
}

export const HELPLINES: HelplineResource[] = [
  {
    name: "iCall (TISS)",
    description: "Free, confidential mental-health support",
    number: "9152987821",
    hours: "Mon–Sat, 8 AM – 10 PM",
    audience: "ALL",
  },
  {
    name: "Vandrevala Foundation",
    description: "24/7 mental-health crisis support",
    number: "1860 266 2345",
    hours: "24/7",
    audience: "ALL",
  },
  {
    name: "KIRAN (Govt. of India)",
    description: "Mental-health rehabilitation helpline",
    number: "1800 599 0019",
    hours: "24/7 · 13 languages",
    audience: "ALL",
  },
  {
    name: "Childline India",
    description: "Help and protection for children",
    number: "1098",
    hours: "24/7 · free",
    audience: "STUDENT",
  },
];

export interface ResourceArticle {
  id: string;
  title: string;
  body: string;
  audience: "STUDENT_JR" | "STUDENT_SR" | "PARENT" | "TEACHER";
  estimatedReadMinutes: number;
}

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    id: "ra_1",
    title: "What to do when you feel overwhelmed before exams",
    body: "Everyone feels nervous before exams. Try the 4-7-8 breath: in for 4, hold for 7, out for 8. Talk to a teacher or trusted adult. You are more than your marks.",
    audience: "STUDENT_JR",
    estimatedReadMinutes: 2,
  },
  {
    id: "ra_2",
    title: "Spotting the signs of bullying — and how to speak up",
    body: "Bullying isn't always physical. Repeated teasing, exclusion, or online messages count too. If something is hurting you, tell a teacher, your class counselor, or use the anonymous report on Vidiya Setu.",
    audience: "STUDENT_SR",
    estimatedReadMinutes: 3,
  },
  {
    id: "ra_3",
    title: "Talking to your child about their feelings",
    body: "Open-ended questions work better than yes/no. 'What was the best part of your day?' invites a real answer. Listen without rushing to fix.",
    audience: "PARENT",
    estimatedReadMinutes: 4,
  },
  {
    id: "ra_4",
    title: "Recognising silent distress in students",
    body: "A drop in participation, frequent tiredness, or sudden grade decline can all be early signals. Loop in the counselor — they will decide if family contact is right.",
    audience: "TEACHER",
    estimatedReadMinutes: 3,
  },
];

// ---------- in-memory store + seed ----------

const moodEntries: MoodEntry[] = [];
const reports: AnonymousReport[] = [];
const cases: CounselorCase[] = [];
const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

function seedIfEmpty() {
  if (moodEntries.length > 0) return;
  // Seed a 14-day rolling pattern so trends look real.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 30 simulated students, with a few persistently-low for the alert
  const seeds: Array<{ studentId: string; studentName: string; className: string }> = [];
  ["6-A", "7-A", "8-A", "9-A", "10-A"].forEach((cls, ci) => {
    for (let i = 0; i < 6; i++) {
      seeds.push({
        studentId: `wb_${cls}_${i}`,
        studentName: `Student ${ci * 6 + i + 1}`,
        className: `Grade ${cls}`,
      });
    }
  });

  for (let day = 13; day >= 0; day--) {
    const date = new Date(today.getTime() - day * 86400000);
    seeds.forEach((s, idx) => {
      // Most kids hover around 4. A handful (idx 1, 7, 13) trend low.
      const isLow = idx === 1 || idx === 7 || idx === 13;
      let level: MoodLevel = isLow ? (day % 2 === 0 ? 2 : 1) : (4 + ((day + idx) % 2 === 0 ? 1 : 0)) as MoodLevel;
      if (level > 5) level = 5;
      if (level < 1) level = 1;
      moodEntries.push({
        id: id("mood"),
        studentId: s.studentId,
        studentName: s.studentName,
        classId: s.className,
        className: s.className,
        level,
        createdAt: new Date(date.getTime() + 9 * 3600000).toISOString(),
      });
    });
  }

  // Anonymous reports
  reports.push(
    {
      id: id("rep"),
      category: "BULLYING",
      body: "I am being teased every day during recess. My friends laugh too. I don't want to come to school.",
      classNameVoluntary: "Grade 7",
      status: "REVIEWING",
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
    {
      id: id("rep"),
      category: "ACADEMIC_STRESS",
      body: "Maths exam aane wala hai aur kuch samajh nahi aata. Ghabraahat ho rahi hai.",
      status: "NEW",
      createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: id("rep"),
      category: "FAMILY",
      body: "Things are tough at home this week. Can someone listen?",
      classNameVoluntary: "Grade 9",
      status: "RESOLVED",
      counselorNotes: "Met student on 2026-04-29. Connected family with iCall. Following up next Friday.",
      createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    }
  );

  // Open cases
  cases.push(
    {
      id: id("case"),
      studentId: "wb_6-A_1",
      studentName: "Student 2",
      className: "Grade 6-A",
      reason: "7 consecutive low-mood check-ins",
      status: "OPEN",
      riskLevel: "HIGH",
      nextFollowUp: new Date(Date.now() + 86400000).toISOString(),
      notes: [
        { at: new Date(Date.now() - 2 * 86400000).toISOString(), text: "Pattern detected — 7-day low streak. Reaching out tomorrow morning." },
      ],
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: id("case"),
      studentId: "wb_8-A_1",
      studentName: "Student 14",
      className: "Grade 8-A",
      reason: "Anonymous report mentioned this class",
      status: "FOLLOW_UP",
      riskLevel: "MEDIUM",
      nextFollowUp: new Date(Date.now() + 4 * 86400000).toISOString(),
      notes: [
        { at: new Date(Date.now() - 5 * 86400000).toISOString(), text: "Initial 1:1. Student opening up gradually." },
        { at: new Date(Date.now() - 1 * 86400000).toISOString(), text: "Second session went well. Checking in next week." },
      ],
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    }
  );
}

// ---------- queries ----------

export function listMoodEntries(opts?: { sinceDays?: number }): MoodEntry[] {
  seedIfEmpty();
  const since = opts?.sinceDays ? Date.now() - opts.sinceDays * 86400000 : 0;
  return moodEntries
    .filter((m) => new Date(m.createdAt).getTime() >= since)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export interface DailyAggregate {
  date: string;
  count: number;
  averageLevel: number;
  lowCount: number; // levels 1-2
}

export function aggregateMoodByDay(days = 14): DailyAggregate[] {
  seedIfEmpty();
  const out: DailyAggregate[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let d = days - 1; d >= 0; d--) {
    const date = new Date(today.getTime() - d * 86400000);
    const iso = date.toISOString().slice(0, 10);
    const dayEntries = moodEntries.filter((m) => m.createdAt.slice(0, 10) === iso);
    const count = dayEntries.length;
    const total = dayEntries.reduce((s, m) => s + m.level, 0);
    const avg = count ? total / count : 0;
    const lowCount = dayEntries.filter((m) => m.level <= 2).length;
    out.push({ date: iso, count, averageLevel: Math.round(avg * 10) / 10, lowCount });
  }
  return out;
}

export interface AtRiskStudent {
  studentId: string;
  studentName: string;
  className: string | null;
  consecutiveLowDays: number;
  averageLast7: number;
}

export function detectAtRiskStudents(): AtRiskStudent[] {
  seedIfEmpty();
  // Group entries by student
  const byStudent = new Map<string, MoodEntry[]>();
  for (const e of moodEntries) {
    if (!byStudent.has(e.studentId)) byStudent.set(e.studentId, []);
    byStudent.get(e.studentId)!.push(e);
  }
  const out: AtRiskStudent[] = [];
  for (const [studentId, entries] of byStudent.entries()) {
    entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const last7 = entries.slice(0, 7);
    if (last7.length < 5) continue;
    let streak = 0;
    for (const e of entries) {
      if (e.level <= 2) streak++;
      else break;
    }
    const avg = last7.reduce((s, e) => s + e.level, 0) / last7.length;
    if (streak >= 5 || avg <= 2.5) {
      const sample = entries[0]!;
      out.push({
        studentId,
        studentName: sample.studentName,
        className: sample.className,
        consecutiveLowDays: streak,
        averageLast7: Math.round(avg * 10) / 10,
      });
    }
  }
  return out.sort((a, b) => b.consecutiveLowDays - a.consecutiveLowDays);
}

export function listReports(opts?: { status?: AnonymousReport["status"] | "all" }): AnonymousReport[] {
  seedIfEmpty();
  let rows = reports.slice();
  if (opts?.status && opts.status !== "all") rows = rows.filter((r) => r.status === opts.status);
  return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function listCases(opts?: { status?: CaseStatus | "all" }): CounselorCase[] {
  seedIfEmpty();
  let rows = cases.slice();
  if (opts?.status && opts.status !== "all") rows = rows.filter((c) => c.status === opts.status);
  return rows.sort((a, b) => {
    // Open + High first
    const a_p = (a.status === "OPEN" ? 0 : 2) + (a.riskLevel === "HIGH" ? 0 : 1);
    const b_p = (b.status === "OPEN" ? 0 : 2) + (b.riskLevel === "HIGH" ? 0 : 1);
    return a_p - b_p;
  });
}

export function getWellbeingStats() {
  seedIfEmpty();
  const last7 = listMoodEntries({ sinceDays: 7 });
  const checkIns = last7.length;
  const avg = checkIns ? Math.round((last7.reduce((s, m) => s + m.level, 0) / checkIns) * 10) / 10 : 0;
  const lowPct = checkIns ? Math.round((last7.filter((m) => m.level <= 2).length / checkIns) * 100) : 0;
  const openCases = cases.filter((c) => c.status === "OPEN").length;
  const newReports = reports.filter((r) => r.status === "NEW").length;
  return {
    last7CheckIns: checkIns,
    last7AverageMood: avg,
    last7LowPct: lowPct,
    openCases,
    newReports,
    atRiskCount: detectAtRiskStudents().length,
  };
}

// ---------- mutations ----------

export interface MoodCheckInInput {
  studentId: string;
  studentName: string;
  classId: string | null;
  className: string | null;
  level: MoodLevel;
  note?: string;
}

export function recordMoodCheckIn(input: MoodCheckInInput): MoodEntry {
  seedIfEmpty();
  const entry: MoodEntry = {
    ...input,
    id: id("mood"),
    createdAt: new Date().toISOString(),
  };
  moodEntries.unshift(entry);
  return entry;
}

export function submitAnonymousReport(input: {
  category: ReportCategory;
  body: string;
  classNameVoluntary?: string;
}): AnonymousReport {
  seedIfEmpty();
  const r: AnonymousReport = {
    id: id("rep"),
    category: input.category,
    body: input.body,
    classNameVoluntary: input.classNameVoluntary,
    status: "NEW",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  reports.unshift(r);
  return r;
}

export function updateCaseNotes(caseId: string, note: string, status?: CaseStatus): CounselorCase | null {
  const c = cases.find((x) => x.id === caseId);
  if (!c) return null;
  c.notes.unshift({ at: new Date().toISOString(), text: note });
  if (status) c.status = status;
  return c;
}

export function updateReportStatus(reportId: string, status: AnonymousReport["status"], notes?: string): AnonymousReport | null {
  const r = reports.find((x) => x.id === reportId);
  if (!r) return null;
  r.status = status;
  if (notes) r.counselorNotes = notes;
  r.updatedAt = new Date().toISOString();
  return r;
}
