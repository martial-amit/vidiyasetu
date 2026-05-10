"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  Image as ImageIcon,
  MapPin,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import {
  EVENT_CATEGORIES,
  type EventCategory,
  type EventDTO,
  type EventStats,
} from "@/lib/events-store";
import {
  createEvent,
  deleteEvent,
  updateEvent,
} from "@/app/actions/events";

interface ClassLite {
  id: string;
  name: string;
  grade: number;
}

interface Props {
  events: EventDTO[];
  stats: EventStats;
  classes: ClassLite[];
}

function fmt(iso: string, opts?: Intl.DateTimeFormatOptions) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    ...(opts ?? {}),
  });
}

export function EventsAdminClient({ events: initial, stats, classes }: Props) {
  const [events, setEvents] = React.useState(initial);
  const [filter, setFilter] = React.useState<EventCategory | "all" | "upcoming" | "past">("upcoming");
  const [search, setSearch] = React.useState("");
  const [editing, setEditing] = React.useState<EventDTO | null>(null);
  const [creating, setCreating] = React.useState(false);

  const todayIso = new Date().toISOString();
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return events
      .filter((e) => {
        if (filter === "upcoming" && e.startsAt < todayIso) return false;
        if (filter === "past" && e.endsAt >= todayIso) return false;
        if (filter !== "upcoming" && filter !== "past" && filter !== "all" && e.category !== filter) return false;
        if (!q) return true;
        return e.title.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q);
      })
      .sort((a, b) =>
        filter === "past" ? b.startsAt.localeCompare(a.startsAt) : a.startsAt.localeCompare(b.startsAt)
      );
  }, [events, filter, search, todayIso]);

  async function handleSave(eventData: EventDTO, isNew: boolean) {
    try {
      if (isNew) {
        const e = await createEvent({
          title: eventData.title,
          description: eventData.description,
          category: eventData.category,
          startsAt: eventData.startsAt,
          endsAt: eventData.endsAt,
          allDay: eventData.allDay,
          venue: eventData.venue,
          audience: eventData.audience,
          audienceClassId: eventData.audienceClassId,
          audienceGrades: eventData.audienceGrades,
          feePerStudentPaise: eventData.feePerStudentPaise,
          rsvpRequired: eventData.rsvpRequired,
          rsvpDeadline: eventData.rsvpDeadline,
          coverImageUrl: eventData.coverImageUrl,
          maxAttendees: eventData.maxAttendees,
        });
        if (e) setEvents((prev) => [e, ...prev]);
        toast.success("Event created · WhatsApp sent to parents");
      } else {
        const e = await updateEvent({ id: eventData.id, patch: eventData });
        if (e) setEvents((prev) => prev.map((x) => (x.id === e.id ? e : x)));
        toast.success("Event updated");
      }
      setEditing(null);
      setCreating(false);
    } catch (e) {
      console.error(e);
      toast.error("Couldn't save. Please retry.");
    }
  }

  async function handleDelete(eventId: string) {
    const event = events.find((e) => e.id === eventId);
    if (!event) return;
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setEditing(null);
    const { ok } = await deleteEvent(eventId);
    if (!ok) {
      setEvents((prev) => [event, ...prev]);
      toast.error("Couldn't delete.");
      return;
    }
    toast.info(`"${event.title}" cancelled`, {
      duration: 5000,
    });
  }

  const tabs: Array<{ code: typeof filter; label: string; count?: number }> = [
    { code: "upcoming", label: "Upcoming", count: stats.upcoming },
    { code: "past", label: "Past", count: stats.total - stats.upcoming },
    { code: "all", label: "All", count: stats.total },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Events & Calendar"
        subtitle={`${stats.upcoming} upcoming · ${stats.thisMonth} this month · ${stats.totalGoing} total RSVPs`}
        right={
          <Button size="sm" onClick={() => setCreating(true)} className="gap-1.5">
            <CalendarPlus className="size-3.5" /> New event
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={<CalendarDays className="size-4 text-blue-600" />} label="Upcoming" value={stats.upcoming} tone="bg-blue-500/10" />
        <StatCard icon={<Sparkles className="size-4 text-violet-600" />} label="This month" value={stats.thisMonth} tone="bg-violet-500/10" />
        <StatCard icon={<Users className="size-4 text-emerald-600" />} label="Going" value={stats.totalGoing} tone="bg-emerald-500/10" />
        <StatCard icon={<Clock className="size-4 text-amber-600" />} label="Pending RSVPs" value={stats.pendingRsvps} tone="bg-amber-500/10" />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border bg-card shadow-soft-sm">
        <div className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:items-center">
          <Input
            placeholder="Search events..."
            className="flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="text-xs text-muted-foreground">{filtered.length} events</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-2">
          {tabs.map((t) => (
            <FilterPill key={t.code} active={filter === t.code} onClick={() => setFilter(t.code)} count={t.count}>
              {t.label}
            </FilterPill>
          ))}
          <span className="mx-1 my-1 w-px bg-border" aria-hidden />
          {EVENT_CATEGORIES.map((c) => (
            <FilterPill
              key={c.code}
              active={filter === c.code}
              onClick={() => setFilter(c.code)}
              emoji={c.emoji}
            >
              {c.label}
            </FilterPill>
          ))}
        </nav>
      </div>

      {/* Grid */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center rounded-2xl border bg-card px-6 py-16 text-center"
          >
            <CalendarDays className="size-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-medium">No events match.</p>
            <Button variant="outline" size="sm" onClick={() => setCreating(true)} className="mt-3 gap-1.5">
              <CalendarPlus className="size-3.5" /> Create event
            </Button>
          </motion.div>
        ) : (
          <motion.ul
            layout
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {filtered.map((e) => (
              <EventCard key={e.id} event={e} onClick={() => setEditing(e)} />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <Sheet open={!!editing || creating} onOpenChange={(o) => !o && (setEditing(null), setCreating(false))}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl" side="right">
          <EventEditor
            event={editing}
            isNew={creating}
            classes={classes}
            onSave={handleSave}
            onDelete={editing ? () => handleDelete(editing.id) : undefined}
            onClose={() => {
              setEditing(null);
              setCreating(false);
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border bg-card p-4 shadow-soft-sm"
    >
      <div className="flex items-center gap-2">
        <div className={cn("grid size-7 place-items-center rounded-lg", tone)}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums">{value}</div>
    </motion.div>
  );
}

function FilterPill({
  active,
  onClick,
  count,
  emoji,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count?: number;
  emoji?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && (
        <motion.span
          layoutId="events-filter-pill"
          className="absolute inset-0 -z-0 rounded-full bg-secondary"
          transition={{ type: "spring", stiffness: 360, damping: 32 }}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1">
        {emoji && <span>{emoji}</span>}
        {children}
        {count != null && (
          <span className="ml-1 inline-block min-w-[16px] rounded-full bg-foreground/10 px-1.5 text-[10px] tabular-nums">
            {count}
          </span>
        )}
      </span>
    </button>
  );
}

function EventCard({ event, onClick }: { event: EventDTO; onClick: () => void }) {
  const cat = EVENT_CATEGORIES.find((c) => c.code === event.category)!;
  const goingCount = event.rsvps.filter((r) => r.status === "GOING").length;
  const isPast = new Date(event.endsAt) < new Date();

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-2xl border bg-card shadow-soft-sm transition-all hover:shadow-soft-md",
        isPast && "opacity-60"
      )}
    >
      <div
        className="aspect-[2/1] w-full bg-gradient-to-br"
        style={{
          backgroundColor: `${cat.color}15`,
          backgroundImage: event.coverImageUrl ? `url(${event.coverImageUrl})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {!event.coverImageUrl && (
          <div className="flex h-full items-center justify-center text-7xl">{cat.emoji}</div>
        )}
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
              cat.tailwind
            )}
          >
            <span>{cat.emoji}</span>
            {cat.label}
          </span>
          {event.allDay && <span className="text-[10px] uppercase tracking-wider text-muted-foreground">All day</span>}
        </div>
        <h3 className="line-clamp-1 text-base font-semibold leading-tight">{event.title}</h3>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3" />
          <span className="tabular-nums">{fmt(event.startsAt)}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3" />
          <span className="truncate">{event.venue}</span>
        </div>
        {event.rsvpRequired && (
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">RSVPs</span>
            <span className="font-bold tabular-nums">
              {goingCount}
              {event.maxAttendees && <span className="text-muted-foreground"> / {event.maxAttendees}</span>}
            </span>
          </div>
        )}
      </div>
    </motion.li>
  );
}

// ---------- Editor ----------

const emptyEvent = (): EventDTO => ({
  id: "",
  title: "",
  description: "",
  category: "ACADEMIC",
  startsAt: new Date(Date.now() + 7 * 86400000 + 14 * 3600000).toISOString(),
  endsAt: new Date(Date.now() + 7 * 86400000 + 16 * 3600000).toISOString(),
  allDay: false,
  venue: "",
  audience: "ALL",
  rsvpRequired: false,
  createdAt: "",
  updatedAt: "",
  rsvps: [],
  galleryUrls: [],
});

function EventEditor({
  event,
  isNew,
  classes,
  onSave,
  onDelete,
  onClose,
}: {
  event: EventDTO | null;
  isNew: boolean;
  classes: ClassLite[];
  onSave: (e: EventDTO, isNew: boolean) => Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = React.useState<EventDTO>(() => event ?? emptyEvent());
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (event) setDraft(event);
    else if (isNew) setDraft(emptyEvent());
  }, [event, isNew]);

  function patch<K extends keyof EventDTO>(key: K, value: EventDTO[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function toLocal(iso: string) {
    const d = new Date(iso);
    const tz = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - tz).toISOString().slice(0, 16);
  }
  function fromLocal(local: string) {
    return new Date(local).toISOString();
  }

  async function save() {
    if (!draft.title.trim()) return toast.error("Title required");
    if (!draft.venue.trim()) return toast.error("Venue required");
    setSaving(true);
    await onSave(draft, isNew);
    setSaving(false);
  }

  const cat = EVENT_CATEGORIES.find((c) => c.code === draft.category)!;
  const goingCount = draft.rsvps.filter((r) => r.status === "GOING").length;
  const maybeCount = draft.rsvps.filter((r) => r.status === "MAYBE").length;
  const notGoingCount = draft.rsvps.filter((r) => r.status === "NOT_GOING").length;

  return (
    <>
      <SheetHeader>
        <SheetTitle className="flex items-center gap-2">
          <span className="text-2xl">{cat.emoji}</span>
          {isNew ? "New event" : "Edit event"}
        </SheetTitle>
      </SheetHeader>

      <div className="mt-5 space-y-4">
        <div>
          <Label className="text-xs">Title</Label>
          <Input className="mt-1" value={draft.title} onChange={(e) => patch("title", e.target.value)} placeholder="Annual Cultural Day" />
        </div>

        <div>
          <Label className="text-xs">Description</Label>
          <textarea
            value={draft.description}
            onChange={(e) => patch("description", e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="What is happening, who should attend, what to bring..."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label className="text-xs">Category</Label>
            <Select value={draft.category} onValueChange={(v) => patch("category", v as EventCategory)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVENT_CATEGORIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    <span className="mr-1.5">{c.emoji}</span>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Audience</Label>
            <Select value={draft.audience} onValueChange={(v) => patch("audience", v as EventDTO["audience"])}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Whole school</SelectItem>
                <SelectItem value="GRADE">Specific grades</SelectItem>
                <SelectItem value="CLASS">Specific class</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {draft.audience === "CLASS" && (
          <div>
            <Label className="text-xs">Class</Label>
            <Select value={draft.audienceClassId ?? ""} onValueChange={(v) => patch("audienceClassId", v)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label className="text-xs">Starts</Label>
            <Input type="datetime-local" className="mt-1" value={toLocal(draft.startsAt)} onChange={(e) => patch("startsAt", fromLocal(e.target.value))} />
          </div>
          <div>
            <Label className="text-xs">Ends</Label>
            <Input type="datetime-local" className="mt-1" value={toLocal(draft.endsAt)} onChange={(e) => patch("endsAt", fromLocal(e.target.value))} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border bg-secondary/20 p-3">
          <Label className="text-xs">All-day event</Label>
          <input
            type="checkbox"
            checked={draft.allDay}
            onChange={(e) => patch("allDay", e.target.checked)}
            className="size-4 rounded"
          />
        </div>

        <div>
          <Label className="text-xs">Venue</Label>
          <Input className="mt-1" value={draft.venue} onChange={(e) => patch("venue", e.target.value)} placeholder="School Auditorium" />
        </div>

        <div>
          <Label className="text-xs">Cover image URL (optional)</Label>
          <Input className="mt-1" value={draft.coverImageUrl ?? ""} onChange={(e) => patch("coverImageUrl", e.target.value)} placeholder="https://..." />
        </div>

        <div className="space-y-3 rounded-lg border p-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Require RSVP</Label>
            <input
              type="checkbox"
              checked={draft.rsvpRequired}
              onChange={(e) => patch("rsvpRequired", e.target.checked)}
              className="size-4 rounded"
            />
          </div>
          {draft.rsvpRequired && (
            <>
              <div>
                <Label className="text-xs">RSVP deadline</Label>
                <Input
                  type="datetime-local"
                  className="mt-1"
                  value={draft.rsvpDeadline ? toLocal(draft.rsvpDeadline) : ""}
                  onChange={(e) => patch("rsvpDeadline", e.target.value ? fromLocal(e.target.value) : undefined)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label className="text-xs">Max attendees</Label>
                  <Input
                    type="number"
                    className="mt-1"
                    value={draft.maxAttendees ?? ""}
                    onChange={(e) => patch("maxAttendees", e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <Label className="text-xs">Fee per student (₹)</Label>
                  <Input
                    type="number"
                    className="mt-1"
                    value={draft.feePerStudentPaise ? draft.feePerStudentPaise / 100 : ""}
                    onChange={(e) => patch("feePerStudentPaise", e.target.value ? Number(e.target.value) * 100 : undefined)}
                    placeholder="Optional"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {!isNew && draft.rsvpRequired && (
          <div className="rounded-2xl border bg-secondary/20 p-4">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              RSVP breakdown
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <RsvpStat label="Going" value={goingCount} tone="text-emerald-700 bg-emerald-500/10" />
              <RsvpStat label="Maybe" value={maybeCount} tone="text-amber-700 bg-amber-500/10" />
              <RsvpStat label="Can't" value={notGoingCount} tone="text-rose-700 bg-rose-500/10" />
            </div>
          </div>
        )}

        {!isNew && draft.galleryUrls.length > 0 && (
          <div>
            <Label className="text-xs">Gallery ({draft.galleryUrls.length})</Label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {draft.galleryUrls.map((url, i) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img key={i} src={url} alt="" className="aspect-square w-full rounded-md border object-cover" />
              ))}
            </div>
            <Button variant="outline" size="sm" className="mt-2 w-full gap-1.5">
              <ImageIcon className="size-3.5" /> Upload photos
            </Button>
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          {!isNew && onDelete && (
            <Button variant="destructive" size="sm" onClick={onDelete} className="gap-1.5">
              <Trash2 className="size-3.5" /> Delete
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onClose} className="ml-auto">
            <X className="size-3.5" /> Cancel
          </Button>
          <Button onClick={save} disabled={saving} size="sm">
            {saving ? "Saving..." : isNew ? "Create event" : "Save changes"}
          </Button>
        </div>
      </div>
    </>
  );
}

function RsvpStat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={cn("rounded-lg p-2", tone)}>
      <div className="text-2xl font-extrabold tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider opacity-70">{label}</div>
    </div>
  );
}
