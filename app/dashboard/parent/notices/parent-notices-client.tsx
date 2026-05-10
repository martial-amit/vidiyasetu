"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AlertCircle, Bell, Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import type { NoticeDTO, NoticePriority } from "@/lib/notices-store";
import { cn, formatDate } from "@/lib/utils";

const PRIORITY_TONE: Record<NoticePriority, string> = {
  LOW: "bg-secondary text-foreground/80",
  NORMAL: "bg-primary/10 text-primary",
  HIGH: "bg-amber-500/12 text-amber-700",
  URGENT: "bg-rose-500/12 text-rose-700",
};

export function ParentNoticesClient({ initialNotices }: { initialNotices: NoticeDTO[] }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Notice board"
        subtitle="School ke saare announcements, ek jagah."
      />

      <div className="space-y-3">
        {initialNotices.map((n, i) => (
          <motion.article
            key={n.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-card p-5 shadow-soft-sm",
              n.pinned && "border-amber-300/50 bg-amber-50/40 dark:border-amber-900/30 dark:bg-amber-950/10"
            )}
          >
            {n.pinned && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                <Pin className="size-3" /> Pinned
              </span>
            )}
            <div className="flex items-start gap-3">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", PRIORITY_TONE[n.priority])}>
                {n.priority === "URGENT" ? <AlertCircle className="size-4" /> : <Bell className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold leading-tight">{n.title}</h3>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <span>{n.publishedAt ? formatDate(n.publishedAt) : "—"}</span>
                  <Badge className={cn("rounded-full text-[9px] uppercase", PRIORITY_TONE[n.priority])}>
                    {n.priority}
                  </Badge>
                  <span>· {n.authorName}</span>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{n.body}</p>
              </div>
            </div>
          </motion.article>
        ))}

        {initialNotices.length === 0 && (
          <div className="rounded-2xl border bg-card p-12 text-center text-sm text-muted-foreground">
            Abhi tak koi notice nahi.
          </div>
        )}
      </div>
    </div>
  );
}
