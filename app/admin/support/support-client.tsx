"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  type TicketDTO,
  type TicketPriority,
  type TicketStatus,
  TICKET_PRIORITY_TONES,
  TICKET_STATUS_TONES,
} from "@/lib/ops-store";
import { opsSetTicketStatus } from "@/app/actions/ops";
import { cn } from "@/lib/utils";

const STATUS_FILTERS: Array<{ code: TicketStatus | "all"; label: string }> = [
  { code: "all", label: "All" },
  { code: "OPEN", label: "Open" },
  { code: "IN_PROGRESS", label: "In progress" },
  { code: "AWAITING_USER", label: "Awaiting user" },
  { code: "RESOLVED", label: "Resolved" },
];

export function SupportClient({ initialTickets }: { initialTickets: TicketDTO[] }) {
  const [tickets, setTickets] = React.useState(initialTickets);
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<TicketStatus | "all">("all");
  const [priority, setPriority] = React.useState<TicketPriority | "all">("all");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      if (priority !== "all" && t.priority !== priority) return false;
      if (!q) return true;
      return (
        t.subject.toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q) ||
        t.schoolName.toLowerCase().includes(q) ||
        t.number.toLowerCase().includes(q)
      );
    });
  }, [tickets, search, status, priority]);

  async function changeStatus(t: TicketDTO, newStatus: TicketStatus) {
    setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: newStatus } : x)));
    try {
      await opsSetTicketStatus({ ticketId: t.id, status: newStatus });
      toast.success(`Marked ${newStatus.toLowerCase().replace("_", " ")}`);
    } catch {
      toast.error("Couldn't update — try again");
      setTickets((prev) => prev.map((x) => (x.id === t.id ? t : x)));
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Support queue</h1>
        <p className="text-sm text-muted-foreground">
          Tickets across all schools. Sorted by priority, then last update.
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-3 shadow-soft-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search subject, body, school, ticket no…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-xs text-muted-foreground">{filtered.length} of {tickets.length}</span>
        </div>
        <nav className="mt-2 flex flex-wrap gap-1">
          {STATUS_FILTERS.map((f) => (
            <FilterPill key={f.code} active={status === f.code} onClick={() => setStatus(f.code)} layoutId="support-status">
              {f.label}
            </FilterPill>
          ))}
          <span className="mx-1 my-1 w-px bg-border" aria-hidden />
          {(["all", "URGENT", "HIGH", "MEDIUM", "LOW"] as const).map((p) => (
            <FilterPill key={p} active={priority === p} onClick={() => setPriority(p)} layoutId="support-priority">
              {p === "all" ? "All priorities" : p.toLowerCase()}
            </FilterPill>
          ))}
        </nav>
      </div>

      <ul className="space-y-2">
        {filtered.length === 0 && (
          <li className="rounded-2xl border bg-card p-12 text-center text-xs text-muted-foreground">
            No tickets match.
          </li>
        )}
        {filtered.map((t) => (
          <motion.li
            key={t.id}
            layout
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border bg-card p-4 shadow-soft-sm transition-shadow hover:shadow-soft-md"
          >
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{t.number}</span>
                  <span className="text-sm font-semibold leading-snug">{t.subject}</span>
                </div>
                <Link href={`/admin/schools/${t.schoolId}`} className="text-[11px] text-muted-foreground hover:underline">
                  {t.schoolName}
                </Link>
                <span className="ml-1 text-[11px] text-muted-foreground">· {t.contactName} ({t.contactEmail})</span>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", TICKET_PRIORITY_TONES[t.priority])}>
                  {t.priority.toLowerCase()}
                </span>
                <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize", TICKET_STATUS_TONES[t.status])}>
                  {t.status.toLowerCase().replace("_", " ")}
                </span>
              </div>
            </div>
            <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{t.body}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {t.status !== "IN_PROGRESS" && t.status !== "RESOLVED" && (
                <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => changeStatus(t, "IN_PROGRESS")}>
                  Take it
                </Button>
              )}
              {t.status !== "AWAITING_USER" && t.status !== "RESOLVED" && (
                <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => changeStatus(t, "AWAITING_USER")}>
                  Awaiting user
                </Button>
              )}
              {t.status !== "RESOLVED" && (
                <Button size="sm" variant="outline" className="h-7 gap-1 text-[11px]" onClick={() => changeStatus(t, "RESOLVED")}>
                  <CheckCircle2 className="size-3" /> Resolve
                </Button>
              )}
              <Link href={`/admin/schools/${t.schoolId}`} className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline">
                Open school <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
  layoutId,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  layoutId: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 -z-0 rounded-full bg-secondary"
          transition={{ type: "spring", stiffness: 360, damping: 32 }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}
