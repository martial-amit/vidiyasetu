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
import { formatINR } from "@/lib/utils";
import { todaysCollection, pendingTotals } from "@/lib/fees-store";
import { TodaysCollectionWidget } from "@/components/fees/todays-collection-widget";
import { ProductTour } from "@/components/onboarding/product-tour";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityFeed, type ActivityRow } from "@/components/dashboard/activity-feed";
import { QuickActions, type QuickAction } from "@/components/dashboard/quick-actions";
import { FadeIn, StaggerChildren, StaggerItem } from "@/components/animations";

const QUICK: QuickAction[] = [
  { href: "/dashboard/admin/students?new=1", icon: UserRoundPlus, label: "Add student", caption: "Naya admission", tone: "primary" },
  { href: "/dashboard/attendance", icon: CalendarCheck, label: "Mark attendance", caption: "Class-wise haazri", tone: "success" },
  { href: "/dashboard/fees?new=1", icon: IndianRupee, label: "Collect fees", caption: "Cash / UPI / Razorpay", tone: "amber" },
  { href: "/dashboard/notices?new=1", icon: Megaphone, label: "Send notice", caption: "Parents ko WhatsApp pe", tone: "violet" },
];

const ACTIVITY: ActivityRow[] = [
  { id: "1", icon: CalendarCheck, text: <><b className="font-semibold">Class 10-A</b>: 38/40 present (95%)</>, timeAgo: "12 min ago", tone: "success" },
  { id: "2", icon: IndianRupee, text: <><b className="font-semibold">Rohit Sharma</b> ne ₹4,500 fees pay ki (UPI)</>, timeAgo: "37 min ago", tone: "amber" },
  { id: "3", icon: MessageSquare, text: <>WhatsApp absent alert sent to 4 parents</>, timeAgo: "1 hr ago", tone: "primary" },
  { id: "4", icon: Award, text: <>Mid-term result published for <b>Class 9-A</b></>, timeAgo: "2 hr ago", tone: "violet" },
  { id: "5", icon: BookOpen, text: <>Anjali ma&apos;am ne 3 new homeworks assign kiye</>, timeAgo: "3 hr ago", tone: "primary" },
];

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  const greeting = computeGreeting();
  const today = todaysCollection(new Date().toISOString());
  const monthSoFar = await import("@/lib/fees-store").then((m) => m.thisMonthCollection());
  const thisMonthAmount = monthSoFar.total;
  const pending = pendingTotals();
  const pendingAmount = pending.total;
  const defaulterCount = pending.defaulters;

  return (
    <div className="space-y-8">
      <PageHeader
        greeting={`${greeting}, ${user?.firstName ?? "Admin"} 👋`}
        date={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        title="Aapke school ka aaj ka snapshot"
        subtitle="Real-time stats. Quick actions. Sab kuch ek glance me."
        right={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/reports">View reports</Link>
            </Button>
            <Button asChild size="sm" variant="glow">
              <Link href="/dashboard/attendance">
                <Zap className="size-3.5" /> Quick attendance
              </Link>
            </Button>
          </>
        }
      />

      {/* Stat grid */}
      <FadeIn>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Users}
            label="Total students"
            value={892}
            trend={{ value: 12, suffix: " new" }}
            caption="32 admissions this month"
            tone="primary"
            spark={[0.4, 0.55, 0.5, 0.7, 0.65, 0.85, 0.95]}
          />
          <StatCard
            icon={CalendarCheck}
            label="Today's attendance"
            value={847}
            suffix=" / 892"
            trend={{ value: 4, positive: true }}
            caption="95% present · 32 sec to mark"
            tone="success"
            spark={[0.7, 0.85, 0.8, 0.92, 0.88, 0.94, 0.95]}
          />
          <StatCard
            icon={IndianRupee}
            label="Fees collected (Jan)"
            value={Math.round(thisMonthAmount / 100)}
            format={(n) => formatINR(n).replace("₹", "")}
            prefix="₹"
            trend={{ value: 18 }}
            caption={`₹${Math.round(pendingAmount / 100 / 1000)}k pending · ${defaulterCount} defaulters`}
            tone="amber"
            spark={[0.3, 0.4, 0.5, 0.55, 0.7, 0.78, 0.82]}
          />
          <StatCard
            icon={TrendingUp}
            label="Avg result"
            value={78}
            suffix="%"
            trend={{ value: 4 }}
            caption="Class 10-B leading"
            tone="violet"
            spark={[0.55, 0.6, 0.62, 0.68, 0.7, 0.74, 0.78]}
          />
        </div>
      </FadeIn>

      {/* Quick actions */}
      <section className="space-y-3">
        <SectionLabel title="Quick actions" caption="Roz ki cheezein, ek click me" />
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
            <SectionLabel title="Recent activity" caption="Last 24 hours" />
            <Link href="#" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <ActivityFeed rows={ACTIVITY} />
        </div>

        <div className="rounded-2xl border bg-gradient-to-br from-primary/[0.04] to-transparent p-5 shadow-soft-sm">
          <SectionLabel title="Needs your attention" caption="3 items" />
          <StaggerChildren className="mt-4 space-y-3">
            <StaggerItem>
              <ActionRow
                title="12 fees defaulters"
                caption="Auto-reminder Saturday 10am"
                badge={<Badge variant="warning">Urgent</Badge>}
                href="/dashboard/fees?filter=defaulter"
              />
            </StaggerItem>
            <StaggerItem>
              <ActionRow
                title="Class 10-A attendance dip"
                caption="87% (vs 95% kal)"
                badge={<Badge variant="soft">Review</Badge>}
                href="/dashboard/admin/attendance"
              />
            </StaggerItem>
            <StaggerItem>
              <ActionRow
                title="PTM scheduled tomorrow"
                caption="142 parents notified"
                badge={<Badge variant="success">On track</Badge>}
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

function computeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
