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

const QUICK: QuickAction[] = [
  { href: "/dashboard/parent/fees", icon: CreditCard, label: "Pay fees", caption: "₹4,500 due 20 Jan", tone: "amber" },
  { href: "/dashboard/parent/attendance", icon: CalendarCheck, label: "Attendance", caption: "Roz ki haazri", tone: "success" },
  { href: "/dashboard/parent/homework", icon: BookOpen, label: "Today's homework", caption: "3 assigned", tone: "primary" },
  { href: "/dashboard/parent/results", icon: Award, label: "Latest results", caption: "Mid-term · 87%", tone: "violet" },
];

const ACTIVITY: ActivityRow[] = [
  { id: "1", icon: CheckCircle2, text: <>Aarav present today (08:15 entry)</>, timeAgo: "Today", tone: "success" },
  { id: "2", icon: BookOpen, text: <>New homework: <b>Maths Ex 3.2</b> · due Friday</>, timeAgo: "2 hr ago", tone: "primary" },
  { id: "3", icon: Megaphone, text: <>Notice: <b>Republic Day celebration</b> on 26 Jan</>, timeAgo: "yesterday", tone: "violet" },
  { id: "4", icon: Award, text: <>Mid-term marks published — 87% (A+)</>, timeAgo: "3 days ago", tone: "amber" },
];

export default async function ParentDashboardPage() {
  const user = await getCurrentUser();
  return (
    <div className="space-y-8">
      <PageHeader
        greeting={`Namaste, ${user?.firstName ?? "Parent"} ji 🙏`}
        date={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        title="Aapke bachche ka dashboard"
        subtitle="Attendance, fees, homework, results — sab yahan, simple aur saaf."
        right={
          <Button asChild size="sm" variant="glow">
            <Link href="/dashboard/parent/fees">
              <CreditCard className="size-3.5" /> Pay ₹4,500
            </Link>
          </Button>
        }
      />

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
                Class teacher: <span className="text-foreground/80">Sunita Sharma</span> · DAV Public School, Ludhiana
              </div>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/parent/results">View profile</Link>
            </Button>
          </div>
        </div>
      </FadeIn>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          label="Attendance (this month)"
          value={92}
          suffix="%"
          trend={{ value: 3 }}
          caption="22 of 24 days present"
          tone="success"
          spark={[0.85, 0.9, 0.88, 0.92, 0.94, 0.91, 0.92]}
        />
        <StatCard
          icon={IndianRupee}
          label="Fees due"
          value={4500}
          format={(n) => Math.round(n).toLocaleString("en-IN")}
          prefix="₹"
          caption="20 Jan deadline · UPI link sent"
          tone="amber"
        />
        <StatCard
          icon={BookOpen}
          label="Homework pending"
          value={3}
          caption="2 due is hafte me"
          tone="primary"
        />
        <StatCard
          icon={TrendingUp}
          label="Last result"
          value={87}
          suffix="%"
          trend={{ value: 5 }}
          caption="Grade A+ · Mid-term"
          tone="violet"
        />
      </div>

      {/* Quick actions */}
      <section className="space-y-3">
        <SectionLabel title="Quick actions" />
        <QuickActions actions={QUICK} />
      </section>

      {/* Activity */}
      <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="mb-4 flex items-center justify-between">
          <SectionLabel title="Recent updates" />
          <Link href="#" className="text-xs font-medium text-primary hover:underline">
            View all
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
