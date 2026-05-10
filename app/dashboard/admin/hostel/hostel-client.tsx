"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Bed, Calendar, CheckCircle2, IndianRupee, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  BLOCK_LABELS,
  type HostelOccupantDTO,
  type LeaveRequestDTO,
  type RoomBlock,
  type RoomDTO,
} from "@/lib/hostel-store";
import { cn } from "@/lib/utils";

interface Stats {
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  pendingLeaves: number;
  monthlyRevenuePaise: number;
  totalRooms: number;
}

interface Props {
  rooms: RoomDTO[];
  occupants: HostelOccupantDTO[];
  leaves: LeaveRequestDTO[];
  stats: Stats;
}

function rupees(p: number, compact = false) {
  if (compact && p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
  if (compact && p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

const TABS = [
  { code: "rooms", label: "Rooms" },
  { code: "leaves", label: "Leave requests" },
] as const;
type Tab = (typeof TABS)[number]["code"];

export function HostelClient({ rooms, occupants, leaves, stats }: Props) {
  const [tab, setTab] = React.useState<Tab>("rooms");
  const [block, setBlock] = React.useState<RoomBlock | "all">("all");

  const filteredRooms = block === "all" ? rooms : rooms.filter((r) => r.block === block);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hostel"
        subtitle={`${stats.totalRooms} rooms · ${stats.occupiedBeds}/${stats.totalBeds} beds occupied`}
        right={
          <Button size="sm" variant="outline" disabled className="gap-1.5">
            <Bed className="size-3.5" /> Allocate bed
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={<Users className="size-4 text-blue-600" />} label="Occupied" value={`${stats.occupiedBeds}/${stats.totalBeds}`} tone="bg-blue-500/10" />
        <StatCard icon={<Bed className="size-4 text-emerald-600" />} label="Available" value={stats.availableBeds} tone="bg-emerald-500/10" />
        <StatCard icon={<Calendar className="size-4 text-amber-600" />} label="Pending leaves" value={stats.pendingLeaves} tone="bg-amber-500/10" />
        <StatCard icon={<IndianRupee className="size-4 text-violet-600" />} label="Monthly revenue" value={rupees(stats.monthlyRevenuePaise, true)} tone="bg-violet-500/10" />
      </div>

      <nav className="flex gap-1 rounded-xl border bg-card p-1.5 shadow-soft-sm">
        {TABS.map((t) => {
          const count = t.code === "rooms" ? rooms.length : leaves.length;
          return (
            <button
              key={t.code}
              onClick={() => setTab(t.code)}
              className={cn(
                "relative flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors",
                tab === t.code ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab === t.code && (
                <motion.span layoutId="hostel-tab" className="absolute inset-0 -z-0 rounded-md bg-secondary" transition={{ type: "spring", stiffness: 360, damping: 32 }} />
              )}
              <span className="relative z-10">
                {t.label}
                <span className="ml-1.5 inline-block min-w-[18px] rounded-full bg-foreground/10 px-1.5 text-[10px] tabular-nums">
                  {count}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {tab === "rooms" && (
        <>
          <div className="flex flex-wrap gap-1">
            <BlockPill active={block === "all"} onClick={() => setBlock("all")}>All blocks</BlockPill>
            {(Object.keys(BLOCK_LABELS) as RoomBlock[]).map((b) => (
              <BlockPill key={b} active={block === b} onClick={() => setBlock(b)}>
                {BLOCK_LABELS[b]}
              </BlockPill>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                occupants={occupants.filter((o) => o.roomId === room.id)}
              />
            ))}
          </div>
        </>
      )}

      {tab === "leaves" && <LeavesList leaves={leaves} />}
    </div>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string | number; tone: string }) {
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

function BlockPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && <motion.span layoutId="hostel-block" className="absolute inset-0 -z-0 rounded-full bg-secondary" transition={{ type: "spring", stiffness: 360, damping: 32 }} />}
      <span className="relative z-10">{children}</span>
    </button>
  );
}

function RoomCard({ room, occupants }: { room: RoomDTO; occupants: HostelOccupantDTO[] }) {
  const ratio = room.occupied / room.capacity;
  const isFull = room.occupied === room.capacity;
  const isEmpty = room.occupied === 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="rounded-2xl border bg-card p-4 shadow-soft-sm transition-shadow hover:shadow-soft-md"
    >
      <div className="flex items-baseline justify-between">
        <h3 className="text-base font-bold tabular-nums">{room.roomNo}</h3>
        <Badge
          variant="outline"
          className={cn(
            "rounded-full text-[10px]",
            room.acType === "AC" ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-700" : "border-slate-500/40 bg-slate-500/10 text-slate-700"
          )}
        >
          {room.acType}
        </Badge>
      </div>
      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
        <MapPin className="size-3" /> {BLOCK_LABELS[room.block]} · Floor {room.floor}
      </p>

      {/* Bed grid */}
      <div className="mt-3 flex gap-1.5">
        {Array.from({ length: room.capacity }).map((_, i) => {
          const occupied = i < room.occupied;
          return (
            <div
              key={i}
              className={cn(
                "flex h-9 flex-1 items-center justify-center rounded-md border text-[10px] font-bold uppercase tracking-wider",
                occupied
                  ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700"
                  : "border-dashed border-muted-foreground/30 text-muted-foreground"
              )}
            >
              <Bed className="size-3.5" />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex items-baseline justify-between text-[11px]">
        <span className={cn("font-medium", isFull ? "text-rose-600" : isEmpty ? "text-emerald-600" : "text-amber-600")}>
          {isFull ? "Full" : isEmpty ? "Empty" : `${room.capacity - room.occupied} bed${room.capacity - room.occupied !== 1 ? "s" : ""} free`}
        </span>
        <span className="text-muted-foreground tabular-nums">{rupees(room.feePerBedPaise)} / bed / yr</span>
      </div>

      {occupants.length > 0 && (
        <ul className="mt-3 space-y-1 border-t pt-2">
          {occupants.map((o) => (
            <li key={o.studentId} className="flex items-baseline justify-between text-[11px]">
              <span className="truncate font-medium">{o.studentName}</span>
              <span className="shrink-0 text-muted-foreground">{o.className}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Occupancy bar */}
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${ratio * 100}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "h-full",
            isFull ? "bg-rose-500" : ratio > 0.7 ? "bg-amber-500" : "bg-emerald-500"
          )}
        />
      </div>
    </motion.div>
  );
}

function LeavesList({ leaves }: { leaves: LeaveRequestDTO[] }) {
  if (leaves.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border bg-card px-6 py-16 text-center">
        <Calendar className="size-10 text-muted-foreground/50" />
        <p className="mt-3 text-sm font-medium">No leave requests.</p>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-soft-sm">
      <ul className="divide-y">
        {leaves.map((l) => (
          <li key={l.id} className="flex items-center gap-3 px-4 py-3">
            <div
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-lg",
                l.status === "PENDING" && "bg-amber-500/10 text-amber-700",
                l.status === "APPROVED" && "bg-emerald-500/10 text-emerald-700",
                l.status === "REJECTED" && "bg-rose-500/10 text-rose-700"
              )}
            >
              {l.status === "APPROVED" ? <CheckCircle2 className="size-4" /> : <Calendar className="size-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{l.studentName}</div>
              <div className="truncate text-[11px] text-muted-foreground">{l.reason}</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-medium tabular-nums">
                {new Date(l.fromDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} →{" "}
                {new Date(l.toDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "mt-0.5 rounded-full text-[9px]",
                  l.status === "PENDING" && "border-amber-500/40 bg-amber-500/10 text-amber-700",
                  l.status === "APPROVED" && "border-emerald-500/40 bg-emerald-500/10 text-emerald-700",
                  l.status === "REJECTED" && "border-rose-500/40 bg-rose-500/10 text-rose-700"
                )}
              >
                {l.status.toLowerCase()}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
