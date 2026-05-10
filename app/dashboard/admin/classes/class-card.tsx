"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { ClassDTO } from "@/lib/domain";

const PALETTE = [
  "from-primary/10 to-primary/0",
  "from-violet-500/10 to-violet-500/0",
  "from-emerald-500/10 to-emerald-500/0",
  "from-amber-500/10 to-amber-500/0",
  "from-rose-500/10 to-rose-500/0",
  "from-cyan-500/10 to-cyan-500/0",
];

export function ClassCard({ cls }: { cls: ClassDTO }) {
  const tint = PALETTE[(cls.grade + cls.section.charCodeAt(0)) % PALETTE.length];
  const visible = cls.subjects.slice(0, 4);
  const overflow = cls.subjects.length - visible.length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      data-cursor="hover"
    >
      <Link
        href={`/dashboard/admin/classes/${cls.id}`}
        className="group relative block overflow-hidden rounded-2xl border bg-card p-5 shadow-soft-sm transition-shadow hover:shadow-soft"
      >
        <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 -z-0 h-32 bg-gradient-to-b ${tint}`} />

        <div className="relative flex items-start justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Class
            </div>
            <div className="mt-0.5 text-2xl font-semibold leading-none tracking-tight">
              {cls.grade}
              <span className="text-muted-foreground"> · {cls.section}</span>
            </div>
          </div>
          <Badge variant="soft" className="rounded-full">Section {cls.section}</Badge>
        </div>

        <div className="relative mt-5 flex items-center gap-2.5">
          {cls.classTeacherName ? (
            <>
              <Avatar className="size-7 border bg-background">
                {cls.classTeacherAvatar && <AvatarImage src={cls.classTeacherAvatar} alt="" />}
                <AvatarFallback className="text-[10px]">
                  {initials(cls.classTeacherName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{cls.classTeacherName}</div>
                <div className="text-[11px] text-muted-foreground">Class teacher</div>
              </div>
            </>
          ) : (
            <div className="text-xs italic text-muted-foreground">No class teacher assigned</div>
          )}
        </div>

        <div className="relative mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="size-3.5" />
          <span className="font-medium tabular-nums text-foreground">{cls.studentCount}</span>
          <span>students</span>
        </div>

        <div className="relative mt-4 flex flex-wrap gap-1.5">
          {visible.map((s) => (
            <span
              key={s.id}
              className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium"
            >
              {s.code}
            </span>
          ))}
          {overflow > 0 && (
            <span className="rounded-md border bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
              +{overflow} more
            </span>
          )}
        </div>

        <span className="absolute right-4 top-5 grid size-7 place-items-center rounded-full bg-background/80 text-muted-foreground opacity-0 ring-1 ring-border transition-all group-hover:opacity-100 group-hover:text-primary">
          <ArrowUpRight className="size-3.5" />
        </span>
      </Link>
    </motion.div>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
