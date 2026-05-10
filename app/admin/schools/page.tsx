import { listSchoolBillingProfiles, listSubscriptions, PLANS } from "@/lib/billing-store";
import { SchoolsTable } from "./schools-table";

export const metadata = { title: "Ops · Schools" };

export default async function OpsSchoolsPage() {
  const profiles = listSchoolBillingProfiles();
  const subs = listSubscriptions();
  const subById = new Map(subs.map((s) => [s.schoolId, s]));

  const rows = profiles
    .map((p) => {
      const sub = subById.get(p.schoolId);
      if (!sub) return null;
      return {
        schoolId: p.schoolId,
        name: p.schoolName,
        city: p.city,
        state: p.state,
        students: p.studentCount,
        plan: sub.plan,
        planLabel: PLANS[sub.plan].label,
        status: sub.status,
        cycle: sub.cycle,
        amountPaise: sub.amountThisCyclePaise,
        signedUpAt: p.signedUpAt,
        contactEmail: p.contactEmail,
        contactPhone: p.contactPhone,
      };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Schools</h1>
        <p className="text-sm text-muted-foreground">
          {rows.length} schools · search, filter, and drill into health, billing, and support per school.
        </p>
      </div>
      <SchoolsTable rows={rows} />
    </div>
  );
}
