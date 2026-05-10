"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  HelpCircle,
  ImageIcon,
  IndianRupee,
  MapPin,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { EVENT_CATEGORIES, type EventCategory, type EventDTO, type RsvpStatus } from "@/lib/events-store";
import { setEventRsvp } from "@/app/actions/events";

interface Props {
  events: EventDTO[];
  child: { id: string; name: string; parentId: string };
}

function rupees(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today.getTime() + 86400000);
  const evt = new Date(d);
  evt.setHours(0, 0, 0, 0);
  if (evt.getTime() === today.getTime()) return "Today";
  if (evt.getTime() === tomorrow.getTime()) return "Tomorrow";
  const days = Math.round((evt.getTime() - today.getTime()) / 86400000);
  if (days > 0 && days < 7) return `In ${days} days`;
  return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
}

export function ParentEventsClient({ events, child }: Props) {
  const [filter, setFilter] = React.useState<EventCategory | "all" | "upcoming" | "past">("upcoming");
  const [rsvpState, setRsvpState] = React.useState<Record<string, RsvpStatus | null>>(() => {
    const init: Record<string, RsvpStatus | null> = {};
    events.forEach((e) => {
      const r = e.rsvps.find((r) => r.studentId === child.id);
      init[e.id] = r?.status ?? null;
    });
    return init;
  });

  const todayIso = new Date().toISOString();
  const filtered = React.useMemo(() => {
    return events.filter((e) => {
      if (filter === "upcoming" && e.startsAt < todayIso) return false;
      if (filter === "past" && e.endsAt >= todayIso) return false;
      if (filter !== "upcoming" && filter !== "past" && filter !== "all" && e.category !== filter) return false;
      return true;
    });
  }, [events, filter, todayIso]);

  const upcoming = events
    .filter((e) => e.startsAt >= todayIso)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const next = upcoming[0];

  async function rsvp(eventId: string, status: RsvpStatus) {
    setRsvpState((prev) => ({ ...prev, [eventId]: status }));
    try {
      await setEventRsvp({ eventId, studentId: child.id, parentId: child.parentId, status });
      toast.success(
        status === "GOING" ? "RSVP confirmed · See you there!" : status === "MAYBE" ? "Marked as maybe" : "RSVP saved"
      );
    } catch {
      toast.error("Couldn't save RSVP");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Events" subtitle="School calendar, RSVPs, and photo gallery." />

      {/* Hero - next event */}
      {next && <NextEventHero event={next} rsvp={rsvpState[next.id] ?? null} onRsvp={rsvp} />}

      {/* Filter tabs */}
      <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {(["upcoming", "past", "all"] as const).map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={cn(
              "relative whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              filter === c ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {filter === c && (
              <motion.span
                layoutId="parent-events-filter"
                className="absolute inset-0 -z-0 rounded-full bg-secondary"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
              />
            )}
            <span className="relative z-10">{c}</span>
          </button>
        ))}
        <span className="mx-1 my-1 w-px bg-border" aria-hidden />
        {EVENT_CATEGORIES.map((c) => (
          <button
            key={c.code}
            onClick={() => setFilter(c.code)}
            className={cn(
              "relative whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              filter === c.code ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {filter === c.code && (
              <motion.span
                layoutId="parent-events-filter"
                className="absolute inset-0 -z-0 rounded-full bg-secondary"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
              />
            )}
            <span className="relative z-10">
              <span className="mr-1">{c.emoji}</span>
              {c.label}
            </span>
          </button>
        ))}
      </nav>

      {/* List */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <EmptyState
            key="empty"
            icon={CalendarDays}
            tone="violet"
            variant="card"
            title={
              filter === "past"
                ? "No past events to look back on yet"
                : "Koi event scheduled nahi hai"
            }
            description={
              filter === "past"
                ? "Once events happen, you'll see them here with photos."
                : "School ki taraf se naya event jaise hi aayega, yahaan turant dikh jayega."
            }
          />
        ) : (
          <ol className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((e) => (
                <ParentEventRow
                  key={e.id}
                  event={e}
                  rsvp={rsvpState[e.id] ?? null}
                  onRsvp={(s) => rsvp(e.id, s)}
                />
              ))}
            </AnimatePresence>
          </ol>
        )}
      </AnimatePresence>
    </div>
  );
}

