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
import { getServerLang } from "@/lib/i18n-server";
import { translate } from "@/lib/i18n";

export default async function TeacherDashboardPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const t = (en: string, hi: string) => translate(lang, en, hi);

  const QUICK: QuickAction[] = [
    { href: "/dashboard/teacher/attendance", icon: <CalendarCheck className="size-4" />, label: t("Mark today's attendance", "Mark today's attendance"), caption: t("Class 10-A · 32 sec", "Class 10-A · 32 sec"), tone: "success" },
    { href: "/dashboard/teacher/homework", icon: <BookOpen className="size-4" />, label: t("Assign homework", "Assign homework"), caption: t("Photo + class select", "Photo + class select"), tone: "primary" },
    { href: "/dashboard/teacher/marks", icon: <Pencil className="size-4" />, label: t("Enter marks", "Enter marks"), caption: t("Mid-term · 5 subjects", "Mid-term · 5 subjects"), tone: "violet" },
    { href: "/dashboard/admin/notices", icon: <Megaphone className="size-4" />, label: t("Send notice", "Send notice"), caption: t("Broadcast to parents", "Parents ko broadcast"), tone: "amber" },
  ];

  const ACTIVITY: ActivityRow[] = [
    { id: "1", icon: <CheckCircle2 className="size-3.5" />, text: <>{t("Marked attendance for", "Marked attendance for")} <b>Class 10-A</b> · 38/40 {t("present", "present")}</>, timeAgo: t("12 min ago", "12 min ago"), tone: "success" },
    { id: "2", icon: <BookOpen className="size-3.5" />, text: <>{t("Assigned homework:", "Assigned homework:")} <b>Linear Equations Ex 3.2</b></>, timeAgo: t("2 hr ago", "2 hr ago"), tone: "primary" },
    { id: "3", icon: <Pencil className="size-3.5" />, text: <>{t("Submitted Mid-term marks for Maths (Class 9-A)", "Submitted Mid-term marks for Maths (Class 9-A)")}</>, timeAgo: t("yesterday", "yesterday"), tone: "violet" },
    { id: "4", icon: <ClipboardList className="size-3.5" />, text: <>{t("Reviewed 18 homework submissions", "Reviewed 18 homework submissions")}</>, timeAgo: t("yesterday", "yesterday"), tone: "amber" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        greeting={t(`Hello, ${user?.firstName ?? "Teacher"} 👋`, `Namaste, ${user?.firstName ?? "Teacher"} ji 🙏`)}
        date={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        title={t("Today's schedule", "Aaj ka schedule")}
        subtitle={t(
          "Your classes, pending homework, and quick actions — all in one place.",
          "Aapki classes, pending homework, aur quick actions — sab yahan."
        )}
        right={
          <Button asChild size="sm" variant="glow">
            <Link href="/dashboard/teacher/attendance">
              <CalendarCheck className="size-3.5" /> {t("Quick attendance", "Quick attendance")}
            </Link>
          </Button>
        }
      />

      <FadeIn>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<School className="size-4" />} label={t("My classes", "My classes")} value={4} caption={t("Class 8-A, 9-A, 10-A, 10-B", "Class 8-A, 9-A, 10-A, 10-B")} tone="primary" />
          <StatCard
            icon={<Users className="size-4" />}
            label={t("Total students", "Total students")}
            value={156}
            caption={t("Across all classes", "Across all classes")}
            tone="success"
            spark={[0.3, 0.5, 0.55, 0.7, 0.78, 0.85, 0.92]}
          />
          <StatCard
            icon={<ClipboardList className="size-4" />}
            label={t("Homework pending review", "Homework pending review")}
            value={23}
            caption={t("From last 3 assignments", "From last 3 assignments")}
            tone="amber"
          />
          <StatCard
            icon={<CalendarCheck className="size-4" />}
            label={t("Attendance % (week)", "Attendance % (week)")}
            value={94}
            suffix="%"
            trend={{ value: 2 }}
            tone="violet"
            spark={[0.85, 0.9, 0.88, 0.92, 0.94, 0.93, 0.95]}
          />
        </div>
      </FadeIn>

      <section className="space-y-3">
        <SectionLabel title={t("Quick actions", "Quick actions")} />
        <QuickActions actions={QUICK} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="mb-4 flex items-center justify-between">
            <SectionLabel title={t("Today's classes", "Today's classes")} />
            <span className="text-xs text-muted-foreground tabular-nums">{t("3 of 5 done", "3 of 5 done")}</span>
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
                  {c.status === "done" ? t("Done", "Done") : c.status === "next" ? t("Next", "Next") : t("Later", "Later")}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <SectionLabel title={t("Recent activity", "Recent activity")} />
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
