import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, ListChecks, ReceiptIndianRupee } from "lucide-react";
import { BrandLink, button, secondaryButton } from "./ui";
import { ThemeSwitch } from "./theme-switch";

const features = [
  { title: "Classes and sections", description: "Organise grades and sections for the active academic year, with a class list you can refer to throughout the term.", Icon: BookOpen },
  { title: "Student register", description: "Save admissions, assign classes, and find a student by name or admission number. Mark inactive records without removing their history.", Icon: GraduationCap },
  { title: "Fee ledger", description: "Record a payment already received and keep its amount, method and receipt number together.", Icon: ReceiptIndianRupee },
];

const examples = [
  { name: "Aanya S.", id: "ADM-104", className: "6-A", initials: "AS" },
  { name: "Kabir R.", id: "ADM-105", className: "6-A", initials: "KR" },
  { name: "Meera K.", id: "ADM-106", className: "7-B", initials: "MK" },
];

const steps = [
  { title: "Create an account", detail: "Use the approved email for your school and open the verification link in the same browser." },
  { title: "Set up your school", detail: "Add your school name and city, then create the grades and sections you need." },
  { title: "Start recording", detail: "Add admissions to your student register and log fees as payments come in." },
];

const questions = [
  { question: "Who can register?", answer: "Registration is currently invite-only. Use the approved email for your school. Your Supabase dashboard login is separate from your SMS account." },
  { question: "Can I sign in without a password?", answer: "Yes. Choose Email link on the sign-in page and use your approved email. After signing in, open My account if you want to set a password." },
  { question: "Does the fee ledger collect money online?", answer: "The workspace currently records payments you’ve already received in cash, UPI or other supported methods. Each saved payment gets a receipt number." },
];

function WorkspacePreview() {
  return <figure className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_22px_65px_-24px_rgba(37,99,235,0.42)]">
    <figcaption className="flex items-center justify-between gap-3 border-b border-border bg-muted/55 px-4 py-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5 text-sm font-semibold"><ListChecks className="shrink-0 text-blue-700 dark:text-blue-300" size={18} aria-hidden="true" />Student register</div>
      <span className="shrink-0 text-xs text-muted-foreground">Example records</span>
    </figcaption>
    <div className="px-4 pb-3 pt-2 sm:px-5">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border text-xs text-muted-foreground"><tr>
          <th scope="col" className="py-3 pr-2 font-medium">Student</th>
          <th scope="col" className="py-3 pr-2 font-medium">Admission no.</th>
          <th scope="col" className="py-3 font-medium">Class</th>
        </tr></thead>
        <tbody className="divide-y divide-border">
          {examples.map((student) => <tr key={student.id}>
            <td className="py-3 pr-2 font-medium"><span className="flex items-center gap-2.5"><span aria-hidden="true" className="hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600/10 text-xs text-blue-700 dark:text-blue-300 sm:grid">{student.initials}</span>{student.name}</span></td>
            <td className="pr-2 text-muted-foreground">{student.id}</td>
            <td>{student.className}</td>
          </tr>)}
        </tbody>
      </table>
    </div>
  </figure>;
}

export function LiveLanding() {
  return <div className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border bg-card/65">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-4 sm:px-8">
        <BrandLink />
        <nav className="order-3 flex w-full flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground md:order-none md:w-auto" aria-label="Main navigation">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#get-started" className="hover:text-foreground">Getting started</a>
          <a href="#questions" className="hover:text-foreground">FAQ</a>
        </nav>
        <div className="flex items-center gap-2.5">
          <Link href="/sign-in" className="rounded-md px-2 py-2 text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Sign in</Link>
          <ThemeSwitch />
        </div>
      </div>
    </header>

    <main>
      <section className="border-b border-border bg-gradient-to-b from-blue-600/10 via-background to-background">
        <div className="mx-auto grid max-w-6xl min-w-0 items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16 lg:py-24">
          <div>
            <p className="mb-4 text-sm font-semibold text-blue-700 dark:text-blue-300">School Fees and Reporting Management System</p>
            <h1 className="max-w-xl text-balance text-4xl font-semibold leading-[1.07] tracking-[-0.045em] sm:text-5xl lg:text-6xl">Run your school from one workspace.</h1>
            <p className="mt-5 max-w-lg text-pretty text-base leading-7 text-muted-foreground sm:text-lg">Set up classes, keep a searchable student register and record fee payments with a receipt number.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/sign-up" className={button + " px-5 py-3"}>Create account <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link href="/sign-in" className={secondaryButton + " px-5 py-3"}>Sign in</Link>
            </div>
          </div>
          <WorkspacePreview />
        </div>
      </section>

      <section id="features" aria-labelledby="school-tools" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-12 sm:px-8 sm:py-16">
        <h2 id="school-tools" className="text-2xl font-semibold tracking-tight sm:text-3xl">Tools for everyday school work</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {features.map(({ title, description, Icon }) => <article key={title} className="rounded-xl border border-border bg-card p-5">
            <Icon aria-hidden="true" size={23} className="mb-4 text-blue-700 dark:text-blue-300" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          </article>)}
        </div>
      </section>

      <section id="get-started" aria-labelledby="start-heading" className="scroll-mt-6 border-y border-border bg-muted/25">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] md:gap-14">
          <div><h2 id="start-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">Set up your school</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Have your approved email, school name and city ready.</p>
            <Link href="/sign-up" className={button + " mt-5"}>Create account <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <ol className="grid gap-4">
            {steps.map(({ title, detail }, index) => <li key={title} className="flex gap-4 rounded-xl border border-border bg-card p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-600/10 text-sm font-semibold text-blue-700 dark:text-blue-300">{index + 1}</span>
              <div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p></div>
            </li>)}
          </ol>
        </div>
      </section>

      <section id="questions" aria-labelledby="faq-heading" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-12 sm:px-8 sm:py-16">
        <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">Common questions</h2>
        <div className="mt-5 max-w-3xl divide-y divide-border rounded-xl border border-border bg-card px-5">
          {questions.map(({ question, answer }) => <details key={question} className="py-4">
            <summary className="cursor-pointer font-medium">{question}</summary>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{answer}</p>
          </details>)}
        </div>
      </section>
    </main>

    <footer className="border-t border-border bg-card/55">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 text-sm sm:px-8">
        <BrandLink />
        <nav className="flex gap-5 text-muted-foreground" aria-label="Footer navigation">
          <Link className="hover:text-foreground hover:underline" href="/sign-in">Sign in</Link>
          <Link className="hover:text-foreground hover:underline" href="/sign-up">Create account</Link>
        </nav>
      </div>
    </footer>
  </div>;
}
