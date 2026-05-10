/** In-memory notices store. */

export type NoticeAudience = "ALL" | "PARENTS" | "TEACHERS" | "STUDENTS" | "CLASS";
export type NoticePriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export interface NoticeDTO {
  id: string;
  title: string;
  body: string;
  audience: NoticeAudience;
  classIds?: string[];
  priority: NoticePriority;
  pinned: boolean;
  publishedAt: string | null;
  scheduledFor: string | null;
  authorName: string;
  createdAt: string;
}

const NOTICES: NoticeDTO[] = [
  {
    id: "n_republic",
    title: "Republic Day celebration · 26 January",
    body: "Sabhi students aur parents ko 26 January ko sahi 8:00 baje school me aane ki request hai. Cultural program 8:30 se shuru hoga. Saare bachhe school uniform me aaiye.",
    audience: "ALL",
    priority: "HIGH",
    pinned: true,
    publishedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    scheduledFor: null,
    authorName: "Harpreet Singh, Principal",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "n_ptm",
    title: "PTM scheduled this Saturday",
    body: "Class 10 ke parents ke saath PTM 18 Jan, Saturday ko 10am-1pm. Class teacher ke saath result discuss kiya jayega. Please apne kaagzaat saath laana.",
    audience: "PARENTS",
    priority: "NORMAL",
    pinned: false,
    publishedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    scheduledFor: null,
    authorName: "Sunita Sharma, Class Teacher",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: "n_fees",
    title: "Half-yearly fees due reminder",
    body: "Jin parents ki half-yearly fees pending hai, please 20 Jan tak deposit karein. UPI/Razorpay link WhatsApp pe send kiya gaya hai. Late fee se bachne ke liye time se pay karein.",
    audience: "PARENTS",
    priority: "URGENT",
    pinned: false,
    publishedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    scheduledFor: null,
    authorName: "Accounts Office",
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];

const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

export function listNotices(opts?: { audience?: NoticeAudience; pinnedFirst?: boolean }): NoticeDTO[] {
  let rows = NOTICES.slice();
  if (opts?.audience) {
    rows = rows.filter((n) => n.audience === "ALL" || n.audience === opts.audience);
  }
  rows.sort((a, b) => {
    const ap = a.publishedAt ?? a.createdAt;
    const bp = b.publishedAt ?? b.createdAt;
    if (opts?.pinnedFirst !== false) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    }
    return bp.localeCompare(ap);
  });
  return rows;
}

export interface CreateNoticeInput {
  title: string;
  body: string;
  audience: NoticeAudience;
  classIds?: string[];
  priority: NoticePriority;
  pinned: boolean;
  scheduledFor?: string | null;
  authorName: string;
}

export function createNotice(input: CreateNoticeInput): NoticeDTO {
  const n: NoticeDTO = {
    id: id("n"),
    title: input.title,
    body: input.body,
    audience: input.audience,
    classIds: input.classIds,
    priority: input.priority,
    pinned: input.pinned,
    publishedAt: input.scheduledFor ? null : new Date().toISOString(),
    scheduledFor: input.scheduledFor ?? null,
    authorName: input.authorName,
    createdAt: new Date().toISOString(),
  };
  NOTICES.unshift(n);
  return n;
}

export function deleteNotice(idArg: string): boolean {
  const i = NOTICES.findIndex((n) => n.id === idArg);
  if (i === -1) return false;
  NOTICES.splice(i, 1);
  return true;
}

export function togglePin(idArg: string): NoticeDTO | null {
  const n = NOTICES.find((x) => x.id === idArg);
  if (!n) return null;
  n.pinned = !n.pinned;
  return n;
}
