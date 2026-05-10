import Link from "next/link";
import {
  BarChart3,
  CalendarCheck,
  IndianRupee,
  Users,
  Award,
  TrendingUp,
  Clock,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { getServerLang } from "@/lib/i18n-server";
import { translate } from "@/lib/i18n";
import { getCurrentOrganisation } from "@/lib/org/server";
import { terms } from "@/lib/org/terms";

interface ReportCard {
  href: string;
  icon: React.ReactNode;
  title: string;
  caption: string;
  status?: "live" | "soon";
  tone: "primary" | "success" | "amber" | "violet";
}

export default async function ReportsHubPage() {
  const lang = await getServerLang();
  const t = (en: string, hi: string) => translate(lang, en, hi);
  const org = await getCurrentOrganisation();
  const term = terms(org.type);

  const reports: ReportCard[] = [
    {
      href: "/dashboard/admin/fees/reports",
      icon: <IndianRupee className="size-5" />,
      title: t("Fees report", "Fees report"),
      caption: t(
        "Collections trend, class-wise breakup, ageing, defaulters",
        "Collections trend, class-wise breakup, ageing, defaulters"
      ),
      status: "live",
      tone: "amber",
    },
    {
      href: "/dashboard/admin/attendance",
      icon: <CalendarCheck className="size-5" />,
      title: t("Attendance report", "Attendance report"),
      caption: t(
        `Daily / monthly attendance per ${term.class.singular.toLowerCase()}`,
        `Daily / monthly attendance per ${term.class.singular.toLowerCase()}`
      ),
      status: "live",
      tone: "success",
    },
    {
      href: "/dashboard/admin/exams",
      icon: <Award className="size-5" />,
      title: t("Exam results", "Exam results"),
      caption: t("Class average, top performers, subject trends", "Class average, top performers, subject trends"),
      status: "live",
      tone: "violet",
    },
    {
      href: "/dashboard/admin/students",
      icon: <Users className="size-5" />,
      title: t(`${term.student.singular} report`, `${term.student.singular} report`),
      caption: t("Roster export, demographics, parent contact", "Roster export, demographics, parent contact"),
      status: "live",
      tone: "primary",
    },
    {
      href: "#",
      icon: <TrendingUp className="size-5" />,
      title: t("Growth & trends", "Growth & trends"),
      caption: t("Year-over-year admissions, retention, churn", "Year-over-year admissions, retention, churn"),
      status: "soon",
      tone: "primary",
    },
    {
      href: "#",
      icon: <Clock className="size-5" />,
      title: t("Custom report builder", "Custom report builder"),
      caption: t("Pick fields, save filters, schedule emails", "Pick fields, save filters, schedule emails"),
      status: "soon",
      tone: "violet",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("Reports", "Reports")}
        subtitle={t(
          "All your reports in one place — pick a category to dive in.",
          "All your reports in one place — pick a category to dive in."
        )}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => {
          const isLive = r.status !== "soon";
          const className = `group relative flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-soft-sm transition-all ${
            isLive ? "hover:-translate-y-px hover:shadow-soft" : "opacity-70"
          }`;
          const inner = (
            <>
              <div className="flex items-start justify-between">
                <span
                  className={`grid size-10 place-items-center rounded-xl ${
                    r.tone === "primary"
                      ? "bg-primary/10 text-primary"
                      : r.tone === "success"
                      ? "bg-emerald-500/15 text-emerald-600"
                      : r.tone === "amber"
                      ? "bg-amber-500/15 text-amber-600"
                      : "bg-violet-500/15 text-violet-600"
                  }`}
                >
                  {r.icon}
                </span>
                {!isLive && (
                  <Badge variant="soft" className="rounded-full text-[10px]">
                    {t("Coming soon", "Coming soon")}
                  </Badge>
                )}
              </div>
              <div>
                <h3 className="text-base font-semibold tracking-tight">{r.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{r.caption}</p>
              </div>
              {isLive && (
                <div className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  {t("Open", "Open")} <ArrowRight className="size-3" />
                </div>
              )}
            </>
          );
          return isLive ? (
            <Link key={r.title} href={r.href} className={className}>
              {inner}
            </Link>
          ) : (
            <div key={r.title} className={className}>
              {inner}
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border bg-gradient-to-br from-primary/[0.04] to-card p-5 shadow-soft-sm">
        <div className="flex items-start gap-3">
          <BarChart3 className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <h2 className="text-sm font-semibold">{t("Need a custom report?", "Need a custom report?")}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t(
                "Tell us what you need — our team builds it within 48 hours for Pro and Enterprise plans.",
                "Tell us what you need — our team builds it within 48 hours for Pro and Enterprise plans."
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
