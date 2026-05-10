"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, BookMarked, BookOpen, BookPlus, CheckCircle2, Library, Loader2, Search, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/dashboard/page-header";
import type { BookDTO, IssueDTO, ReservationDTO } from "@/lib/library-store";
import { cancelReservationAction, reserveBookAction } from "@/app/actions/library";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface Props {
  child: { id: string; name: string };
  issues: IssueDTO[];
  catalogue: BookDTO[];
  reservations: ReservationDTO[];
}

function rupees(p: number) {
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

export function ParentLibraryClient({ child, issues, catalogue, reservations }: Props) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");

  const reserveMutation = useMutation({
    mutationFn: (bookId: string) => reserveBookAction({ bookId, studentId: child.id }),
    onSuccess: (r) => {
      if (r.ok) {
        toast.success(
          r.reservation.status === "READY"
            ? "Book ready hai — pickup karein!"
            : `Queue me ${r.reservation.position} number par`,
          { description: "Library counter pe ID dikhana." }
        );
        router.refresh();
      } else {
        toast.error(r.reason);
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelReservationAction(id),
    onSuccess: () => {
      toast("Reservation cancel kar di");
      router.refresh();
    },
  });

  const filteredCatalogue = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return catalogue.slice(0, 8);
    return catalogue
      .filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
      .slice(0, 12);
  }, [catalogue, search]);

  const reservedIds = React.useMemo(() => new Set(reservations.map((r) => r.bookId)), [reservations]);
  return (
    <div className="space-y-5">
      <PageHeader
        title="Library"
        subtitle={`Books currently with ${child.name.split(" ")[0]} and what's overdue.`}
      />

      {issues.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border bg-card px-6 py-16 text-center">
          <Library className="size-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium">No books currently issued.</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Encourage your child to visit the library!
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {issues.map((iss) => {
            const days = Math.ceil((new Date(iss.dueAt).getTime() - Date.now()) / 86400000);
            const overdue = days < 0;
            return (
              <motion.li
                key={iss.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="overflow-hidden rounded-2xl border bg-card shadow-soft-sm"
              >
                <div className="flex gap-3 p-4">
                  <div className="grid h-20 w-14 shrink-0 place-items-center rounded-md bg-gradient-to-br from-secondary to-secondary/50 text-2xl">
                    📖
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-tight">{iss.bookTitle}</h3>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Issued{" "}
                      {new Date(iss.issuedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                          overdue ? "border-rose-500/40 bg-rose-500/10 text-rose-700" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                        )}
                      >
                        {overdue ? <AlertTriangle className="size-3" /> : <BookOpen className="size-3" />}
                        {overdue ? `${Math.abs(days)} day${Math.abs(days) !== 1 ? "s" : ""} overdue` : days === 0 ? "Due today" : `Due in ${days} day${days !== 1 ? "s" : ""}`}
                      </span>
                      {iss.finePaise && iss.finePaise > 0 && (
                        <Badge variant="destructive" className="rounded-full text-[10px] tabular-nums">
                          Fine {rupees(iss.finePaise)}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                {overdue && (
                  <div className="border-t bg-rose-500/5 px-4 py-2 text-[11px] text-rose-700">
                    <Sparkles className="mr-1 inline size-3" />
                    Please return at the school library counter to avoid further fines.
                  </div>
                )}
              </motion.li>
            );
          })}
        </ul>
      )}

      {/* My reservations */}
      {reservations.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">My reservations</h2>
          <ul className="space-y-2">
            {reservations.map((r) => (
              <li
                key={r.id}
                className={cn(
                  "flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 shadow-soft-sm",
                  r.status === "READY" && "border-emerald-500/30 bg-emerald-50/60"
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-cyan-500/10 text-xs font-semibold text-cyan-700">
                  #{r.position}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{r.bookTitle}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {r.status === "READY"
                      ? "Ready — library counter pe pickup karein"
                      : `Queue me — ${r.position === 1 ? "next" : "ek aur student aage"}`}
                  </div>
                </div>
                <button
                  onClick={() => cancelMutation.mutate(r.id)}
                  disabled={cancelMutation.isPending}
                  aria-label="Cancel reservation"
                  className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Browse + reserve */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Browse books</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title ya author..."
            className="pl-9"
          />
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {filteredCatalogue.map((book) => {
            const reserved = reservedIds.has(book.id);
            const available = book.copiesAvailable > 0;
            return (
              <li
                key={book.id}
                className="flex gap-3 rounded-xl border bg-card p-3 shadow-soft-sm"
              >
                <div className="grid h-16 w-12 shrink-0 place-items-center rounded-md bg-gradient-to-br from-secondary to-secondary/50 text-xl">
                  📘
                </div>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-sm font-semibold leading-tight">{book.title}</div>
                  <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{book.author}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                        available
                          ? "bg-emerald-500/10 text-emerald-700"
                          : "bg-amber-500/10 text-amber-700"
                      )}
                    >
                      {available
                        ? `${book.copiesAvailable}/${book.copiesTotal} available`
                        : "Out of stock"}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-end">
                    {reserved ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-700">
                        <CheckCircle2 className="size-3" /> Reserved
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant={available ? "outline" : "glow"}
                        disabled={reserveMutation.isPending}
                        onClick={() => reserveMutation.mutate(book.id)}
                      >
                        {reserveMutation.isPending ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <BookPlus className="size-3" />
                        )}
                        Reserve
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="rounded-2xl border bg-secondary/30 p-4 text-center">
        <BookMarked className="mx-auto size-6 text-muted-foreground" />
        <p className="mt-2 text-sm font-medium">Library reading hours</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Mon-Fri · 9:30 AM - 4:00 PM</p>
      </div>
    </div>
  );
}
