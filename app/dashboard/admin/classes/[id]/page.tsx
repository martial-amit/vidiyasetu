import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarCheck, GraduationCap, ChevronLeft, BookOpen, TrendingUp, Users } from "lucide-react";
import { getClass, listStudents } from "@/lib/mock-store";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import { FadeIn } from "@/components/animations";

export default async function ClassDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cls = getClass(id);
  if (!cls) notFound();
  const { rows: classStudents } = listStudents({ classId: cls.id, pageSize: 50 });
  const avgAttendance = Math.round(
    classStudents.reduce((s, st) => s + st.attendancePct, 0) / Math.max(1, classStudents.length)
  );
  const avgMarks = Math.round(
    classStudents.reduce((s, st) => s + st.lastMarksPct, 0) / Math.max(1, classStudents.length)
  );

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin/classes"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" /> All classes
      </Link>

      <PageHeader
        title={cls.name}
        subtitle={`Grade ${cls.grade} · Section ${cls.section} · ${classStudents.length} students`}
        right={
          <>
            <Button variant="outline" size="sm">
              <Users className="size-3.5" /> View students
            </Button>
            <Button size="sm" variant="glow">
              <CalendarCheck className="size-3.5" /> Mark attendance
            </Button>
          </>
        }
      />

      <FadeIn>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Users className="size-4" />}
            label="Total students"
            value={classStudents.length}
            tone="primary"
            spark={[0.3, 0.5, 0.55, 0.7, 0.78, 0.85, 0.92]}
          />
          <StatCard
            icon={<CalendarCheck className="size-4" />}
            label="Avg attendance"
            value={avgAttendance}
            suffix="%"
            tone="success"
            spark={[0.7, 0.85, 0.8, 0.92, 0.88, 0.94, 0.95]}
          />
          <StatCard
            icon={<TrendingUp className="size-4" />}
            label="Avg performance"
            value={avgMarks}
            suffix="%"
            tone="violet"
          />
          <StatCard
            icon={<BookOpen className="size-4" />}
            label="Subjects"
            value={cls.subjects.length}
            caption={cls.subjects.map((s) => s.code).join(" · ")}
            tone="amber"
          />
        </div>
      </FadeIn>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Class teacher
          </div>
          {cls.classTeacherName ? (
            <div className="mt-3 flex items-center gap-3">
              <Avatar className="size-12 border">
                {cls.classTeacherAvatar && <AvatarImage src={cls.classTeacherAvatar} alt="" />}
                <AvatarFallback>{cls.classTeacherName[0]}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-semibold">{cls.classTeacherName}</div>
                <div className="text-sm text-muted-foreground">
                  <GraduationCap className="mr-1 inline size-3" /> Class teacher
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3 text-sm italic text-muted-foreground">No class teacher assigned</div>
          )}
          <div className="mt-5">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Subjects</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {cls.subjects.map((s) => (
                <Badge key={s.id} variant="soft" className="rounded-md">
                  {s.name}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Students roll · Top {Math.min(10, classStudents.length)}
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href={`/dashboard/admin/students?classId=${cls.id}`}>View all</Link>
            </Button>
          </div>
          <ul className="divide-y">
            {classStudents.slice(0, 10).map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5">
                <Avatar className="size-8 border">
                  {s.avatarUrl && <AvatarImage src={s.avatarUrl} alt="" />}
                  <AvatarFallback className="text-[10px]">{s.firstName[0]}{s.lastName?.[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{s.fullName}</div>
                  <div className="text-xs text-muted-foreground">Roll {s.rollNo} · {s.admissionNo}</div>
                </div>
                <Badge variant={s.attendancePct >= 85 ? "success" : "warning"} className="rounded-full text-[10px] tabular-nums">
                  {s.attendancePct}%
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
