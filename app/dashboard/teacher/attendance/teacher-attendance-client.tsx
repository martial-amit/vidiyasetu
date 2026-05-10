"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  CloudOff,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Moon,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { NumberCounter } from "@/components/animations";
import { cn, formatDate } from "@/lib/utils";
import {
  loadAttendance,
  previewAbsentMessage,
  saveAttendance,
  sendAbsentMessages,
  type RosterStudent,
} from "@/app/actions/attendance";
import type { AttendanceStatus } from "@/lib/attendance-store";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useAttendanceQueue } from "@/hooks/use-attendance-queue";
import { useVoiceAttendance, type VoiceCommand } from "@/hooks/use-voice-attendance";
import { toast } from "@/components/ui/toast";

interface ClassLite {
  id: string;
  name: string;
  grade: number;
  section: string;
  studentCount: number;
}

interface InitialPayload {
  classId: string;
  date: string;
  roster: RosterStudent[];
  existing: Record<string, AttendanceStatus>;
  locked: boolean;
}

interface Props {
  classes: ClassLite[];
  initialClassId: string;
  initialDate: string;
  initialPayload: InitialPayload | null;
}

const STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  LATE: "Late",
  HALF_DAY: "Half-day",
};

const SWIPE_THRESHOLD = 80;
const HAPTIC_MS = 12;

function vibrate(duration = HAPTIC_MS) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(duration);
    } catch {
      /* ignore */
    }
  }
}

