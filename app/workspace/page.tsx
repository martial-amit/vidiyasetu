import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BrandLink, FormField, Notice, Panel, button, field, secondaryButton } from "@/components/workspace/ui";
import { ThemeSwitch } from "@/components/workspace/theme-switch";
import { workspaceAccess } from "@/lib/live-auth";
import { supabaseAuthConfig, usesSupabaseAuth } from "@/lib/live-config";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const statuses = {
  "school-created": "Your school workspace is ready.",
  "class-added": "Class added.",
  "student-added": "Student added.",
  "student-updated": "Student status updated.",
  "fee-recorded": "Fee payment saved and a receipt number assigned.",
  invalid: "Check the details and try again.",
  duplicate: "That admission number or class already exists in your school.",
  conflict: "This request conflicts with a previous submission. Refresh the page and try again.",
  "no-year": "Your school has no active academic year.",
  failed: "We couldn't save this change. Try again.",
  signout: "We couldn't sign you out. Try again.",
};

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const pageSize = 50;

function NoticeBar({ notice }: { notice?: string }) {
  if (!notice || !Object.hasOwn(statuses, notice)) return null;
  const message = statuses[notice as keyof typeof statuses];
  const saved = ["school-created", "class-added", "student-added", "student-updated", "fee-recorded"].includes(notice);
  return <Notice tone={saved ? "success" : "error"}>{message}</Notice>;
}

function WorkspaceHeader({ school }: { school?: string }) {
  return <header className="border-b bg-card">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
      <div className="flex flex-wrap items-center gap-4"><BrandLink />{school && <p className="border-l pl-4 text-sm text-muted-foreground">{school}</p>}</div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/account" className={secondaryButton}>My account</Link>
        <ThemeSwitch />
        <form method="post" action="/api/auth/sign-out"><button className={secondaryButton}>Sign out</button></form>
      </div>
    </div>
  </header>;
}

function SchoolSetup({ notice }: { notice?: string }) {
  return <div className="min-h-screen bg-background text-foreground">
    <WorkspaceHeader />
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">Set up your school</h1>
      <p className="mb-6 text-muted-foreground">Create the workspace where your classes, students and fee records will be saved.</p>
      <div className="grid gap-4">
        <NoticeBar notice={notice} />
        <Panel title="School details">
          <form method="post" action="/api/workspace/setup" className="grid gap-4">
            <FormField label="School name"><input className={field} name="schoolName" minLength={2} maxLength={120} required /></FormField>
            <FormField label="City"><input className={field} name="city" minLength={2} maxLength={80} required /></FormField>
            <FormField label="Your name"><input className={field} name="adminName" minLength={2} maxLength={100} autoComplete="name" required /></FormField>
            <button className={button}>Create workspace</button>
          </form>
        </Panel>
      </div>
    </main>
  </div>;
}

function listUrl(page: number, query: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("q", query);
  return "/workspace?" + params.toString() + "#students";
}

