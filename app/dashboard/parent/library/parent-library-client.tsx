"use client";

import { motion } from "framer-motion";
import { AlertTriangle, BookMarked, BookOpen, Library, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import type { IssueDTO } from "@/lib/library-store";
import { cn } from "@/lib/utils";

interface Props {
  child: { id: string; name: string };
  issues: IssueDTO[];
}

function rupees(p: number) {
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

export function ParentLibraryClient({ child, issues }: Props) {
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

      <div className="rounded-2xl border bg-secondary/30 p-4 text-center">
        <BookMarked className="mx-auto size-6 text-muted-foreground" />
        <p className="mt-2 text-sm font-medium">Library reading hours</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Mon-Fri · 9:30 AM - 4:00 PM</p>
      </div>
    </div>
  );
}
