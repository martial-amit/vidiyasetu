/**
 * Auto-wishes module: birthdays, anniversaries, festival reminders.
 * The cron `/api/cron/auto-wishes` runs every morning at 7:00 AM IST,
 * pulls today's celebrants, and sends a WhatsApp template via the
 * configured WhatsApp provider (mock or AiSensy).
 *
 * For demo purposes, this store generates plausible upcoming birthdays
 * from the seeded students/staff. Production reads from Prisma when
 * `features.database` flag is on.
 */
import { listStudents, listTeachers } from "./mock-store";

export type WishKind = "BIRTHDAY" | "ANNIVERSARY" | "FESTIVAL";

export interface UpcomingWish {
  kind: WishKind;
  name: string;
  role: "student" | "teacher" | "all";
  classOrDept?: string;
  avatarUrl?: string | null;
  date: string; // ISO
  daysUntil: number;
  message: string;
}

const FESTIVALS_2026: { name: string; date: string; emoji: string }[] = [
  { name: "Holi", date: "2026-03-04", emoji: "🌈" },
  { name: "Eid-ul-Fitr", date: "2026-03-21", emoji: "🌙" },
  { name: "Ram Navami", date: "2026-03-29", emoji: "🙏" },
  { name: "Mahavir Jayanti", date: "2026-04-09", emoji: "🪔" },
  { name: "Good Friday", date: "2026-04-03", emoji: "✝️" },
  { name: "Buddha Purnima", date: "2026-05-01", emoji: "☸️" },
  { name: "Independence Day", date: "2026-08-15", emoji: "🇮🇳" },
  { name: "Raksha Bandhan", date: "2026-08-29", emoji: "🪢" },
  { name: "Janmashtami", date: "2026-09-04", emoji: "🦚" },
  { name: "Ganesh Chaturthi", date: "2026-09-15", emoji: "🐘" },
  { name: "Gandhi Jayanti", date: "2026-10-02", emoji: "🕊️" },
  { name: "Dussehra", date: "2026-10-11", emoji: "🏹" },
  { name: "Diwali", date: "2026-11-08", emoji: "🪔" },
  { name: "Guru Nanak Jayanti", date: "2026-11-24", emoji: "🪔" },
  { name: "Christmas", date: "2026-12-25", emoji: "🎄" },
];

function daysFromNow(iso: string): number {
  const target = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function nextBirthday(dobIso: string): string {
  const dob = new Date(dobIso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const candidate = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
  if (candidate < today) candidate.setFullYear(today.getFullYear() + 1);
  return candidate.toISOString();
}

export function listUpcomingWishes(daysAhead = 14): UpcomingWish[] {
  const out: UpcomingWish[] = [];

  // Student birthdays (sample 30 to keep list manageable)
  const students = listStudents({ pageSize: 30 }).rows;
  students.forEach((s) => {
    if (!s.dob) return;
    const next = nextBirthday(s.dob);
    const days = daysFromNow(next);
    if (days >= 0 && days <= daysAhead) {
      out.push({
        kind: "BIRTHDAY",
        name: s.fullName,
        role: "student",
        classOrDept: s.className ?? undefined,
        avatarUrl: s.avatarUrl,
        date: next,
        daysUntil: days,
        message: `Wishing ${s.fullName} a very happy birthday from the ${s.className ?? "school"} family! 🎂`,
      });
    }
  });

  // Teacher work anniversaries
  const teachers = listTeachers();
  teachers.forEach((t) => {
    const joined = new Date(t.joinedAt);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const candidate = new Date(today.getFullYear(), joined.getMonth(), joined.getDate());
    if (candidate < today) candidate.setFullYear(today.getFullYear() + 1);
    const days = daysFromNow(candidate.toISOString());
    if (days >= 0 && days <= daysAhead) {
      const years = candidate.getFullYear() - joined.getFullYear();
      out.push({
        kind: "ANNIVERSARY",
        name: t.fullName,
        role: "teacher",
        classOrDept: t.designation ?? undefined,
        avatarUrl: t.avatarUrl,
        date: candidate.toISOString(),
        daysUntil: days,
        message: `Celebrating ${years} year${years !== 1 ? "s" : ""} of ${t.fullName}'s journey with us! 🎉`,
      });
    }
  });

  // Festivals
  FESTIVALS_2026.forEach((f) => {
    const days = daysFromNow(f.date);
    if (days >= 0 && days <= daysAhead) {
      out.push({
        kind: "FESTIVAL",
        name: f.name,
        role: "all",
        date: f.date,
        daysUntil: days,
        message: `${f.emoji} Wishing the entire ${f.name === "Christmas" ? "school community" : "school family"} a joyful ${f.name}!`,
      });
    }
  });

  return out.sort((a, b) => a.daysUntil - b.daysUntil);
}

export function getTodayWishes(): UpcomingWish[] {
  return listUpcomingWishes(0).filter((w) => w.daysUntil === 0);
}

export interface WishesSettings {
  enabled: boolean;
  sendTimeIST: string; // "07:00"
  birthdaysToParents: boolean;
  birthdaysToWholeSchool: boolean;
  anniversariesToStaff: boolean;
  festivalsToParents: boolean;
}

const DEFAULT_SETTINGS: WishesSettings = {
  enabled: true,
  sendTimeIST: "07:00",
  birthdaysToParents: true,
  birthdaysToWholeSchool: false,
  anniversariesToStaff: true,
  festivalsToParents: true,
};

let settings: WishesSettings = { ...DEFAULT_SETTINGS };

export function getWishesSettings(): WishesSettings {
  return { ...settings };
}

export function updateWishesSettings(patch: Partial<WishesSettings>): WishesSettings {
  settings = { ...settings, ...patch };
  return { ...settings };
}
