"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Briefcase,
  CalendarDays,
  Cake,
  CheckCircle2,
  GraduationCap,
  Heart,
  IndianRupee,
  Inbox,
  PartyPopper,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/events-store";
import type { UpcomingWish } from "@/lib/wishes-store";
import { cn } from "@/lib/utils";

interface UpcomingEvent {
  id: string;
  title: string;
  category: EventCategory;
  startsAt: string;
  venue: string;
  coverImageUrl?: string;
}

interface Props {
  totalStudents: number;
  totalClasses: number;
  totalTeachers: number;
  monthCollectionPaise: number;
  pendingPaise: number;
  defaulters: number;
  upcomingWishes: UpcomingWish[];
  newApplications: number;
  reviewingApplications: number;
  shortlisted: number;
  overdueLibraryCount: number;
  upcomingEvents: UpcomingEvent[];
}

function rupees(p: number, compact = false) {
  if (compact && p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
  if (compact && p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

function dayLabel(iso: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  const days = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return `In ${days} days`;
  return target.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function PrincipalDashboardClient({
  totalStudents,
  totalClasses,
  totalTeachers,
  monthCollectionPaise,
  pendingPaise,
  defaulters,
  upcomingWishes,
  newApplications,
  reviewingApplications,
  shortlisted,
  overdueLibraryCount,
  upcomingEvents,
}: Props) {
  const todayWishes = upcomingWishes.filter((w) => w.daysUntil === 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Principal's Dashboard"
        subtitle="Whole-school KPIs, what needs your attention today, and what's coming up."
        right={
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href="/dashboard/admin/reports">
              <TrendingUp className="size-3.5" /> View reports
            </Link>
          </Button>
        }
      />

      {/* Today's celebrations - hero */}
      {todayWishes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl border bg-gradient-to-br from-rose-500/10 via-amber-500/10 to-violet-500/10 p-5 shadow-soft-md sm:p-6"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700">
            <PartyPopper className="size-4" />
            Today&apos;s celebrations
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            {todayWishes.map((w) => (
              <CelebrationChip key={`${w.kind}-${w.name}`} wish={w} />
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Auto-wishes have been queued for WhatsApp delivery.
          </p>
        </motion.div>
      )}

      {/* KPI grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={<Users className="size-4 text-blue-600" />}
          tone="bg-blue-500/10"
          label="Students"
          value={totalStudents.toLocaleString("en-IN")}
          caption={`${totalClasses} classes · ${totalTeachers} teachers`}
        />
        <KpiCard
          icon={<IndianRupee className="size-4 text-emerald-600" />}
          tone="bg-emerald-500/10"
          label="Month collection"
          value={rupees(monthCollectionPaise, true)}
          caption={`${rupees(pendingPaise, true)} pending`}
        />
        <KpiCard
          icon={<AlertTriangle className="size-4 text-amber-600" />}
          tone="bg-amber-500/10"
          label="Fee defaulters"
          value={defaulters}
          caption="Need follow-up"
          accent="warning"
        />
        <KpiCard
          icon={<Inbox className="size-4 text-violet-600" />}
          tone="bg-violet-500/10"
          label="New admissions"
          value={newApplications}
          caption={`${reviewingApplications} reviewing · ${shortlisted} shortlisted`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        {/* Main column */}
        <div className="space-y-5">
          {/* Upcoming events */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Upcoming events</h2>
              <Link
                href="/dashboard/admin/events"
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline"
              >
                All events <ArrowUpRight className="size-3" />
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">No events scheduled.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {upcomingEvents.map((e) => {
                  const cat = EVENT_CATEGORIES.find((c) => c.code === e.category)!;
                  return (
                    <motion.li
                      key={e.id}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 rounded-xl border bg-secondary/20 p-3 transition-colors hover:bg-secondary/40"
                    >
                      <div
                        className="grid size-12 shrink-0 place-items-center rounded-lg text-2xl"
                        style={{ backgroundColor: `${cat.color}18` }}
                      >
                        {cat.emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{e.title}</div>
                        <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {e.venue}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] font-bold tabular-nums">{dayLabel(e.startsAt)}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {new Date(e.startsAt).toLocaleTimeString("en-IN", {
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Action items */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <h2 className="text-sm font-semibold tracking-tight">Needs your attention</h2>
            <ul className="mt-3 space-y-2">
              {newApplications > 0 && (
                <ActionItem
                  icon={<Inbox className="size-4 text-violet-700" />}
                  tone="bg-violet-500/10"
                  href="/dashboard/admin/admissions"
                  text={`${newApplications} new admission${newApplications !== 1 ? "s" : ""} awaiting review`}
                />
              )}
              {defaulters > 0 && (
                <ActionItem
                  icon={<IndianRupee className="size-4 text-amber-700" />}
                  tone="bg-amber-500/10"
                  href="/dashboard/admin/fees?filter=overdue"
                  text={`${defaulters} families have pending fees totalling ${rupees(pendingPaise, true)}`}
                />
              )}
              {overdueLibraryCount > 0 && (
                <ActionItem
                  icon={<AlertTriangle className="size-4 text-rose-700" />}
                  tone="bg-rose-500/10"
                  href="/dashboard/admin/library"
                  text={`${overdueLibraryCount} library book${overdueLibraryCount !== 1 ? "s" : ""} overdue`}
                />
              )}
              {newApplications === 0 && defaulters === 0 && overdueLibraryCount === 0 && (
                <li className="flex items-center gap-3 rounded-xl border-2 border-dashed border-emerald-500/30 bg-emerald-500/5 p-4 text-emerald-700">
                  <CheckCircle2 className="size-5" />
                  <span className="text-sm font-medium">All clear! Nothing pending.</span>
                </li>
              )}
            </ul>
          </section>

          {/* Achievement highlight */}
          <section className="rounded-2xl border bg-gradient-to-br from-violet-500/5 to-blue-500/5 p-5 shadow-soft-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-tight">This week&apos;s highlight</h2>
              <Award className="size-5 text-amber-500" />
            </div>
            <p className="mt-2 text-base font-medium leading-snug">
              Class 10-A topped the inter-school quiz competition, beating 12 other schools across the district.
            </p>
            <Button variant="ghost" size="sm" className="mt-3 gap-1.5" asChild>
              <Link href="/dashboard/admin/notices?new=1">
                <Sparkles className="size-3.5" />
                Share with parents
              </Link>
            </Button>
          </section>
        </div>

        {/* Right column */}
        <aside className="space-y-5">
          {/* Birthdays */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
                <Cake className="size-4 text-rose-500" />
                Birthdays & wishes
              </h2>
              <Link
                href="/dashboard/admin/wishes"
                className="text-[11px] font-medium text-primary hover:underline"
              >
                Settings
              </Link>
            </div>
            {upcomingWishes.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">No upcoming celebrations.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {upcomingWishes.slice(0, 5).map((w, i) => (
                  <motion.li
                    key={`${w.kind}-${w.name}-${i}`}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-2 text-xs"
                  >
                    {w.role === "all" ? (
                      <div className="grid size-7 place-items-center rounded-full bg-orange-500/15 text-base">
                        {w.kind === "FESTIVAL" ? "🎉" : "🎂"}
                      </div>
                    ) : (
                      <Avatar className="size-7 border">
                        {w.avatarUrl && <AvatarImage src={w.avatarUrl} alt="" />}
                        <AvatarFallback className="text-[9px]">{w.name[0]}</AvatarFallback>
                      </Avatar>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{w.name}</div>
                      <div className="truncate text-[10px] text-muted-foreground">
                        {w.classOrDept ?? (w.role === "all" ? "Festival" : "")}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold",
                        w.daysUntil === 0
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-700"
                          : w.daysUntil <= 3
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-700"
                          : "border-border bg-secondary/40 text-muted-foreground"
                      )}
                    >
                      {dayLabel(w.date)}
                    </span>
                  </motion.li>
                ))}
              </ul>
            )}
          </section>

          {/* School pulse */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <Heart className="size-4 text-rose-500" />
              School pulse
            </h2>
            <div className="mt-3 space-y-3 text-xs">
              <PulseRow label="Attendance today" value="91%" tone="emerald" trend="+2.3%" />
              <PulseRow label="Homework on time" value="87%" tone="emerald" trend="+1.1%" />
              <PulseRow label="Fee collection" value="84%" tone="amber" trend="-3.2%" />
              <PulseRow label="Parent NPS" value="8.2/10" tone="emerald" trend="+0.4" />
            </div>
          </section>

          {/* Quick stats */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <h2 className="text-sm font-semibold tracking-tight">Faculty at a glance</h2>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <MiniStat icon={<GraduationCap className="size-4 text-blue-600" />} label="Teachers" value={totalTeachers} />
              <MiniStat icon={<Briefcase className="size-4 text-violet-600" />} label="Total staff" value={17} />
              <MiniStat icon={<CalendarDays className="size-4 text-emerald-600" />} label="On leave" value={2} />
              <MiniStat icon={<Award className="size-4 text-amber-600" />} label="Awards FY" value={8} />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  caption,
  tone,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  caption?: string;
  tone: string;
  accent?: "warning";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-2xl border bg-card p-4 shadow-soft-sm",
        accent === "warning" && "border-amber-500/30 bg-amber-500/[0.04]"
      )}
    >
      <div className="flex items-center gap-2">
        <div className={cn("grid size-7 place-items-center rounded-lg", tone)}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums sm:text-3xl">{value}</div>
      {caption && <div className="mt-1 text-[11px] text-muted-foreground">{caption}</div>}
    </motion.div>
  );
}

function CelebrationChip({ wish }: { wish: UpcomingWish }) {
  return (
    <div className="flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1.5 backdrop-blur-sm shadow-soft-sm">
      <div className="grid size-7 place-items-center rounded-full bg-rose-500/15 text-base">
        {wish.kind === "BIRTHDAY" ? "🎂" : wish.kind === "ANNIVERSARY" ? "🎉" : "🪔"}
      </div>
      <div className="min-w-0">
        <div className="truncate text-xs font-semibold">{wish.name}</div>
        <div className="truncate text-[10px] text-muted-foreground">
          {wish.kind === "BIRTHDAY" ? "Happy birthday" : wish.kind === "ANNIVERSARY" ? "Work anniversary" : "Festival"}
          {wish.classOrDept && ` · ${wish.classOrDept}`}
        </div>
      </div>
    </div>
  );
}

function ActionItem({
  icon,
  tone,
  href,
  text,
}: {
  icon: React.ReactNode;
  tone: string;
  href: string;
  text: string;
}) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Link
        href={href}
        className="group flex items-center gap-3 rounded-xl border bg-secondary/20 p-3 transition-colors hover:bg-secondary/40"
      >
        <div className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone)}>{icon}</div>
        <span className="flex-1 text-sm font-medium">{text}</span>
        <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </motion.li>
  );
}

function PulseRow({
  label,
  value,
  tone,
  trend,
}: {
  label: string;
  value: string;
  tone: "emerald" | "amber" | "rose";
  trend: string;
}) {
  const isPositive = trend.startsWith("+");
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="flex items-baseline gap-2">
        <span className="text-base font-bold tabular-nums">{value}</span>
        <Badge
          variant="outline"
          className={cn(
            "rounded-full text-[9px]",
            tone === "emerald" && (isPositive ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700" : "border-rose-500/40 bg-rose-500/10 text-rose-700"),
            tone === "amber" && "border-amber-500/40 bg-amber-500/10 text-amber-700",
            tone === "rose" && "border-rose-500/40 bg-rose-500/10 text-rose-700"
          )}
        >
          {trend}
        </Badge>
      </span>
    </div>
  );
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-secondary/20 p-3">
      <div className="flex justify-center">{icon}</div>
      <div className="mt-1 text-lg font-extrabold tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