export default async function Workspace({ searchParams }: {
  searchParams: Promise<{ notice?: string; q?: string; page?: string }>;
}) {
  if (!usesSupabaseAuth()) notFound();
  if (!supabaseAuthConfig()) redirect("/sign-in?notice=unavailable");
  const access = await workspaceAccess();
  if (access.kind === "signed-out") redirect("/sign-in");

  const { notice, q, page } = await searchParams;
  if (access.kind === "setup") return <SchoolSetup notice={notice} />;
  if (access.kind === "unassigned") return <div className="min-h-screen bg-background text-foreground">
    <WorkspaceHeader />
    <main className="mx-auto grid max-w-xl gap-4 px-5 py-12">
      <NoticeBar notice={notice} />
      <Panel title="School access required"><p className="text-sm text-muted-foreground">Your account has no active school workspace. Contact your school administrator.</p></Panel>
    </main>
  </div>;

  const school = access.school;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const pageValue = Number(page);
  const pageNumber = Number.isSafeInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 1000) : 1;
  const where = {
    schoolId: school.id,
    ...(query ? { OR: [
      { fullName: { contains: query, mode: "insensitive" as const } },
      { admissionNo: { contains: query, mode: "insensitive" as const } },
    ] } : {}),
  };

  const [classes, students, studentCount, payments, collected] = await Promise.all([
    db.class.findMany({ where: { schoolId: school.id, academicYear: { isActive: true } },
      select: { id: true, name: true }, orderBy: [{ grade: "asc" }, { section: "asc" }] }),
    db.student.findMany({ where, orderBy: [{ fullName: "asc" }, { id: "asc" }],
      skip: (pageNumber - 1) * pageSize, take: pageSize,
      select: { id: true, admissionNo: true, fullName: true, active: true, class: { select: { name: true } } } }),
    db.student.count({ where }),
    db.feePayment.findMany({ where: { schoolId: school.id, status: "PAID" }, take: 30,
      orderBy: [{ paidAt: "desc" }, { id: "desc" }],
      select: { id: true, amount: true, method: true, paidAt: true, student: { select: { fullName: true } },
        receipt: { select: { receiptNo: true } } } }),
    db.feePayment.aggregate({ where: { schoolId: school.id, status: "PAID" }, _sum: { amount: true } }),
  ]);
  const active = students.filter((student) => student.active);

  return <div className="min-h-screen bg-background text-foreground">
    <WorkspaceHeader school={school.name} />
    <main className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{school.city || "School workspace"}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{school.name}</h1>
        </div>
        <a className={button} href="#record-payment">Record fee payment</a>
      </div>
      <nav aria-label="Workspace sections" className="flex gap-5 border-b pb-3 text-sm font-medium">
        <a className="hover:underline" href="#students">Students</a>
        <a className="hover:underline" href="#classes">Classes</a>
        <a className="hover:underline" href="#payments">Fee ledger</a>
      </nav>
      <NoticeBar notice={notice} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel title="Students" id="students">
          <form method="get" action="/workspace" className="mb-4 flex gap-2">
            <input className={field} name="q" aria-label="Search students" placeholder="Name or admission number" defaultValue={query} maxLength={80} />
            <button className={secondaryButton}>Search</button>
          </form>
          {students.length ? <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-muted-foreground"><tr><th scope="col" className="py-2 pr-3">Student</th><th scope="col" className="pr-3">Class</th><th scope="col">Status</th></tr></thead>
              <tbody>{students.map((student) => <tr key={student.id} className="border-b last:border-b-0">
                <td className="py-3 pr-3"><p className="font-medium">{student.fullName}</p><p className="text-xs text-muted-foreground">{student.admissionNo}</p></td>
                <td className="pr-3">{student.class?.name ?? "Unassigned"}</td>
                <td><form method="post" action="/api/workspace/student-status" className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={student.id} /><input type="hidden" name="active" value={student.active ? "no" : "yes"} />
                  <span className="text-xs">{student.active ? "Active" : "Inactive"}</span>
                  <button className="rounded px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-muted dark:text-blue-300" aria-label={(student.active ? "Deactivate " : "Activate ") + student.fullName}>{student.active ? "Deactivate" : "Activate"}</button>
                </form></td>
              </tr>)}</tbody>
            </table>
          </div> : <p className="py-3 text-sm text-muted-foreground">{query ? "No matching students." : "No students on this page."}</p>}
          <div className="mt-4 flex items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">{studentCount} {query ? "matching" : "total"} students</p>
            <div className="flex gap-3">
              {pageNumber > 1 && <Link className="font-medium underline" href={listUrl(pageNumber - 1, query)}>Previous</Link>}
              {pageNumber < 1000 && pageNumber * pageSize < studentCount && <Link className="font-medium underline" href={listUrl(pageNumber + 1, query)}>Next</Link>}
            </div>
          </div>
        </Panel>
        <div className="grid gap-5">
          <Panel title="Add a student">
            <form method="post" action="/api/workspace/student" className="grid gap-3">
              <FormField label="Admission number"><input className={field} name="admissionNo" maxLength={40} required /></FormField>
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField label="First name"><input className={field} name="firstName" maxLength={60} required /></FormField>
                <FormField label="Last name"><input className={field} name="lastName" maxLength={60} /></FormField>
              </div>
              <FormField label="Class"><select className={field} name="classId"><option value="">Unassigned</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></FormField>
              <button className={button}>Add student</button>
            </form>
          </Panel>
          <Panel title="Classes" id="classes">
            <p className="mb-4 text-sm text-muted-foreground">{classes.length ? classes.map((item) => item.name).join(", ") : "Add a class to assign students to it."}</p>
            <form method="post" action="/api/workspace/class" className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Grade"><input className={field} type="number" min={1} max={12} name="grade" required /></FormField>
                <FormField label="Section"><input className={field} name="section" placeholder="A" maxLength={8} required /></FormField>
              </div>
              <button className={secondaryButton}>Add class</button>
            </form>
          </Panel>
        </div>
        <Panel title="Recent fee payments" id="payments">
          <p className="mb-4 text-sm text-muted-foreground">Total recorded: <strong className="text-foreground">{currency.format((collected._sum.amount ?? 0) / 100)}</strong></p>
          {payments.length ? <ol className="divide-y">{payments.map((payment) => <li key={payment.id} className="flex justify-between gap-3 py-3 text-sm">
            <div><p className="font-medium">{payment.student.fullName}</p><p className="break-all text-xs text-muted-foreground">{payment.receipt?.receiptNo || "Receipt unavailable"}</p></div>
            <div className="shrink-0 text-right"><p className="font-semibold">{currency.format(payment.amount / 100)}</p><p className="text-xs text-muted-foreground">{payment.method}{payment.paidAt && " · " + dateFormat.format(payment.paidAt)}</p></div>
          </li>)}</ol> : <p className="text-sm text-muted-foreground">No payments recorded yet.</p>}
        </Panel>
        <Panel title="Record a fee payment" id="record-payment">
          <p className="mb-4 text-sm text-muted-foreground">Record money already received. Use student search if you cannot find the student.</p>
          <form method="post" action="/api/workspace/payment" className="grid gap-3">
            <input type="hidden" name="reference" value={randomUUID()} />
            <FormField label="Student">
              <select className={field} name="studentId" required defaultValue=""><option value="" disabled>Select an active student</option>
                {active.map((student) => <option key={student.id} value={student.id}>{student.fullName} · {student.admissionNo}</option>)}
              </select>
            </FormField>
            <FormField label="Amount (₹)"><input className={field} type="number" inputMode="decimal" name="amount" min="0.01" max="1000000" step="0.01" required /></FormField>
            <FormField label="Payment method"><select className={field} name="method">
              <option value="CASH">Cash</option><option value="UPI">UPI</option><option value="CARD">Card</option>
              <option value="NETBANKING">Bank transfer</option><option value="CHEQUE">Cheque</option><option value="OTHER">Other</option>
            </select></FormField>
            <button className={button + " disabled:cursor-not-allowed disabled:opacity-50"} disabled={!active.length}>Save payment</button>
          </form>
        </Panel>
      </div>
    </main>
  </div>;
}
