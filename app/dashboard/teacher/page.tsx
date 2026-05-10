import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Megaphone,
  Pencil,
  School,
  Users,
} from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityFeed, type ActivityRow } from "@/components/dashboard/activity-feed";
import { QuickActions, type QuickAction } from "@/components/dashboard/quick-actions";
import { FadeIn } from "@/components/animations";

const QUICK: QuickAction[] = [
  { href: "/dashboard/teacher/attendance", icon: CalendarCheck, label: "Mark today's attendance", caption: "Class 10-A · 32 sec", tone: "success" },
  { href: "/dashboard/teacher/homework", icon: BookOpen, label: "Assign homework", caption: "Photo + class select", tone: "primary" },
  { href: "/dashboard/teacher/marks", icon: Pencil, label: "Enter marks", caption: "Mid-term · 5 subjects", tone: "violet" },
  { href: "/dashboard/admin/notices", icon: Megaphone, label: "Send notice", caption: "Parents ko broadcast", tone: "amber" },
];

const ACTIVITY: ActivityRow[] = [
  { id: "1", icon: CheckCircle2, text: <>Marked attendance for <b>Class 10-A</b> · 38/40 present</>, timeAgo: "12 min ago", tone: "success" },
  { id: "2", icon: BookOpen, text: <>Assigned homework: <b>Linear Equations Ex 3.2</b></>, timeAgo: "2 hr ago", tone: "primary" },
  { id: "3", icon: Pencil, text: <>Submitted Mid-term marks for Maths (Class 9-A)</>, timeAgo: "yesterday", tone: "violet" },
  { id: "4", icon: ClipboardList, text: <>Reviewed 18 homework submissions</>, timeAgo: "yesterday", tone: "amber" },
];

export default async function TeacherDashboardPage() {
  const user = await getCurrentUser();
  return (
    <div className="space-y-8">
      <PageHeader
        greeting={`Namaste, ${user?.firstName ?? "Teacher"} ji 🙏`}
        date={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        title="Aaj ka schedule"
        subtitle="Aapki classes, pending homework, aur quick actions — sab yahan."
        right={
          <Button asChild size="sm" variant="glow">
            <Link href="/dashboard/teacher/attendance">
              <CalendarCheck className="size-3.5" /> Quick attendance
            </Link>
          </Button>
        }
      />

      <FadeIn>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={School} label="My classes" value={4} caption="Class 8-A, 9-A, 10-A, 10-B" tone="primary" />
          <StatCard
            icon={Users}
            label="Total students"
            value={156}
            caption="Across all classes"
            tone="success"
            spark={[0.3, 0.5, 0.55, 0.7, 0.78, 0.85, 0.92]}
          />
          <StatCard
            icon={ClipboardList}
            label="Homework pending review"
            value={23}
            caption="From last 3 assignments"
            tone="amber"
          />
          <StatCard
            icon={CalendarCheck}
            label="Attendance % (week)"
            value={94}
            suffix="%"
            trend={{ value: 2 }}
            tone="violet"
            spark={[0.85, 0.9, 0.88, 0.92, 0.94, 0.93, 0.95]}
          />
        </div>
      </FadeIn>

      <section className="space-y-3">
        <SectionLabel title="Quick actions" />
        <QuickActions actions={QUICK} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="mb-4 flex items-center justify-between">
            <SectionLabel title="Today's classes" />
            <span className="text-xs text-muted-foreground tabular-nums">3 of 5 done</span>
          </div>
          <ul className="space-y-3">
            {[
              { time: "08:30 — 09:15", subject: "Mathematics", klass: "Class 10-A", status: "done" },
              { time: "09:20 — 10:05", subject: "Mathematics", klass: "Class 9-A", status: "done" },
              { time: "11:00 — 11:45", subject: "Physics", klass: "Class 10-B", status: "done" },
              { time: "12:30 — 13:15", subject: "Mathematics", klass: "Class 8-A", status: "next" },
              { time: "14:00 — 14:45", subject: "Physics", klass: "Class 11-A", status: "later" },
            ].map((c, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl border bg-background p-3">
                <div className="text-xs font-medium tabular-nums text-muted-foreground">{c.time}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium leading-tight">{c.subject}</div>
                  <div className="text-xs text-muted-foreground">{c.klass}</div>
                </div>
                <Badge
                  variant={c.status === "done" ? "success" : c.status === "next" ? "default" : "outline"}
                  className="rounded-full text-[10px]"
                >
                  {c.status === "done" ? "Done" : c.status === "next" ? "Next" : "Later"}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <SectionLabel title="Recent activity" />
          <div className="mt-4">
            <ActivityFeed rows={ACTIVITY} />
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionLabel({ title }: { title: string }) {
  return <h2 className="text-base font-semibold tracking-tight">{title}</h2>;
}
