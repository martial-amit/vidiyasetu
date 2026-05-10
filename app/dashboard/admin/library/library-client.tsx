"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  BookOpen,
  Bookmark,
  IndianRupee,
  Library as LibraryIcon,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  type BookCategory,
  BOOK_CATEGORY_LABEL,
  BOOK_CATEGORY_TONES,
  type BookDTO,
  type IssueDTO,
  type ReservationDTO,
} from "@/lib/library-store";
import { cn } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import { cancelReservationAction } from "@/app/actions/library";
import { toast } from "@/components/ui/toast";
import { Clock3, X } from "lucide-react";
import { useRouter } from "next/navigation";

interface Stats {
  totalBooks: number;
  totalCopies: number;
  issued: number;
  overdue: number;
  totalFinesPaise: number;
  activeReservations: number;
}

interface Props {
  books: BookDTO[];
  activeIssues: IssueDTO[];
  overdueIssues: IssueDTO[];
  reservations: ReservationDTO[];
  stats: Stats;
}

function rupees(p: number) {
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

function daysUntil(iso: string) {
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

const TABS = [
  { code: "catalogue", label: "Catalogue" },
  { code: "issued", label: "Issued" },
  { code: "overdue", label: "Overdue" },
  { code: "reservations", label: "Reservations" },
] as const;

type Tab = (typeof TABS)[number]["code"];

export function LibraryClient({ books, activeIssues, overdueIssues, reservations, stats }: Props) {
  const [tab, setTab] = React.useState<Tab>("catalogue");
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState<BookCategory | "all">("all");

  const filteredBooks = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      if (category !== "all" && b.category !== category) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.isbn ?? "").includes(q)
      );
    });
  }, [books, search, category]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Library"
        subtitle={`${stats.totalBooks} titles · ${stats.totalCopies} copies · ${stats.issued} currently issued`}
        right={
          <Button size="sm" variant="outline" className="gap-1.5" disabled>
            <Bookmark className="size-3.5" /> Add book
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatCard icon={<LibraryIcon className="size-4 text-violet-600" />} label="Titles" value={stats.totalBooks} tone="bg-violet-500/10" />
        <StatCard icon={<BookOpen className="size-4 text-blue-600" />} label="Issued" value={stats.issued} tone="bg-blue-500/10" />
        <StatCard icon={<AlertTriangle className="size-4 text-rose-600" />} label="Overdue" value={stats.overdue} tone="bg-rose-500/10" />
        <StatCard icon={<Clock3 className="size-4 text-cyan-600" />} label="Reservations" value={stats.activeReservations} tone="bg-cyan-500/10" />
        <StatCard icon={<IndianRupee className="size-4 text-amber-600" />} label="Pending fines" value={rupees(stats.totalFinesPaise)} tone="bg-amber-500/10" />
      </div>

      {/* Tabs */}
      <nav className="flex gap-1 rounded-xl border bg-card p-1.5 shadow-soft-sm">
        {TABS.map((t) => {
          const count =
            t.code === "catalogue"
              ? stats.totalBooks
              : t.code === "issued"
              ? activeIssues.length
              : t.code === "overdue"
              ? overdueIssues.length
              : reservations.length;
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
                <motion.span layoutId="library-tab" className="absolute inset-0 -z-0 rounded-md bg-secondary" transition={{ type: "spring", stiffness: 360, damping: 32 }} />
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

      {tab === "catalogue" && (
        <div className="space-y-3">
          <div className="rounded-2xl border bg-card p-3 shadow-soft-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" placeholder="Search title, author, ISBN..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <span className="text-xs text-muted-foreground">{filteredBooks.length} of {books.length}</span>
            </div>
            <nav className="mt-2 flex flex-wrap gap-1">
              <CategoryPill active={category === "all"} onClick={() => setCategory("all")}>All</CategoryPill>
              {(Object.keys(BOOK_CATEGORY_LABEL) as BookCategory[]).map((c) => (
                <CategoryPill key={c} active={category === c} onClick={() => setCategory(c)}>
                  {BOOK_CATEGORY_LABEL[c]}
                </CategoryPill>
              ))}
            </nav>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      )}

      {tab === "issued" && (
        <IssuesList issues={activeIssues} mode="active" />
      )}
      {tab === "overdue" && (
        <IssuesList issues={overdueIssues} mode="overdue" />
      )}
      {tab === "reservations" && <ReservationsList reservations={reservations} />}
    </div>
  );
}

function ReservationsList({ reservations }: { reservations: ReservationDTO[] }) {
  const router = useRouter();
  const cancel = useMutation({
    mutationFn: (id: string) => cancelReservationAction(id),
    onSuccess: (r) => {
      if (r.ok) {
        toast.success("Reservation cancel kar di");
        router.refresh();
      } else {
        toast.error("Cancel fail");
      }
    },
  });

  // Group by book
  const grouped = React.useMemo(() => {
    const map = new Map<string, ReservationDTO[]>();
    for (const r of reservations) {
      if (!map.has(r.bookId)) map.set(r.bookId, []);
      map.get(r.bookId)!.push(r);
    }
    return Array.from(map.entries()).map(([bookId, rows]) => ({
      bookId,
      bookTitle: rows[0]!.bookTitle,
      rows: rows.sort((a, b) => a.position - b.position),
    }));
  }, [reservations]);

  if (grouped.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-12 text-center text-sm text-muted-foreground shadow-soft-sm">
        Abhi koi reservation nahi hai. Out-of-stock books pe parents reserve kar sakte hain.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {grouped.map((g) => (
        <div key={g.bookId} className="rounded-2xl border bg-card p-4 shadow-soft-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">{g.bookTitle}</h3>
            <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-700">
              {g.rows.length} in queue
            </span>
          </div>
          <ol className="space-y-2">
            {g.rows.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2"
              >
                <span className="grid size-7 place-items-center rounded-full bg-secondary text-xs font-semibold tabular-nums">
                  {r.position}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{r.studentName}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {r.studentClassName} · reserved {new Date(r.reservedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </div>
                </div>
                {r.status === "READY" && (
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Ready to pickup
                  </span>
                )}
                <button
                  onClick={() => cancel.mutate(r.id)}
                  disabled={cancel.isPending}
                  className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
                  aria-label="Cancel reservation"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      ))}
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

function CategoryPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active && (
        <motion.span layoutId="library-cat" className="absolute inset-0 -z-0 rounded-full bg-secondary" transition={{ type: "spring", stiffness: 360, damping: 32 }} />
      )}
      <span className="relative z-10">{children}</span>
    </button>
  );
}

function BookCard({ book }: { book: BookDTO }) {
  const ratio = book.copiesAvailable / book.copiesTotal;
  const lowStock = ratio < 0.2;
  const outOfStock = book.copiesAvailable === 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group flex gap-3 rounded-2xl border bg-card p-3 shadow-soft-sm transition-all hover:shadow-soft-md"
    >
      <div className="grid h-24 w-16 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-secondary to-secondary/50 text-3xl">
        📚
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="line-clamp-2 text-sm font-semibold leading-tight">{book.title}</h3>
        </div>
        <p className="truncate text-[11px] text-muted-foreground">{book.author}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className={cn("rounded-full text-[9px]", BOOK_CATEGORY_TONES[book.category])}>
            {BOOK_CATEGORY_LABEL[book.category]}
          </Badge>
          {book.rating && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-amber-700">
              <Star className="size-3 fill-amber-400 text-amber-400" />
              {book.rating.toFixed(1)}
            </span>
          )}
          <span className="text-[10px] text-muted-foreground">· Shelf {book.shelf}</span>
        </div>
        <div className="flex items-baseline justify-between pt-1">
          <span
            className={cn(
              "text-[10px] font-medium tabular-nums",
              outOfStock ? "text-rose-600" : lowStock ? "text-amber-600" : "text-emerald-600"
            )}
          >
            {outOfStock ? "Out of stock" : `${book.copiesAvailable}/${book.copiesTotal} available`}
          </span>
          <span className="text-[10px] text-muted-foreground">{book.ageGroup}</span>
        </div>
      </div>
    </motion.div>
  );
}

function IssuesList({ issues, mode }: { issues: IssueDTO[]; mode: "active" | "overdue" }) {
  if (issues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border bg-card px-6 py-16 text-center">
        <Sparkles className="size-10 text-muted-foreground/50" />
        <p className="mt-3 text-sm font-medium">
          {mode === "overdue" ? "Nothing overdue!" : "No active issues."}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {mode === "overdue" ? "All books are returning on time." : "Books currently in circulation will show here."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-soft-sm">
      <ul className="divide-y">
        {issues.map((iss) => {
          const days = daysUntil(iss.dueAt);
          const overdue = days < 0;
          return (
            <motion.li
              key={iss.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/30"
            >
              <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-lg">
                📖
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{iss.bookTitle}</div>
                <div className="truncate text-[11px] text-muted-foreground">
                  {iss.studentName} · {iss.studentClassName}
                </div>
              </div>
              <div className="text-right">
                <div className={cn("text-[11px] font-bold tabular-nums", overdue ? "text-rose-600" : "text-foreground")}>
                  {overdue ? `${Math.abs(days)}d overdue` : days === 0 ? "Due today" : `Due in ${days}d`}
                </div>
                {iss.finePaise && iss.finePaise > 0 && (
                  <div className="text-[10px] font-medium text-amber-700 tabular-nums">
                    Fine {rupees(iss.finePaise)}
                  </div>
                )}
              </div>
              <Button size="sm" variant="outline" disabled className="ml-2 h-8">
                Mark returned
              </Button>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
