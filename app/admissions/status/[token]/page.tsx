import { notFound } from "next/navigation";
import { ADMISSION_STAGES, getApplicationByToken, getPublicSchool } from "@/lib/admissions-store";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { StatusTimeline } from "./status-timeline";
import { GraduationCap } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "Application Status" };

export default async function AdmissionStatusPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  if (!isFeatureEnabled("onlineAdmissions")) notFound();
  const { token } = await params;
  const app = getApplicationByToken(token);
  if (!app) notFound();
  const school = getPublicSchool("dav-ludhiana") ?? getPublicSchool("sunrise-pune");
  const primary = school?.primaryColor ?? "#2563EB";

  const stage = ADMISSION_STAGES.find((s) => s.code === app.stage)!;

  return (
    <div className="min-h-dvh bg-gradient-to-b from-background via-background to-secondary/20">
      <header className="border-b bg-card">
        <div className="container mx-auto flex items-center gap-3 px-4 py-5">
          <div
            className="grid size-10 place-items-center rounded-xl"
            style={{ backgroundColor: primary }}
          >
            <GraduationCap className="size-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight">Application Status</h1>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {app.applicationNo} · for Grade {app.applyingFor.grade} · {app.applyingFor.academicYear}
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl border bg-card p-6 shadow-soft-md">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Applicant</p>
              <h2 className="text-lg font-bold">
                {app.child.firstName} {app.child.lastName}
              </h2>
            </div>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${stage.tone}`}
            >
              {stage.label}
            </span>
          </div>

          <StatusTimeline history={app.history} primary={primary} />

          {app.interviewSlot && app.stage === "INTERVIEW_SCHEDULED" && (
            <div className="mt-5 rounded-2xl border-2 border-cyan-500/30 bg-cyan-500/5 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-700">
                Interview scheduled
              </div>
              <div className="mt-1 text-base font-bold">
                {new Date(app.interviewSlot.dateISO).toLocaleString("en-IN", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{app.interviewSlot.venue}</p>
            </div>
          )}

          {!app.appFee.paid && (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-amber-500/40 bg-amber-500/5 p-4 text-center">
              <p className="text-sm font-medium text-amber-800">
                Application fee pending. Please complete payment to confirm your slot.
              </p>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          Status updates are sent on WhatsApp. Save this page bookmark for the latest.
        </p>
      </main>
    </div>
  );
}
