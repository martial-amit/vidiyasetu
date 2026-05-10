import {
  Award,
  BookOpen,
  CalendarCheck,
  IndianRupee,
  Megaphone,
  MessageSquare,
  TrendingUp,
  UserRoundPlus,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { todaysCollection, pendingTotals, thisMonthCollection } from "@/lib/fees-store";
import { TodaysCollectionWidget } from "@/components/fees/todays-collection-widget";
import { ProductTour } from "@/components/onboarding/product-tour";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityFeed, type ActivityRow } from "@/components/dashboard/activity-feed";
import { QuickActions, type QuickAction } from "@/components/dashboard/quick-actions";
import { FadeIn, StaggerChildren, StaggerItem } from "@/components/animations";
import { getServerLang } from "@/lib/i18n-server";
import { translate } from "@/lib/i18n";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const t = (en: string, hi: string) => translate(lang, en, hi);
  const greeting = computeGreeting(t);
  const today = todaysCollection(new Date().toISOString());
  const monthSoFar = thisMonthCollection();
  const thisMonthAmount = monthSoFar.total;
  const pending = pendingTotals();
  const pendingAmount = pending.total;
  const defaulterCount = pending.defaulters;

  const QUICK: QuickAction[] = [
    { href: "/dashboard/admin/students?new=1", icon: <UserRoundPlus className="size-4" />, label: t("Add student", "Add student"), caption: t("New admission", "Naya admission"), tone: "primary" },
    { href: "/dashboard/attendance", icon: <CalendarCheck className="size-4" />, label: t("Mark attendance", "Mark attendance"), caption: t("Class-wise attendance", "Class-wise haazri"), tone: "success" },
    { href: "/dashboard/fees?new=1", icon: <IndianRupee className="size-4" />, label: t("Collect fees", "Collect fees"), caption: t("Cash / UPI / Razorpay", "Cash / UPI / Razorpay"), tone: "amber" },
    { href: "/dashboard/notices?new=1", icon: <Megaphone className="size-4" />, label: t("Send notice", "Send notice"), caption: t("Broadcast to parents on WhatsApp", "Parents ko WhatsApp pe"), tone: "violet" },
  ];

  const ACTIVITY: ActivityRow[] = [
    { id: "1", icon: <CalendarCheck className="size-3.5" />, text: <><b className="font-semibold">Class 10-A</b>: 38/40 present (95%)</>, timeAgo: t("12 min ago", "12 min ago"), tone: "success" },
    { id: "2", icon: <IndianRupee className="size-3.5" />, text: <><b className="font-semibold">Rohit Sharma</b> {t("paid ₹4,500 fees (UPI)", "ne ₹4,500 fees pay ki (UPI)")}</>, timeAgo: t("37 min ago", "37 min ago"), tone: "amber" },
    { id: "3", icon: <MessageSquare className="size-3.5" />, text: <>{t("WhatsApp absent alert sent to 4 parents", "WhatsApp absent alert sent to 4 parents")}</>, timeAgo: t("1 hr ago", "1 hr ago"), tone: "primary" },
    { id: "4", icon: <Award className="size-3.5" />, text: <>{t("Mid-term result published for", "Mid-term result published for")} <b>Class 9-A</b></>, timeAgo: t("2 hr ago", "2 hr ago"), tone: "violet" },
    { id: "5", icon: <BookOpen className="size-3.5" />, text: <>{t("Anjali ma'am assigned 3 new homeworks", "Anjali ma'am ne 3 new homeworks assign kiye")}</>, timeAgo: t("3 hr ago", "3 hr ago"), tone: "primary" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        greeting={`${greeting}, ${user?.firstName ?? "Admin"} 👋`}
        date={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        title={t("Today's snapshot of your school", "Aapke school ka aaj ka snapshot")}
        subtitle={t(
          "Real-time stats. Quick actions. Everything at a glance.",
          "Real-time stats. Quick actions. Sab kuch ek glance me."
        )}
        right={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/reports">{t("View reports", "View reports")}</Link>
            </Button>
            <Button asChild size="sm" variant="glow">
              <Link href="/dashboard/attendance">
                <Zap className="size-3.5" /> {t("Quick attendance", "Quick attendance")}
              </Link>
            </Button>
          </>
        }
      />

      {/* Stat grid */}
      <FadeIn>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<Users className="size-4" />}
            label={t("Total students", "Total students")}
            value={892}
            trend={{ value: 12, suffix: t(" new", " new") }}
            caption={t("32 admissions this month", "32 admissions this month")}
            tone="primary"
            spark={[0.4, 0.55, 0.5, 0.7, 0.65, 0.85, 0.95]}
          />
          <StatCard
            icon={<CalendarCheck className="size-4" />}
            label={t("Today's attendance", "Today's attendance")}
            value={847}
            suffix=" / 892"
            trend={{ value: 4, positive: true }}
            caption={t("95% present · 32 sec to mark", "95% present · 32 sec to mark")}
            tone="success"
            spark={[0.7, 0.85, 0.8, 0.92, 0.88, 0.94, 0.95]}
          />
          <StatCard
            icon={<IndianRupee className="size-4" />}
            label={t("Fees collected (Jan)", "Fees collected (Jan)")}
            value={Math.round(thisMonthAmount / 100)}
            prefix="₹"
            trend={{ value: 18 }}
            caption={t(
              `₹${Math.round(pendingAmount / 100 / 1000)}k pending · ${defaulterCount} defaulters`,
              `₹${Math.round(pendingAmount / 100 / 1000)}k pending · ${defaulterCount} defaulters`
            )}
            tone="amber"
            spark={[0.3, 0.4, 0.5, 0.55, 0.7, 0.78, 0.82]}
          />
          <StatCard
            icon={<TrendingUp className="size-4" />}
            label={t("Avg result", "Avg result")}
            value={78}
            suffix="%"
            trend={{ value: 4 }}
            caption={t("Class 10-B leading", "Class 10-B leading")}
            tone="violet"
            spark={[0.55, 0.6, 0.62, 0.68, 0.7, 0.74, 0.78]}
          />
        </div>
      </FadeIn>

      {/* Quick actions */}
      <section className="space-y-3">
        <SectionLabel
          title={t("Quick actions", "Quick actions")}
          caption={t("Daily tasks, one click away", "Roz ki cheezein, ek click me")}
        />
        <QuickActions actions={QUICK} />
      </section>

      {/* Today's collection */}
      <TodaysCollectionWidget
        amount={today.total}
        count={today.count}
        byMethod={today.byMethod}
      />

      {/* Two-column: Activity + Pending */}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="mb-4 flex items-center justify-between">
            <SectionLabel title={t("Recent activity", "Recent activity")} caption={t("Last 24 hours", "Last 24 hours")} />
            <Link href="#" className="text-xs font-medium text-primary hover:underline">
              {t("View all", "View all")}
            </Link>
          </div>
          <ActivityFeed rows={ACTIVITY} />
        </div>

        <div className="rounded-2xl border bg-gradient-to-br from-primary/[0.04] to-transparent p-5 shadow-soft-sm">
          <SectionLabel title={t("Needs your attention", "Needs your attention")} caption={t("3 items", "3 items")} />
          <StaggerChildren className="mt-4 space-y-3">
            <StaggerItem>
              <ActionRow
                title={t("12 fees defaulters", "12 fees defaulters")}
                caption={t("Auto-reminder Saturday 10am", "Auto-reminder Saturday 10am")}
                badge={<Badge variant="warning">{t("Urgent", "Urgent")}</Badge>}
                href="/dashboard/fees?filter=defaulter"
              />
            </StaggerItem>
            <StaggerItem>
              <ActionRow
                title={t("Class 10-A attendance dip", "Class 10-A attendance dip")}
                caption={t("87% (vs 95% yesterday)", "87% (vs 95% kal)")}
                badge={<Badge variant="soft">{t("Review", "Review")}</Badge>}
                href="/dashboard/admin/attendance"
              />
            </StaggerItem>
            <StaggerItem>
              <ActionRow
                title={t("PTM scheduled tomorrow", "PTM scheduled tomorrow")}
                caption={t("142 parents notified", "142 parents notified")}
                badge={<Badge variant="success">{t("On track", "On track")}</Badge>}
                href="/dashboard/admin/notices"
              />
            </StaggerItem>
          </StaggerChildren>
        </div>
      </section>

      <ProductTour />
    </div>
  );
}

function SectionLabel({ title, caption }: { title: string; caption?: string }) {
  return (
    <div>
      <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
    </div>
  );
}

function ActionRow({
  title,
  caption,
  badge,
  href,
}: {
  title: string;
  caption: string;
  badge: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-3 rounded-xl border bg-background p-3.5 transition-all hover:-translate-y-px hover:shadow-soft-sm"
    >
      <div className="min-w-0">
        <div className="truncate text-sm font-medium">{title}</div>
        <div className="truncate text-xs text-muted-foreground">{caption}</div>
      </div>
      {badge}
    </Link>
  );
}

function computeGreeting(t: (en: string, hi: string) => string) {
  const h = new Date().getHours();
  if (h < 12) return t("Good morning", "Good morning");
  if (h < 17) return t("Good afternoon", "Good afternoon");
  return t("Good evening", "Good evening");
}
