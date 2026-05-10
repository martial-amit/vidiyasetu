import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Calendar, Mail, MessageCircle, Phone, ShieldAlert, Users } from "lucide-react";
import {
  getSchoolBillingProfile,
  getSubscription,
  listInvoices,
  PLANS,
} from "@/lib/billing-store";
import { listImpersonations, listTickets } from "@/lib/ops-store";
import { SubscriptionActions } from "./subscription-actions";
import { ImpersonateButton } from "./impersonate-button";
import { QuotaPanel } from "./quota-panel";

export const metadata = { title: "Ops · School" };

function rupees(p: number) {
  if (p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${(p / 100).toLocaleString("en-IN")}`;
}

export default async function SchoolDetailPage({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  const { schoolId } = await params;
  const profile = getSchoolBillingProfile(schoolId);
  const sub = getSubscription(schoolId);
  if (!profile || !sub) notFound();

  const invoices = listInvoices({ schoolId });
  const tickets = listTickets().filter((t) => t.schoolId === schoolId);
  const impersonationsForSchool = listImpersonations().filter((i) => i.schoolId === schoolId);
  const plan = PLANS[sub.plan];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2">
        <Link href="/admin/schools" className="inline-flex w-fit items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3" /> All schools
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{profile.schoolName}</h1>
            <p className="text-sm text-muted-foreground">
              {profile.schoolId} · {profile.city}, {profile.state} · joined{" "}
              {new Date(profile.signedUpAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </p>
          </div>
          <ImpersonateButton schoolId={profile.schoolId} schoolName={profile.schoolName} />
        </div>
      </div>

      {/* Quick contact */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ContactCard
          icon={<Users className="size-4 text-blue-600" />}
          label="Primary contact"
          value={profile.contactName}
          caption={profile.contactEmail}
          tone="bg-blue-500/10"
        />
        <ContactCard
          icon={<Phone className="size-4 text-emerald-600" />}
          label="Phone"
          value={`+91 ${profile.contactPhone}`}
          caption="Tap to call"
          tone="bg-emerald-500/10"
          href={`tel:+91${profile.contactPhone}`}
        />
        <ContactCard
          icon={<Mail className="size-4 text-amber-600" />}
          label="Email"
          value={profile.contactEmail}
          caption="Tap to email"
          tone="bg-amber-500/10"
          href={`mailto:${profile.contactEmail}`}
        />
        <ContactCard
          icon={<MessageCircle className="size-4 text-violet-600" />}
          label="WhatsApp"
          value={`+91 ${profile.contactPhone}`}
          caption="Open chat"
          tone="bg-violet-500/10"
          href={`https://wa.me/91${profile.contactPhone}`}
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          {/* Subscription summary + actions */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Subscription</h2>
              <span className="text-[11px] text-muted-foreground capitalize">
                {sub.cycle.toLowerCase()} · {sub.autoRenew ? "auto-renew on" : "auto-renew off"}
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <SubInfo label="Plan" value={plan.label} caption={`₹${plan.ratePerStudentPaisePerMonth / 100}/student/mo`} />
              <SubInfo label="Status" value={sub.status.toLowerCase().replace("_", " ")} caption={sub.trialDaysRemaining ? `${sub.trialDaysRemaining} trial days left` : undefined} highlight={sub.status === "PAST_DUE" || sub.status === "GRACE" || sub.status === "SUSPENDED"} />
              <SubInfo label="This cycle" value={rupees(sub.amountThisCyclePaise)} caption={`Period ends ${new Date(sub.currentPeriodEnd).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`} />
            </div>

            <SubscriptionActions schoolId={profile.schoolId} status={sub.status} plan={sub.plan} />
          </section>

          {/* Invoices */}
          <section className="rounded-2xl border bg-card shadow-soft-sm">
            <div className="flex items-baseline justify-between border-b px-5 py-3">
              <h2 className="text-sm font-semibold tracking-tight">Invoice history</h2>
              <span className="text-[11px] text-muted-foreground">{invoices.length} total</span>
            </div>
            <ul className="divide-y">
              {invoices.length === 0 && <li className="px-5 py-8 text-center text-xs text-muted-foreground">No invoices yet (still on trial).</li>}
              {invoices.map((inv) => (
                <li key={inv.id} className="grid grid-cols-[1.4fr_1fr_1fr_120px] items-center gap-3 px-5 py-2.5 transition-colors hover:bg-secondary/30">
                  <div className="font-mono text-xs">{inv.number}</div>
                  <div className="text-[11px] text-muted-foreground tabular-nums">
                    {new Date(inv.issueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                  <span
                    className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                      inv.status === "PAID"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                        : inv.status === "OVERDUE"
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-700"
                          : "border-blue-500/40 bg-blue-500/10 text-blue-700"
                    }`}
                  >
                    {inv.status.toLowerCase()}
                  </span>
                  <div className="text-right font-mono text-xs tabular-nums">{rupees(inv.totalPaise)}</div>
                </li>
              ))}
            </ul>
          </section>

          {/* Tickets */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Support tickets</h2>
              <Link href="/admin/support" className="text-[11px] font-medium text-primary hover:underline">
                Full queue
              </Link>
            </div>
            {tickets.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">No tickets from this school.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {tickets.map((t) => (
                  <li key={t.id} className="rounded-lg border bg-secondary/20 p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-semibold leading-snug">{t.subject}</span>
                      <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">{t.number}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-muted-foreground capitalize">
                      {t.priority.toLowerCase()} · {t.status.toLowerCase().replace("_", " ")}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-5 self-start lg:sticky lg:top-20">
          {/* Lifecycle */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <Calendar className="size-4 text-blue-500" /> Lifecycle log
            </h2>
            <ol className="mt-3 space-y-2 text-xs">
              {sub.lifecycleHistory.map((h, i) => (
                <li key={i} className="flex gap-2">
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {new Date(h.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </span>
                  <div>
                    <span className="capitalize">
                      {h.from ? `${h.from.toLowerCase().replace("_", " ")} → ` : ""}
                      <span className="font-semibold">{h.to.toLowerCase().replace("_", " ")}</span>
                    </span>
                    {h.note && <div className="text-muted-foreground">{h.note}</div>}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Quotas */}
          <QuotaPanel schoolId={profile.schoolId} />

          {/* GST */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <BookOpen className="size-4 text-amber-500" /> Billing details
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              <DetailRow label="GSTIN" value={profile.gstin ?? "Not provided"} />
              <DetailRow label="Place of supply" value={profile.intraState ? "Punjab (intra)" : "Inter-state"} />
              <DetailRow label="Tax split" value={profile.intraState ? "CGST 9% + SGST 9%" : "IGST 18%"} />
              <DetailRow label="Auto-renew" value={sub.autoRenew ? "On" : "Off"} />
            </ul>
          </section>

          {/* Impersonation log */}
          <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
              <ShieldAlert className="size-4 text-rose-500" /> Impersonation log
            </h2>
            {impersonationsForSchool.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">Never impersonated.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {impersonationsForSchool.map((e) => (
                  <li key={e.id} className="rounded-lg border bg-secondary/20 p-2.5">
                    <div className="font-medium">{e.superAdminEmail}</div>
                    <div className="text-[11px] text-muted-foreground tabular-nums">
                      {new Date(e.initiatedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                      {e.endedAt && ` — ended after ${Math.round((new Date(e.endedAt).getTime() - new Date(e.initiatedAt).getTime()) / 60000)}m`}
                    </div>
                    <div className="mt-0.5 italic text-muted-foreground">&ldquo;{e.reason}&rdquo;</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function ContactCard({
  icon,
  label,
  value,
  caption,
  tone,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  caption: string;
  tone: string;
  href?: string;
}) {
  const inner = (
    <div className="rounded-2xl border bg-card p-4 shadow-soft-sm transition-shadow hover:shadow-soft-md">
      <div className="flex items-center gap-2">
        <div className={`grid size-7 place-items-center rounded-lg ${tone}`}>{icon}</div>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-2 truncate text-sm font-semibold">{value}</div>
      <div className="truncate text-[11px] text-muted-foreground">{caption}</div>
    </div>
  );
  return href ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {inner}
    </a>
  ) : (
    inner
  );
}

function SubInfo({ label, value, caption, highlight }: { label: string; value: string; caption?: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border bg-secondary/20 p-3 ${highlight ? "border-amber-500/30 bg-amber-500/5" : ""}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-base font-bold capitalize">{value}</div>
      {caption && <div className="text-[10px] text-muted-foreground">{caption}</div>}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-baseline justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </li>
  );
}
