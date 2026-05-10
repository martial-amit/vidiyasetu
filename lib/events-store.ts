/**
 * School events & calendar store. Covers cultural day, sports day, PTM,
 * field trips, holidays, festivals — anything that goes on the school
 * calendar. RSVPs are tracked per-student so admin can plan logistics.
 */

export type EventCategory =
  | "CULTURAL"
  | "SPORTS"
  | "ACADEMIC"
  | "PTM"
  | "FIELD_TRIP"
  | "HOLIDAY"
  | "FESTIVAL"
  | "OTHER";

export interface EventCategoryDef {
  code: EventCategory;
  label: string;
  emoji: string;
  color: string; // hex
  tailwind: string; // tailwind utility class for tinted backgrounds
}

export const EVENT_CATEGORIES: EventCategoryDef[] = [
  { code: "CULTURAL", label: "Cultural", emoji: "🎭", color: "#8B5CF6", tailwind: "bg-violet-500/10 text-violet-700 border-violet-500/20" },
  { code: "SPORTS", label: "Sports", emoji: "⚽", color: "#F59E0B", tailwind: "bg-amber-500/10 text-amber-700 border-amber-500/20" },
  { code: "ACADEMIC", label: "Academic", emoji: "📚", color: "#2563EB", tailwind: "bg-blue-500/10 text-blue-700 border-blue-500/20" },
  { code: "PTM", label: "Parent-Teacher", emoji: "🤝", color: "#10B981", tailwind: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" },
  { code: "FIELD_TRIP", label: "Field trip", emoji: "🚌", color: "#06B6D4", tailwind: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20" },
  { code: "HOLIDAY", label: "Holiday", emoji: "🏖️", color: "#EF4444", tailwind: "bg-rose-500/10 text-rose-700 border-rose-500/20" },
  { code: "FESTIVAL", label: "Festival", emoji: "🎉", color: "#F97316", tailwind: "bg-orange-500/10 text-orange-700 border-orange-500/20" },
  { code: "OTHER", label: "Other", emoji: "📌", color: "#64748B", tailwind: "bg-slate-500/10 text-slate-700 border-slate-500/20" },
];

export type RsvpStatus = "GOING" | "MAYBE" | "NOT_GOING";

export interface EventRsvp {
  studentId: string;
  parentId: string;
  status: RsvpStatus;
  respondedAt: string;
  guests?: number; // accompanying parents
}

export interface EventDTO {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  startsAt: string; // ISO
  endsAt: string; // ISO
  allDay: boolean;
  venue: string;
  audience: "ALL" | "GRADE" | "CLASS";
  audienceClassId?: string;
  audienceGrades?: number[];
  feePerStudentPaise?: number;
  rsvpRequired: boolean;
  rsvpDeadline?: string;
  coverImageUrl?: string;
  createdAt: string;
  updatedAt: string;
  rsvps: EventRsvp[];
  galleryUrls: string[];
  /** Display capacity if set; rsvp count is enforced against this */
  maxAttendees?: number;
}

const events: EventDTO[] = [];
const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
const now = () => new Date().toISOString();

function bootstrap() {
  if (events.length > 0) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const ms = 86400000;

  const seeds: Array<Omit<EventDTO, "id" | "createdAt" | "updatedAt" | "rsvps" | "galleryUrls">> = [
    {
      title: "Annual Cultural Day",
      description: "Saraswati Vandana, classical & folk dance performances, drama, and food stalls. Parents and grandparents invited.",
      category: "CULTURAL",
      startsAt: new Date(today.getTime() + 4 * ms + 14 * 3600000).toISOString(),
      endsAt: new Date(today.getTime() + 4 * ms + 19 * 3600000).toISOString(),
      allDay: false,
      venue: "School Auditorium",
      audience: "ALL",
      rsvpRequired: true,
      rsvpDeadline: new Date(today.getTime() + 2 * ms).toISOString(),
      coverImageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=70",
      maxAttendees: 800,
    },
    {
      title: "Sports Day - Inter-house Athletics",
      description: "Track events, relay, tug-of-war, march past. Wear house colours. Parents welcome.",
      category: "SPORTS",
      startsAt: new Date(today.getTime() + 9 * ms + 8 * 3600000).toISOString(),
      endsAt: new Date(today.getTime() + 9 * ms + 14 * 3600000).toISOString(),
      allDay: false,
      venue: "School Grounds",
      audience: "ALL",
      rsvpRequired: false,
      coverImageUrl: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&q=70",
    },
    {
      title: "Parent-Teacher Meeting",
      description: "Mid-term progress discussion. Slot booking opens 3 days before. 15 min per parent.",
      category: "PTM",
      startsAt: new Date(today.getTime() + 15 * ms + 9 * 3600000).toISOString(),
      endsAt: new Date(today.getTime() + 15 * ms + 13 * 3600000).toISOString(),
      allDay: false,
      venue: "Respective classrooms",
      audience: "ALL",
      rsvpRequired: true,
      rsvpDeadline: new Date(today.getTime() + 14 * ms).toISOString(),
    },
    {
      title: "Field Trip — Pinjore Gardens",
      description: "Day trip with packed lunch. Grades 5-7 only. Permission slip on Vidiya Setu.",
      category: "FIELD_TRIP",
      startsAt: new Date(today.getTime() + 22 * ms + 7 * 3600000).toISOString(),
      endsAt: new Date(today.getTime() + 22 * ms + 18 * 3600000).toISOString(),
      allDay: false,
      venue: "Pinjore Gardens, Panchkula",
      audience: "GRADE",
      audienceGrades: [5, 6, 7],
      feePerStudentPaise: 45000,
      rsvpRequired: true,
      rsvpDeadline: new Date(today.getTime() + 18 * ms).toISOString(),
      coverImageUrl: "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=1200&q=70",
      maxAttendees: 120,
    },
    {
      title: "Diwali Celebration",
      description: "Rangoli competition, diya decoration, sweets distribution.",
      category: "FESTIVAL",
      startsAt: new Date(today.getTime() + 30 * ms + 10 * 3600000).toISOString(),
      endsAt: new Date(today.getTime() + 30 * ms + 13 * 3600000).toISOString(),
      allDay: false,
      venue: "All classrooms",
      audience: "ALL",
      rsvpRequired: false,
      coverImageUrl: "https://images.unsplash.com/photo-1605302846985-7d22b8e44e62?w=1200&q=70",
    },
    {
      title: "Republic Day",
      description: "Flag hoisting, cultural programmes, sweets distribution. Half-day for students.",
      category: "FESTIVAL",
      startsAt: new Date(today.getTime() + 38 * ms).toISOString(),
      endsAt: new Date(today.getTime() + 38 * ms + 86399000).toISOString(),
      allDay: true,
      venue: "School Grounds",
      audience: "ALL",
      rsvpRequired: false,
    },
    {
      title: "Winter Break",
      description: "School closed.",
      category: "HOLIDAY",
      startsAt: new Date(today.getTime() - 3 * ms).toISOString(),
      endsAt: new Date(today.getTime() - 1 * ms).toISOString(),
      allDay: true,
      venue: "—",
      audience: "ALL",
      rsvpRequired: false,
    },
    {
      title: "Science Exhibition",
      description: "Working models from classes 6-12. Open to public.",
      category: "ACADEMIC",
      startsAt: new Date(today.getTime() - 8 * ms + 9 * 3600000).toISOString(),
      endsAt: new Date(today.getTime() - 8 * ms + 16 * 3600000).toISOString(),
      allDay: false,
      venue: "Multi-purpose Hall",
      audience: "GRADE",
      audienceGrades: [6, 7, 8, 9, 10, 11, 12],
      rsvpRequired: false,
      coverImageUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&q=70",
    },
  ];

  seeds.forEach((s, i) => {
    const event: EventDTO = {
      id: id("evt"),
      ...s,
      galleryUrls: i === 7 ? [
        "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=70",
        "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=70",
        "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=800&q=70",
        "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&q=70",
      ] : [],
      rsvps: [],
      createdAt: new Date(today.getTime() - (10 - i) * ms).toISOString(),
      updatedAt: new Date(today.getTime() - (10 - i) * ms).toISOString(),
    };
    // Seed plausible RSVPs for events with rsvpRequired
    if (event.rsvpRequired) {
      const goingCount = 30 + Math.floor(Math.random() * 80);
      const maybeCount = 5 + Math.floor(Math.random() * 20);
      const notGoingCount = 2 + Math.floor(Math.random() * 12);
      for (let n = 0; n < goingCount; n++) {
        event.rsvps.push({
          studentId: `stu_seed_${n}`,
          parentId: `par_seed_${n}`,
          status: "GOING",
          respondedAt: new Date(today.getTime() - (1 + Math.random() * 3) * ms).toISOString(),
          guests: Math.random() > 0.6 ? 2 : 1,
        });
      }
      for (let n = 0; n < maybeCount; n++) {
        event.rsvps.push({
          studentId: `stu_seed_m_${n}`,
          parentId: `par_seed_m_${n}`,
          status: "MAYBE",
          respondedAt: new Date(today.getTime() - Math.random() * 3 * ms).toISOString(),
        });
      }
      for (let n = 0; n < notGoingCount; n++) {
        event.rsvps.push({
          studentId: `stu_seed_n_${n}`,
          parentId: `par_seed_n_${n}`,
          status: "NOT_GOING",
          respondedAt: new Date(today.getTime() - Math.random() * 3 * ms).toISOString(),
        });
      }
    }
    events.push(event);
  });
}

// ---------- queries ----------

export function listEvents(filter?: { category?: EventCategory | "all"; from?: string; to?: string }) {
  bootstrap();
  let rows = events.slice();
  if (filter?.category && filter.category !== "all") rows = rows.filter((e) => e.category === filter.category);
  if (filter?.from) rows = rows.filter((e) => e.endsAt >= filter.from!);
  if (filter?.to) rows = rows.filter((e) => e.startsAt <= filter.to!);
  return rows.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function getEvent(id: string) {
  bootstrap();
  return events.find((e) => e.id === id) ?? null;
}

export function getUpcomingEvents(limit = 5) {
  bootstrap();
  const todayIso = new Date().toISOString();
  return events
    .filter((e) => e.startsAt >= todayIso)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, limit);
}

export interface EventStats {
  total: number;
  upcoming: number;
  thisMonth: number;
  totalGoing: number;
  pendingRsvps: number;
}

export function getEventStats(): EventStats {
  bootstrap();
  const todayIso = new Date().toISOString();
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 1).toISOString();
  const startIso = startOfMonth.toISOString();

  const upcoming = events.filter((e) => e.startsAt >= todayIso);
  const thisMonth = events.filter((e) => e.startsAt >= startIso && e.startsAt < endOfMonth);
  const totalGoing = events.reduce((s, e) => s + e.rsvps.filter((r) => r.status === "GOING").length, 0);
  const pendingRsvps = upcoming
    .filter((e) => e.rsvpRequired)
    .reduce((s, e) => s + Math.max(0, (e.maxAttendees ?? 200) - e.rsvps.length), 0);

  return {
    total: events.length,
    upcoming: upcoming.length,
    thisMonth: thisMonth.length,
    totalGoing,
    pendingRsvps,
  };
}

// ---------- mutations ----------

export type EventInput = Omit<EventDTO, "id" | "rsvps" | "galleryUrls" | "createdAt" | "updatedAt">;

export function createEvent(input: EventInput): EventDTO {
  bootstrap();
  const e: EventDTO = {
    ...input,
    id: id("evt"),
    rsvps: [],
    galleryUrls: [],
    createdAt: now(),
    updatedAt: now(),
  };
  events.unshift(e);
  return e;
}

export function updateEvent(eventId: string, patch: Partial<EventInput>) {
  const e = events.find((x) => x.id === eventId);
  if (!e) return null;
  Object.assign(e, patch, { updatedAt: now() });
  return e;
}

export function deleteEvent(eventId: string) {
  const idx = events.findIndex((x) => x.id === eventId);
  if (idx < 0) return false;
  events.splice(idx, 1);
  return true;
}

export class RsvpCapacityError extends Error {
  constructor() {
    super("Event is at capacity");
    this.name = "RsvpCapacityError";
  }
}

export function setRsvp(eventId: string, rsvp: EventRsvp) {
  const e = events.find((x) => x.id === eventId);
  if (!e) return null;
  const existing = e.rsvps.findIndex((r) => r.studentId === rsvp.studentId);
  // Only enforce capacity for new GOING RSVPs — updates and downgrades
  // (MAYBE/NOT_GOING) shouldn't be blocked.
  if (existing < 0 && rsvp.status === "GOING" && typeof e.maxAttendees === "number") {
    const goingCount = e.rsvps.filter((r) => r.status === "GOING").reduce((s, r) => s + 1 + (r.guests ?? 0), 0);
    const incoming = 1 + (rsvp.guests ?? 0);
    if (goingCount + incoming > e.maxAttendees) throw new RsvpCapacityError();
  }
  if (existing >= 0) e.rsvps[existing] = rsvp;
  else e.rsvps.push(rsvp);
  e.updatedAt = now();
  return e;
}

export function getStudentRsvp(eventId: string, studentId: string): EventRsvp | null {
  const e = events.find((x) => x.id === eventId);
  if (!e) return null;
  return e.rsvps.find((r) => r.studentId === studentId) ?? null;
}

export function addPhotosToEvent(eventId: string, urls: string[]) {
  const e = events.find((x) => x.id === eventId);
  if (!e) return null;
  e.galleryUrls.push(...urls);
  e.updatedAt = now();
  return e;
}