export function TeacherAttendanceClient({ classes, initialClassId, initialDate, initialPayload }: Props) {
  const router = useRouter();
  const qc = useQueryClient();
  const online = useOnlineStatus();
  const offlineQueue = useAttendanceQueue();
  const reduced = useReducedMotion();

  const [classId, setClassId] = React.useState(initialClassId);
  const [date, setDate] = React.useState(initialDate);
  const [status, setStatus] = React.useState<Record<string, AttendanceStatus>>({});
  const [search, setSearch] = React.useState("");
  const [showOnlyAbsent, setShowOnlyAbsent] = React.useState(false);
  const [actionMenu, setActionMenu] = React.useState<string | null>(null); // student id whose menu is open

  const isPast = date < new Date().toISOString().slice(0, 10);

  // Fetch when class or date changes
  const queryKey = React.useMemo(() => ["attendance", classId, date] as const, [classId, date]);
  const { data, isLoading } = useQuery<InitialPayload | null>({
    queryKey,
    queryFn: () => (classId ? loadAttendance(classId, date) : Promise.resolve(null)),
    initialData: classId === initialClassId && date === initialDate ? initialPayload : undefined,
    staleTime: 10_000,
  });

  // Initialize status map: existing record → that status; otherwise default Present
  React.useEffect(() => {
    if (!data) return;
    const next: Record<string, AttendanceStatus> = {};
    for (const s of data.roster) next[s.id] = data.existing[s.id] ?? "PRESENT";
    setStatus(next);
  }, [data]);

  // Drain offline queue when back online
  React.useEffect(() => {
    if (!online) return;
    if (offlineQueue.count === 0) return;
    void offlineQueue
      .flush(async (item) =>
        saveAttendance({ classId: item.classId, dateISO: item.dateISO, records: item.records })
      )
      .then(({ sent }) => {
        if (sent > 0) {
          toast.success(`${sent} offline attendance sync ho gayi`, {
            description: "Internet wapas aa gayi.",
          });
          qc.invalidateQueries({ queryKey });
        }
      });
  }, [online, offlineQueue, qc, queryKey]);

  // ----- counts -----
  const counts = React.useMemo(() => {
    const c = { P: 0, A: 0, L: 0, H: 0 };
    for (const v of Object.values(status)) {
      if (v === "PRESENT") c.P++;
      else if (v === "ABSENT") c.A++;
      else if (v === "LATE") c.L++;
      else c.H++;
    }
    return c;
  }, [status]);

  const filteredRoster = React.useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.roster.filter((s) => {
      if (showOnlyAbsent && status[s.id] !== "ABSENT") return false;
      if (!q) return true;
      return s.fullName.toLowerCase().includes(q) || (s.rollNo ?? "").toLowerCase().includes(q);
    });
  }, [data, status, search, showOnlyAbsent]);

  function setOne(id: string, next: AttendanceStatus) {
    setStatus((s) => ({ ...s, [id]: next }));
    vibrate();
  }

  function tapToggle(id: string) {
    const cur = status[id] ?? "PRESENT";
    // Tap cycles: Present → Absent (the most common change)
    setOne(id, cur === "PRESENT" ? "ABSENT" : "PRESENT");
  }

  function markAllPresent() {
    if (!data) return;
    setStatus(Object.fromEntries(data.roster.map((s) => [s.id, "PRESENT" as AttendanceStatus])));
    vibrate(20);
    toast.success("Sab present mark kar diye", { description: "Cascading wave effect 🟢" });
  }

  // Voice attendance — teacher says e.g. "panch saat absent" → marks roll 5,7 absent.
  const handleVoiceCommand = React.useCallback(
    (cmd: VoiceCommand) => {
      if (!data) return;
      const target = data.roster.find((s) => s.rollNo && parseInt(s.rollNo, 10) === cmd.rollNo);
      if (!target) return;
      setStatus((s) => ({ ...s, [target.id]: cmd.action }));
      vibrate();
      toast.success(`Roll ${cmd.rollNo}: ${target.fullName} → ${STATUS_LABELS[cmd.action]}`);
    },
    [data]
  );
  const voice = useVoiceAttendance(handleVoiceCommand);

  // Save flow ------------------------------------------------------------
  const [savePhase, setSavePhase] = React.useState<"idle" | "saving" | "saved">("idle");
  const [waModal, setWaModal] = React.useState<{ open: boolean; absentMessages: { studentId: string; messageId: string }[] }>(
    { open: false, absentMessages: [] }
  );

  const saveMutation = useMutation({
    mutationFn: saveAttendance,
    onSuccess: ({ absentParents }) => {
      setSavePhase("saved");
      qc.invalidateQueries({ queryKey });
      // After short success animation, prompt about WhatsApp
      setTimeout(() => {
        if (absentParents.length > 0) {
          setWaModal({ open: true, absentMessages: absentParents });
        } else {
          finishAndExit();
        }
      }, 700);
    },
    onError: () => {
      setSavePhase("idle");
      toast.error("Save fail ho gaya — net check karein.");
    },
  });

  function attemptSave() {
    if (!classId || !data) return;
    const records = Object.entries(status).map(([studentId, status]) => ({ studentId, status }));
    setSavePhase("saving");

    if (!online) {
      offlineQueue.enqueue({ classId, dateISO: date, records });
      setSavePhase("saved");
      toast(`Offline — locally save kar diya`, {
        description: `${records.length} students. Net wapas aate hi sync hoga.`,
        duration: 4000,
      });
      setTimeout(() => finishAndExit(), 1200);
      return;
    }
    saveMutation.mutate({ classId, dateISO: date, records, markedById: "demo_user" });
  }

  function finishAndExit() {
    setSavePhase("idle");
    setTimeout(() => router.push("/dashboard/teacher"), 200);
  }

  return (
    <div className="-mx-4 -mt-6 sm:-mx-6 lg:-mx-10 sm:-mt-8">
      {/* Sticky top — class chips + date */}
      <div className="sticky top-16 z-20 border-b bg-background/90 backdrop-blur-xl">
        <div className="px-4 pt-4 sm:px-6 lg:px-10">
          <div className="flex items-baseline justify-between">
            <div>
              <h1 className="text-lg font-semibold tracking-tight sm:text-xl">Attendance</h1>
              <p className="text-xs text-muted-foreground">Tap row → Absent. Swipe right → Absent. Swipe left → Late.</p>
            </div>
            <DateToggle date={date} onChange={(d) => setDate(d)} />
          </div>

          <div className="mask-fade-x mt-3 overflow-x-auto pb-3">
            <div className="flex w-max gap-2">
              {classes.map((c) => {
                const active = c.id === classId;
                return (
                  <button
                    key={c.id}
                    onClick={() => setClassId(c.id)}
                    aria-pressed={active}
                    className={cn(
                      "relative inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-medium transition-colors",
                      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/40"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="class-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-full bg-primary"
                      />
                    )}
                    <span className={active ? "text-primary-foreground" : ""}>{c.name}</span>
                    <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] tabular-nums", active ? "bg-white/20" : "bg-secondary")}>
                      {c.studentCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary bar */}
        <SummaryBar counts={counts} total={data?.roster.length ?? 0} marked={data?.locked ?? false} />

        {/* Filter row */}
        <div className="flex items-center gap-2 px-4 pb-3 pt-2 sm:px-6 lg:px-10">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Naam ya roll search karein..."
              className="h-10 pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant={showOnlyAbsent ? "default" : "outline"}
            size="sm"
            onClick={() => setShowOnlyAbsent((v) => !v)}
            className="h-10 shrink-0"
          >
            {showOnlyAbsent ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            {showOnlyAbsent ? "Show all" : "Only absent"}
          </Button>
          <Button
            size="sm"
            onClick={markAllPresent}
            className="h-10 shrink-0 bg-emerald-500 text-white hover:bg-emerald-600"
          >
            <CheckCircle2 className="size-4" /> All present
          </Button>
          {voice.supported && (
            <Button
              size="sm"
              variant={voice.listening ? "default" : "outline"}
              onClick={() => (voice.listening ? voice.stop() : voice.start())}
              className={cn(
                "h-10 shrink-0 transition-colors",
                voice.listening && "animate-pulse bg-rose-500 text-white hover:bg-rose-600"
              )}
              aria-label={voice.listening ? "Stop voice attendance" : "Voice attendance"}
            >
              {voice.listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
              <span className="hidden sm:inline">{voice.listening ? "Stop" : "Voice"}</span>
            </Button>
          )}
        </div>
        {voice.listening && (
          <div className="bg-rose-50 px-4 py-2 text-xs text-rose-700 sm:px-6 lg:px-10">
            <span className="font-medium">🎙 Sun raha hoon...</span> Roll number bolo, jaise &ldquo;ek do paanch absent&rdquo; — default action absent hai. Bolo &ldquo;panch present&rdquo; ya &ldquo;saat late&rdquo;.
            {voice.interim && <span className="ml-2 italic text-rose-600/80">&ldquo;{voice.interim}&rdquo;</span>}
          </div>
        )}
      </div>

      {/* Status banners */}
      <Banners online={online} pending={offlineQueue.count} isPast={isPast} marked={data?.locked} />

      {/* Roster */}
      <div className="px-2 pb-32 pt-2 sm:px-4 lg:px-8">
        {isLoading || !data ? (
          <div className="grid place-items-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin" />
          </div>
        ) : filteredRoster.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            {showOnlyAbsent ? "Koi absent nahi 🎉" : "Iss class me students nahi mile."}
          </div>
        ) : (
          <ul className="space-y-2">
            <AnimatePresence initial={false} mode="popLayout">
              {filteredRoster.map((s, i) => (
                <RosterRow
                  key={s.id}
                  student={s}
                  status={status[s.id] ?? "PRESENT"}
                  onTap={() => tapToggle(s.id)}
                  onSetStatus={(next) => setOne(s.id, next)}
                  menuOpen={actionMenu === s.id}
                  onToggleMenu={() => setActionMenu((cur) => (cur === s.id ? null : s.id))}
                  onCloseMenu={() => setActionMenu(null)}
                  index={i}
                  reduced={!!reduced}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Sticky save bar */}
      <SaveBar
        counts={counts}
        total={data?.roster.length ?? 0}
        phase={savePhase}
        disabled={!data || data.roster.length === 0}
        marked={data?.locked ?? false}
        onSave={attemptSave}
      />

      {/* WhatsApp confirm */}
      <WhatsAppConfirmDialog
        open={waModal.open}
        absentMessages={waModal.absentMessages}
        date={date}
        onSent={(count) => {
          toast.success(`${count} parents ko WhatsApp bhej diya 📨`);
          setWaModal({ open: false, absentMessages: [] });
          finishAndExit();
        }}
        onSkip={() => {
          setWaModal({ open: false, absentMessages: [] });
          finishAndExit();
        }}
      />
    </div>
  );
}

// ----- Date toggle -------------------------------------------------------

function DateToggle({ date, onChange }: { date: string; onChange: (d: string) => void }) {
  const today = new Date();
  const todayISO = today.toISOString().slice(0, 10);
  const y = new Date(today);
  y.setDate(today.getDate() - 1);
  const yISO = y.toISOString().slice(0, 10);

  const [pickerOpen, setPickerOpen] = React.useState(false);

  return (
    <div className="flex items-center gap-1.5 text-xs">
      <button
        onClick={() => onChange(yISO)}
        className={cn(
          "rounded-full border px-2.5 py-1 font-medium transition-colors",
          date === yISO ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/40"
        )}
      >
        Yesterday
      </button>
      <button
        onClick={() => onChange(todayISO)}
        className={cn(
          "rounded-full border px-2.5 py-1 font-medium transition-colors",
          date === todayISO ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/40"
        )}
      >
        Today
      </button>
      <div className="relative">
        <button
          onClick={() => setPickerOpen((o) => !o)}
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-medium transition-colors",
            date !== todayISO && date !== yISO ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/40"
          )}
        >
          <CalendarIcon className="size-3" />
          {formatDate(date, { short: true })}
        </button>
        {pickerOpen && (
          <input
            type="date"
            value={date}
            max={todayISO}
            onChange={(e) => {
              onChange(e.target.value);
              setPickerOpen(false);
            }}
            className="absolute right-0 top-full mt-1 rounded-md border bg-popover p-1 text-sm shadow-soft"
          />
        )}
      </div>
    </div>
  );
}

// ----- Summary bar -------------------------------------------------------

function SummaryBar({ counts, total, marked }: { counts: { P: number; A: number; L: number; H: number }; total: number; marked: boolean }) {
  return (
    <div className="border-y bg-secondary/30 px-4 py-2.5 sm:px-6 lg:px-10">
      <div className="flex items-center gap-2.5 text-xs font-medium tabular-nums">
        <SummaryChip tone="success" symbol="✓" label="Present">
          <NumberCounter to={counts.P} duration={0.4} />
        </SummaryChip>
        <SummaryChip tone="rose" symbol="✕" label="Absent">
          <NumberCounter to={counts.A} duration={0.4} />
        </SummaryChip>
        <SummaryChip tone="amber" symbol="⏰" label="Late">
          <NumberCounter to={counts.L} duration={0.4} />
        </SummaryChip>
        {counts.H > 0 && (
          <SummaryChip tone="violet" symbol="½" label="Half-day">
            <NumberCounter to={counts.H} duration={0.4} />
          </SummaryChip>
        )}
        <span className="ml-auto text-muted-foreground">
          {total > 0 && `Total ${total}`}
          {marked && <Badge variant="success" className="ml-2 rounded-full text-[10px]">Marked</Badge>}
        </span>
      </div>
    </div>
  );
}

function SummaryChip({
  tone,
  symbol,
  label,
  children,
}: {
  tone: "success" | "rose" | "amber" | "violet";
  symbol: string;
  label: string;
  children: React.ReactNode;
}) {
  const t = {
    success: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/30",
    rose: "bg-rose-500/12 text-rose-700 ring-rose-500/30",
    amber: "bg-amber-500/12 text-amber-700 ring-amber-500/30",
    violet: "bg-violet-500/12 text-violet-700 ring-violet-500/30",
  }[tone];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ring-1 ring-inset", t)}>
      <span aria-hidden>{symbol}</span>
      <span>{children}</span>
      <span className="hidden text-[11px] font-normal opacity-75 sm:inline">{label}</span>
    </span>
  );
}

// ----- Banners -----------------------------------------------------------

function Banners({ online, pending, isPast, marked }: { online: boolean; pending: number; isPast: boolean; marked?: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {!online && (
        <motion.div
          key="offline"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden border-b border-amber-300/40 bg-amber-50/80 dark:border-amber-900/40 dark:bg-amber-950/30"
        >
          <div className="flex items-center gap-2 px-4 py-2 text-xs text-amber-900 dark:text-amber-200 sm:px-6 lg:px-10">
            <CloudOff className="size-3.5" />
            <span>Offline — locally save ho raha hai. Internet wapas aate hi auto-sync hoga.</span>
            {pending > 0 && <span className="ml-auto rounded-full bg-amber-200/60 px-2 py-0.5 font-medium dark:bg-amber-900/40">{pending} pending</span>}
          </div>
        </motion.div>
      )}

      {isPast && (
        <motion.div
          key="past"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden border-b border-violet-300/30 bg-violet-50/60 dark:border-violet-900/30 dark:bg-violet-950/20"
        >
          <div className="flex items-center gap-2 px-4 py-2 text-xs text-violet-900 dark:text-violet-200 sm:px-6 lg:px-10">
            <Moon className="size-3.5" />
            <span>Past date — edit allowed but audit-logged. Confirm karke save karein.</span>
          </div>
        </motion.div>
      )}

      {marked && (
        <motion.div
          key="marked"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden border-b border-emerald-300/30 bg-emerald-50/60 dark:border-emerald-900/30 dark:bg-emerald-950/20"
        >
          <div className="flex items-center gap-2 px-4 py-2 text-xs text-emerald-900 dark:text-emerald-200 sm:px-6 lg:px-10">
            <CheckCircle2 className="size-3.5" />
            <span>Already marked. Editing? Audit log me record ho jayega.</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ----- Roster row --------------------------------------------------------

function RosterRow({
  student,
  status,
  onTap,
  onSetStatus,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  index,
  reduced,
}: {
  student: RosterStudent;
  status: AttendanceStatus;
  onTap: () => void;
  onSetStatus: (next: AttendanceStatus) => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  index: number;
  reduced: boolean;
}) {
  const initials = student.fullName
    .split(/\s+/)
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const surfaceColors: Record<AttendanceStatus, string> = {
    PRESENT: "bg-card",
    ABSENT: "bg-rose-50 dark:bg-rose-950/30",
    LATE: "bg-amber-50 dark:bg-amber-950/30",
    HALF_DAY: "bg-violet-50 dark:bg-violet-950/20",
  };

  const draggedRef = React.useRef(false);

  return (
    <motion.li
      layout
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.012, 0.18), ease: [0.16, 1, 0.3, 1] }}
      className="relative isolate overflow-hidden rounded-xl border bg-card shadow-soft-sm"
    >
      {/* Action layers under the surface */}
      <div className="pointer-events-none absolute inset-0 grid grid-cols-2 text-sm font-semibold text-white">
        <div className="flex items-center justify-start gap-2 bg-amber-500 pl-5">
          <Clock className="size-4" /> Late
        </div>
        <div className="flex items-center justify-end gap-2 bg-rose-500 pr-5">
          Absent <X className="size-4" />
        </div>
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -SWIPE_THRESHOLD * 1.4, right: SWIPE_THRESHOLD * 1.4 }}
        dragElastic={0.18}
        dragMomentum={false}
        onDragStart={() => {
          draggedRef.current = false;
        }}
        onDrag={(_e, info) => {
          if (Math.abs(info.offset.x) > 6) draggedRef.current = true;
        }}
        onDragEnd={(_e, info) => {
          if (info.offset.x > SWIPE_THRESHOLD) {
            onSetStatus("ABSENT");
          } else if (info.offset.x < -SWIPE_THRESHOLD) {
            onSetStatus("LATE");
          }
        }}
        whileTap={{ scale: 0.985 }}
        onClick={() => {
          if (draggedRef.current) {
            draggedRef.current = false;
            return;
          }
          onTap();
        }}
        animate={{ backgroundColor: undefined }}
        className={cn(
          "relative grid grid-cols-[56px_1fr_auto] items-center gap-3 px-4 py-3.5 transition-colors",
          "min-h-[80px] cursor-pointer select-none touch-pan-y",
          surfaceColors[status]
        )}
      >
        <Avatar className="size-14 border-2 border-background shadow-soft-sm">
          {student.avatarUrl && <AvatarImage src={student.avatarUrl} alt="" />}
          <AvatarFallback
            className="text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}
          >
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-base font-semibold leading-tight">{student.fullName}</span>
            {student.isNew && (
              <Badge variant="default" className="rounded-full text-[9px] uppercase">New</Badge>
            )}
          </div>
          <div className="mt-0.5 truncate text-[13px] text-muted-foreground">
            {student.rollNo ? `Roll ${student.rollNo}` : student.id.slice(-4).toUpperCase()}
            {student.parentName && (
              <>
                {" · "}
                {student.parentName}
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <StatusPill
            status={status}
            onMore={(e) => {
              e.stopPropagation();
              onToggleMenu();
            }}
          />
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="absolute right-3 top-2 z-10 rounded-xl border bg-popover p-1 shadow-soft-lg"
            >
              {(["PRESENT", "ABSENT", "LATE", "HALF_DAY"] as const).map((s) => (
                <button
                  key={s}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetStatus(s);
                    onCloseMenu();
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                    status === s ? "bg-secondary font-medium" : "hover:bg-secondary"
                  )}
                >
                  <StatusDot status={s} />
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.li>
  );
}

function StatusPill({ status, onMore }: { status: AttendanceStatus; onMore: (e: React.MouseEvent) => void }) {
  const map = {
    PRESENT: { bg: "bg-emerald-500", text: "text-white", label: "Present", short: "P" },
    ABSENT: { bg: "bg-rose-500", text: "text-white", label: "Absent", short: "A" },
    LATE: { bg: "bg-amber-500", text: "text-white", label: "Late", short: "L" },
    HALF_DAY: { bg: "bg-violet-500", text: "text-white", label: "Half-day", short: "½" },
  }[status];
  return (
    <div className="flex items-center gap-1">
      <motion.span
        key={status}
        initial={{ scale: 0.85 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 480, damping: 28 }}
        className={cn(
          "inline-flex h-10 min-w-[68px] items-center justify-center gap-1 rounded-full px-3 text-sm font-semibold tabular-nums shadow-soft-sm",
          map.bg,
          map.text
        )}
      >
        <span aria-hidden className="hidden text-base sm:inline">{map.short}</span>
        <span className="sm:text-[13px]">{map.label}</span>
      </motion.span>
      <button
        onClick={onMore}
        aria-label="More status options"
        className="grid size-10 place-items-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <Sparkles className="size-3.5" />
      </button>
    </div>
  );
}

function StatusDot({ status }: { status: AttendanceStatus }) {
  const c = {
    PRESENT: "bg-emerald-500",
    ABSENT: "bg-rose-500",
    LATE: "bg-amber-500",
    HALF_DAY: "bg-violet-500",
  }[status];
  return <span className={cn("size-2 rounded-full", c)} />;
}

// ----- Save bar ----------------------------------------------------------

function SaveBar({
  counts,
  total,
  phase,
  disabled,
  marked,
  onSave,
}: {
  counts: { P: number; A: number; L: number; H: number };
  total: number;
  phase: "idle" | "saving" | "saved";
  disabled: boolean;
  marked: boolean;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-4 py-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur-xl sm:px-6 md:bottom-0 md:left-[252px] md:px-6 lg:px-10">
      <div className="flex items-center gap-3">
        <div className="hidden flex-1 text-xs text-muted-foreground sm:block">
          {total > 0 ? (
            <>
              <span className="font-mono tabular-nums">{counts.P}P</span> ·{" "}
              <span className="font-mono tabular-nums text-rose-600">{counts.A}A</span> ·{" "}
              <span className="font-mono tabular-nums text-amber-600">{counts.L}L</span>
              {counts.H > 0 && (
                <>
                  {" "}· <span className="font-mono tabular-nums text-violet-600">{counts.H}½</span>
                </>
              )}
              <span className="ml-2 text-muted-foreground/70">/ {total}</span>
            </>
          ) : (
            "Class select karein"
          )}
        </div>
        <Button
          onClick={onSave}
          disabled={disabled || phase !== "idle"}
          variant="glow"
          size="lg"
          className="h-12 w-full min-w-44 rounded-xl text-base sm:w-auto"
        >
          <AnimatePresence mode="wait" initial={false}>
            {phase === "saving" ? (
              <motion.span
                key="saving"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="inline-flex items-center gap-2"
              >
                <Loader2 className="size-4 animate-spin" /> Saving...
              </motion.span>
            ) : phase === "saved" ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="inline-flex items-center gap-2"
              >
                <CheckCircle2 className="size-4" /> Saved!
              </motion.span>
            ) : (
              <motion.span
                key="idle"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="inline-flex items-center gap-2"
              >
                <Sparkles className="size-4" />
                {marked ? "Update attendance" : "Save attendance"}
                {total > 0 && (
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-mono tabular-nums">
                    {counts.P}P / {counts.A}A / {counts.L}L
                  </span>
                )}
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </div>
    </div>
  );
}

// ----- WhatsApp confirm -------------------------------------------------

function WhatsAppConfirmDialog({
  open,
  absentMessages,
  date,
  onSent,
  onSkip,
}: {
  open: boolean;
  absentMessages: { studentId: string; messageId: string }[];
  date: string;
  onSent: (count: number) => void;
  onSkip: () => void;
}) {
  const [preview, setPreview] = React.useState<{ to: string; body: string; parentName: string } | null>(null);
  const [sending, setSending] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    if (!open || absentMessages.length === 0) return;
    void previewAbsentMessage(absentMessages[0]!.studentId, date).then(setPreview);
  }, [open, absentMessages, date]);

  async function send() {
    setSending(true);
    setProgress(0);
    const ids = absentMessages.map((m) => m.messageId);
    // Fake progress while the action runs
    const total = ids.length;
    let done = 0;
    const tick = setInterval(() => {
      done = Math.min(total, done + 1);
      setProgress(Math.round((done / total) * 100));
      if (done === total) clearInterval(tick);
    }, 220);

    try {
      const res = await sendAbsentMessages(ids);
      clearInterval(tick);
      setProgress(100);
      setTimeout(() => onSent(res.ok), 400);
    } catch {
      clearInterval(tick);
      toast.error("WhatsApp send fail ho gaya");
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !sending && onSkip()}>
      <DialogContent className="sm:max-w-md">
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 14 }}
          className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-500 text-white shadow-glow"
        >
          <MessageSquare className="size-5" />
        </motion.div>
        <DialogHeader className="sm:text-center">
          <DialogTitle>Done! WhatsApp absent parents?</DialogTitle>
          <DialogDescription>
            {absentMessages.length} parents ko message bheja jayega — Hindi me, polite, school ke naam se.
          </DialogDescription>
        </DialogHeader>

        {preview && (
          <div className="rounded-xl border bg-emerald-50 p-3 text-[12px] leading-snug text-foreground/85 dark:bg-emerald-950/20">
            <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <span>Preview</span>
              <span className="font-mono tabular-nums">+91 {preview.to}</span>
            </div>
            <p className="whitespace-pre-line">{preview.body}</p>
          </div>
        )}

        {sending && (
          <div className="space-y-2 py-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
              <motion.div
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600"
              />
            </div>
            <div className="text-center text-xs text-muted-foreground tabular-nums">
              {progress < 100 ? `Sending... ${progress}%` : "Done!"}
            </div>
          </div>
        )}

        <DialogFooter className="sm:justify-center">
          <Button variant="ghost" onClick={onSkip} disabled={sending}>
            Skip
          </Button>
          <Button
            onClick={send}
            disabled={sending || absentMessages.length === 0}
            className="bg-emerald-500 text-white hover:bg-emerald-600"
          >
            {sending ? <Loader2 className="size-4 animate-spin" /> : <MessageSquare className="size-4" />}
            Send to {absentMessages.length}
          </Button>
        </DialogFooter>

        <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
          <AlertTriangle className="size-3" />
          Demo mode — actual delivery requires AISENSY_API_KEY.
        </div>
      </DialogContent>
    </Dialog>
  );
}