function NextEventHero({
  event,
  rsvp,
  onRsvp,
}: {
  event: EventDTO;
  rsvp: RsvpStatus | null;
  onRsvp: (id: string, status: RsvpStatus) => void;
}) {
  const cat = EVENT_CATEGORIES.find((c) => c.code === event.category)!;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border bg-card shadow-soft-md"
    >
      <div
        className="relative aspect-[2/1] sm:aspect-[3/1]"
        style={{
          backgroundColor: `${cat.color}20`,
          backgroundImage: event.coverImageUrl
            ? `linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.5)), url(${event.coverImageUrl})`
            : `linear-gradient(135deg, ${cat.color}25, ${cat.color}10)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {!event.coverImageUrl && (
          <div className="flex h-full items-center justify-center text-8xl">{cat.emoji}</div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <span
            className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold backdrop-blur"
          >
            {cat.emoji} {cat.label}
          </span>
          <h2 className={cn("mt-2 text-balance text-2xl font-extrabold leading-tight", !event.coverImageUrl && "text-foreground")}>
            {event.title}
          </h2>
          <p className={cn("mt-1 inline-flex items-center gap-1.5 text-xs", !event.coverImageUrl && "text-foreground/70")}>
            <Sparkles className="size-3" /> {dayLabel(event.startsAt)} · {fmtDate(event.startsAt)}
          </p>
        </div>
      </div>

      {event.rsvpRequired && (
        <div className="border-t bg-secondary/20 p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Your response
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <RsvpButton
              icon={<CheckCircle2 className="size-4" />}
              label="Going"
              active={rsvp === "GOING"}
              tone="emerald"
              onClick={() => onRsvp(event.id, "GOING")}
            />
            <RsvpButton
              icon={<HelpCircle className="size-4" />}
              label="Maybe"
              active={rsvp === "MAYBE"}
              tone="amber"
              onClick={() => onRsvp(event.id, "MAYBE")}
            />
            <RsvpButton
              icon={<XCircle className="size-4" />}
              label="Can't go"
              active={rsvp === "NOT_GOING"}
              tone="rose"
              onClick={() => onRsvp(event.id, "NOT_GOING")}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

function RsvpButton({
  icon,
  label,
  active,
  tone,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  tone: "emerald" | "amber" | "rose";
  onClick: () => void;
}) {
  const colors = {
    emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700",
    amber: "border-amber-500/40 bg-amber-500/10 text-amber-700",
    rose: "border-rose-500/40 bg-rose-500/10 text-rose-700",
  };
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-1.5 rounded-md border text-xs font-semibold transition-all hover:-translate-y-0.5",
        active ? colors[tone] : "border-border bg-card text-muted-foreground hover:bg-secondary"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function ParentEventRow({
  event,
  rsvp,
  onRsvp,
}: {
  event: EventDTO;
  rsvp: RsvpStatus | null;
  onRsvp: (status: RsvpStatus) => void;
}) {
  const cat = EVENT_CATEGORIES.find((c) => c.code === event.category)!;
  const isPast = new Date(event.endsAt) < new Date();
  const goingCount = event.rsvps.filter((r) => r.status === "GOING").length;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-soft-sm transition-all hover:shadow-soft-md",
        isPast && "opacity-60"
      )}
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
        <div
          className="grid h-14 w-14 shrink-0 place-items-center rounded-xl text-3xl"
          style={{ backgroundColor: `${cat.color}18` }}
        >
          {cat.emoji}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h3 className="text-base font-semibold leading-tight">{event.title}</h3>
            <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold", cat.tailwind)}>
              {cat.label}
            </span>
          </div>
          {event.description && (
            <p className="line-clamp-2 text-xs text-muted-foreground">{event.description}</p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" />
              {fmtDate(event.startsAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" />
              {event.venue}
            </span>
            {event.rsvpRequired && (
              <span className="inline-flex items-center gap-1">
                <Users className="size-3" />
                <span className="tabular-nums font-medium">{goingCount}</span> going
              </span>
            )}
            {event.feePerStudentPaise && (
              <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                <IndianRupee className="size-3" />
                {rupees(event.feePerStudentPaise)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Gallery preview */}
      {event.galleryUrls.length > 0 && (
        <div className="border-t bg-secondary/20 px-4 py-3">
          <div className="mb-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <ImageIcon className="size-3" />
            Gallery · {event.galleryUrls.length} photo{event.galleryUrls.length !== 1 ? "s" : ""}
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {event.galleryUrls.slice(0, 6).map((url, i) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={i}
                src={url}
                alt=""
                className="size-16 shrink-0 rounded-lg border object-cover"
              />
            ))}
          </div>
        </div>
      )}

      {/* RSVP - inline if required and upcoming */}
      {event.rsvpRequired && !isPast && (
        <div className="flex gap-2 border-t bg-secondary/10 px-4 py-2">
          <Button
            variant={rsvp === "GOING" ? "default" : "ghost"}
            size="sm"
            onClick={() => onRsvp("GOING")}
            className={cn(
              "h-7 flex-1 gap-1 text-[11px]",
              rsvp === "GOING" && "bg-emerald-600 hover:bg-emerald-700"
            )}
          >
            <CheckCircle2 className="size-3" />
            Going
          </Button>
          <Button
            variant={rsvp === "MAYBE" ? "default" : "ghost"}
            size="sm"
            onClick={() => onRsvp("MAYBE")}
            className={cn("h-7 flex-1 gap-1 text-[11px]", rsvp === "MAYBE" && "bg-amber-500 hover:bg-amber-600")}
          >
            <HelpCircle className="size-3" />
            Maybe
          </Button>
          <Button
            variant={rsvp === "NOT_GOING" ? "default" : "ghost"}
            size="sm"
            onClick={() => onRsvp("NOT_GOING")}
            className={cn("h-7 flex-1 gap-1 text-[11px]", rsvp === "NOT_GOING" && "bg-rose-600 hover:bg-rose-700")}
          >
            <XCircle className="size-3" />
            Skip
          </Button>
        </div>
      )}
    </motion.li>
  );
}
