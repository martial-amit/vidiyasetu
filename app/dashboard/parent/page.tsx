import {
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Megaphone,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityFeed, type ActivityRow } from "@/components/dashboard/activity-feed";
import { QuickActions, type QuickAction } from "@/components/dashboard/quick-actions";
import { FadeIn } from "@/components/animations";
import { listStudents } from "@/lib/mock-store";
import { listPaymentsForStudent } from "@/lib/fees-store";
import { formatINR } from "@/lib/utils";
import { getServerLang } from "@/lib/i18n-server";
import { translate } from "@/lib/i18n";

function shortDueDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(iso));
}

export default async function ParentDashboardPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const t = (en: string, hi: string) => translate(lang, en, hi);
  // Live fee summary for the linked child (demo: first student in roster).
  const child = listStudents({ pageSize: 1 }).rows[0];
  const payments = child ? listPaymentsForStudent(child.id) : [];
  const pending = payments.filter((p) => p.status !== "PAID" && p.amount - p.paidAmount > 0);
  const dueRupees = pending.reduce((s, p) => s + (p.amount - p.paidAmount), 0) / 100;
  const overdue = pending.filter((p) => p.status === "OVERDUE");
  const earliestDue = pending.length
    ? pending.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]!.dueDate
    : null;
  const dueLabel = dueRupees > 0
    ? `${formatINR(dueRupees)}${earliestDue ? " " + t("due", "due") + " " + shortDueDate(earliestDue) : ""}`
    : t("All clear", "All clear");

  const ACTIVITY: ActivityRow[] = [
    { id: "1", icon: <CheckCircle2 className="size-3.5" />, text: <>{t("Aarav present today (08:15 entry)", "Aarav present today (08:15 entry)")}</>, timeAgo: t("Today", "Today"), tone: "success" },
    { id: "2", icon: <BookOpen className="size-3.5" />, text: <>{t("New homework:", "New homework:")} <b>Maths Ex 3.2</b> · {t("due Friday", "due Friday")}</>, timeAgo: t("2 hr ago", "2 hr ago"), tone: "primary" },
    { id: "3", icon: <Megaphone className="size-3.5" />, text: <>{t("Notice:", "Notice:")} <b>{t("Republic Day celebration", "Republic Day celebration")}</b> {t("on 26 Jan", "on 26 Jan")}</>, timeAgo: t("yesterday", "yesterday"), tone: "violet" },
    { id: "4", icon: <Award className="size-3.5" />, text: <>{t("Mid-term marks published — 87% (A+)", "Mid-term marks published — 87% (A+)")}</>, timeAgo: t("3 days ago", "3 days ago"), tone: "amber" },
  ];

  const QUICK: QuickAction[] = [
    {
      href: "/dashboard/parent/fees",
      icon: <CreditCard className="size-4" />,
      label: t("Pay fees", "Pay fees"),
      caption: dueLabel,
      tone: dueRupees > 0 ? "amber" : "success",
    },
    { href: "/dashboard/parent/attendance", icon: <CalendarCheck className="size-4" />, label: t("Attendance", "Attendance"), caption: t("Daily attendance", "Roz ki haazri"), tone: "success" },
    { href: "/dashboard/parent/homework", icon: <BookOpen className="size-4" />, label: t("Today's homework", "Today's homework"), caption: t("3 assigned", "3 assigned"), tone: "primary" },
    { href: "/dashboard/parent/results", icon: <Award className="size-4" />, label: t("Latest results", "Latest results"), caption: t("Mid-term · 87%", "Mid-term · 87%"), tone: "violet" },
  ];
  return (
    <div className="space-y-8">
      <PageHeader
        greeting={t(`Hello, ${user?.firstName ?? "Parent"} 👋`, `Namaste, ${user?.firstName ?? "Parent"} ji 🙏`)}
        date={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        title={t("Your child's dashboard", "Aapke bachche ka dashboard")}
        subtitle={t(
          "Attendance, fees, homework, results — all in one place, simple and clear.",
          "Attendance, fees, homework, results — sab yahan, simple aur saaf."
        )}
        right={
          dueRupees > 0 ? (
            <Button asChild size="sm" variant="glow">
              <Link href="/dashboard/parent/fees">
                <CreditCard className="size-3.5" /> {t("Pay", "Pay")} {formatINR(dueRupees)}
              </Link>
            </Button>
          ) : null
        }
      />

      {/* Live fee due banner — only when something is owed */}
      {dueRupees > 0 && (
        <FadeIn>
          <Link
            href="/dashboard/parent/fees"
            className={`group flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-soft-sm transition-colors ${
              overdue.length > 0
                ? "border-rose-500/30 bg-rose-50 hover:bg-rose-100"
                : "border-amber-500/30 bg-amber-50 hover:bg-amber-100"
            }`}
          >
            <div
              className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                overdue.length > 0 ? "bg-rose-500 text-white" : "bg-amber-500 text-white"
              }`}
            >
              <IndianRupee className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-sm font-semibold ${overdue.length > 0 ? "text-rose-900" : "text-amber-900"}`}>
                  {overdue.length > 0
                    ? `${formatINR(dueRupees)} ${t("overdue — pay now", "overdue — abhi pay karein")}`
                    : `${formatINR(dueRupees)} ${t("fees pending", "fees pending")}${earliestDue ? " · " + t("due", "due") + " " + shortDueDate(earliestDue) : ""}`}
                </span>
                {overdue.length > 0 && <Badge variant="destructive" className="rounded-full">{overdue.length} {t("overdue", "overdue")}</Badge>}
              </div>
              <div className={`mt-0.5 text-xs ${overdue.length > 0 ? "text-rose-800/80" : "text-amber-800/80"}`}>
                {pending.length} {pending.length === 1 ? t("payment", "payment") : t("payments", "payments")} · {t("UPI / cards / netbanking — just 1 click", "UPI / cards / netbanking — sirf 1 click me")}
              </div>
            </div>
            <Button size="sm" variant="glow" className="shrink-0" asChild>
              <span><CreditCard className="size-3.5" /> {t("Pay now", "Pay now")}</span>
            </Button>
          </Link>
        </FadeIn>
      )}

      {/* Child card */}
      <FadeIn>
        <div className="rounded-2xl border bg-gradient-to-br from-primary/[0.06] via-card to-card p-5 shadow-soft-sm">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Avatar className="size-16 border bg-background">
              <AvatarImage
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=student-DAV1001"
                alt=""
              />
              <AvatarFallback>AS</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-semibold tracking-tight">Aarav Sharma</span>
                <Badge variant="soft" className="rounded-full">Class 10-A</Badge>
                <Badge variant="outline" className="rounded-full">Roll 01 · DAV1001</Badge>
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {t("Class teacher:", "Class teacher:")} <span className="text-foreground/80">Sunita Sharma</span> · DAV Public School, Ludhiana
              </div>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/parent/results">{t("View profile", "View profile")}</Link>
            </Button>
          </div>
        </div>
      </FadeIn>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<CalendarCheck className="size-4" />}
          label={t("Attendance (this month)", "Attendance (this month)")}
          value={92}
          suffix="%"
          trend={{ value: 3 }}
          caption={t("22 of 24 days present", "22 of 24 days present")}
          tone="success"
          spark={[0.85, 0.9, 0.88, 0.92, 0.94, 0.91, 0.92]}
        />
        <StatCard
          icon={<IndianRupee className="size-4" />}
          label={t("Fees due", "Fees due")}
          value={dueRupees}
          prefix="₹"
          caption={dueRupees > 0 ? (earliestDue ? `${shortDueDate(earliestDue)} ${t("deadline · UPI ready", "deadline · UPI ready")}` : t("UPI link ready", "UPI link ready")) : t("All clear · thank you", "Sab clear · dhanyavaad")}
          tone={dueRupees > 0 ? "amber" : "success"}
        />
        <StatCard
          icon={<BookOpen className="size-4" />}
          label={t("Homework pending", "Homework pending")}
          value={3}
          caption={t("2 due this week", "2 due is hafte me")}
          tone="primary"
        />
        <StatCard
          icon={<TrendingUp className="size-4" />}
          label={t("Last result", "Last result")}
          value={87}
          suffix="%"
          trend={{ value: 5 }}
          caption={t("Grade A+ · Mid-term", "Grade A+ · Mid-term")}
          tone="violet"
        />
      </div>

      {/* Quick actions */}
      <section className="space-y-3">
        <SectionLabel title={t("Quick actions", "Quick actions")} />
        <QuickActions actions={QUICK} />
      </section>

      {/* Activity */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="mb-4 flex items-center justify-between">
          <SectionLabel title={t("Recent updates", "Recent updates")} />
          <Link href="#" className="text-xs font-medium text-primary hover:underline">
            {t("View all", "View all")}
          </Link>
        </div>
        <ActivityFeed rows={ACTIVITY} />
      </section>
    </div>
  );
}

function SectionLabel({ title }: { title: string }) {
  return <h2 className="text-base font-semibold tracking-tight">{title}</h2>;
}
