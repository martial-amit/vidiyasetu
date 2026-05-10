import { notFound } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CalendarCheck,
  ChevronLeft,
  GraduationCap,
  MessageCircle,
  Pencil,
  Phone,
  Users,
} from "lucide-react";
import { getTeacher } from "@/lib/mock-store";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { FadeIn } from "@/components/animations";
import { formatDate } from "@/lib/utils";

export default async function TeacherDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = getTeacher(id);
  if (!t) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin/teachers"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" /> All teachers
      </Link>

      <PageHeader
        title={t.fullName}
        subtitle={`${t.designation ?? "Teacher"} · ${t.employeeId ?? ""} · joined ${formatDate(t.joinedAt)}`}
        right={
          <>
            <Button variant="outline" size="sm">
              <Pencil className="size-3.5" /> Edit
            </Button>
            {t.phone && (
              <Button asChild size="sm" className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/5" variant="outline">
                <a href={`https://wa.me/91${t.phone}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-3.5" /> WhatsApp
                </a>
              </Button>
            )}
          </>
        }
      />

      <div className="rounded-2xl border bg-card p-6 shadow-soft-sm">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <Avatar className="size-20 border-2 border-background shadow-soft sm:size-24">
            {t.avatarUrl && <AvatarImage src={t.avatarUrl} alt="" />}
            <AvatarFallback className="text-2xl font-semibold text-white" style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}>
              {(t.firstName[0] ?? "") + (t.lastName?.[0] ?? "")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Faculty profile
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight">{t.fullName}</span>
              <Badge variant="soft" className="rounded-full">{t.designation ?? "Teacher"}</Badge>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
              {t.email && <span>{t.email}</span>}
              {t.phone && <span className="font-mono tabular-nums">+91 {t.phone}</span>}
              {t.qualification && <span>{t.qualification}</span>}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {t.subjects.map((s) => (
                <Badge key={s.id} variant="soft" className="rounded-md">
                  {s.name} <span className="ml-1 text-[10px] text-muted-foreground">{s.code}</span>
                </Badge>
              ))}
            </div>
          </div>
          {t.phone && (
            <div className="flex shrink-0 gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={`tel:+91${t.phone}`}>
                  <Phone className="size-3.5" /> Call
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>

      <FadeIn>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<Users className="size-4" />} label="Classes assigned" value={t.classes.length} tone="primary" />
          <StatCard icon={<GraduationCap className="size-4" />} label="Subjects" value={t.subjects.length} tone="violet" />
          <StatCard icon={<BookOpen className="size-4" />} label="Homeworks given" value={t.homeworkCount} tone="amber" />
          <StatCard icon={<CalendarCheck className="size-4" />} label="Attendance marked" value={t.attendanceMarkedCount} tone="success" />
        </div>
      </FadeIn>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Classes assigned
          </div>
          {t.classes.length === 0 ? (
            <div className="mt-3 text-sm italic text-muted-foreground">No classes assigned yet.</div>
          ) : (
            <ul className="mt-3 divide-y">
              {t.classes.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2.5">
                  <Link href={`/dashboard/admin/classes/${c.id}`} className="text-sm font-medium hover:text-primary">
                    {c.name}
                  </Link>
                  {c.isClassTeacher && (
                    <Badge variant="success" className="rounded-full text-[10px]">Class teacher</Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Performance · last 30 days
          </div>
          <ul className="mt-3 space-y-3 text-sm">
            <PerfRow label="On-time attendance" pct={97} tone="success" />
            <PerfRow label="Homework consistency" pct={88} tone="primary" />
            <PerfRow label="Avg student improvement" pct={72} tone="violet" />
          </ul>
        </div>
      </div>
    </div>
  );
}

function PerfRow({ label, pct, tone }: { label: string; pct: number; tone: "success" | "primary" | "violet" }) {
  const color = {
    success: "from-emerald-400 to-emerald-600",
    primary: "from-primary to-blue-600",
    violet: "from-violet-400 to-violet-600",
  }[tone];
  return (
    <li className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full rounded-full bg-gradient-to-r ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
}
