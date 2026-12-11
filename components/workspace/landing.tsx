import Link from "next/link";
import { ArrowRight, Building2, GraduationCap, ReceiptIndianRupee } from "lucide-react";
import { BrandLink, button } from "./ui";

const work = [
  { title: "Set up your school", description: "Create a school workspace and organise classes by grade and section.", Icon: Building2 },
  { title: "Manage student records", description: "Add admissions, assign classes and find a student by name or admission number.", Icon: GraduationCap },
  { title: "Keep a fee ledger", description: "Record fees already received and find the corresponding receipt number.", Icon: ReceiptIndianRupee },
];

function StudentListPreview() {
  return <figure className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_48px_rgba(15,23,42,0.07)] sm:p-6">
    <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
      <p className="text-sm font-semibold">Student list</p>
      <span className="text-xs text-slate-500">Example records</span>
    </figcaption>
    <table className="mt-3 w-full text-left text-sm">
      <thead className="text-xs text-slate-500"><tr>
        <th scope="col" className="py-2.5 pr-2 font-medium">Student</th>
        <th scope="col" className="py-2.5 pr-2 font-medium">Admission no.</th>
        <th scope="col" className="py-2.5 font-medium">Class</th>
      </tr></thead>
      <tbody className="divide-y divide-slate-100">
        <tr><td className="py-3.5 pr-2 font-medium">Aanya S.</td><td className="pr-2 text-slate-600">ADM-104</td><td>6-A</td></tr>
        <tr><td className="py-3.5 pr-2 font-medium">Kabir R.</td><td className="pr-2 text-slate-600">ADM-105</td><td>6-A</td></tr>
        <tr><td className="py-3.5 pr-2 font-medium">Meera K.</td><td className="pr-2 text-slate-600">ADM-106</td><td>7-B</td></tr>
      </tbody>
    </table>
  </figure>;
}

export function LiveLanding() {
  return <div className="min-h-screen bg-white text-slate-950">
    <header className="border-b border-slate-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <BrandLink />
        <Link href="/sign-in" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">Sign in</Link>
      </div>
    </header>
    <main>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto grid max-w-6xl items-center gap-9 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.06fr_1fr] lg:gap-16 lg:py-24">
          <div>
            <h1 className="max-w-2xl text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-6xl">Students, classes and fees in one place.</h1>
            <p className="mt-5 max-w-lg text-pretty text-base leading-7 text-slate-600 sm:text-lg">Vidiya Setu gives school administrators one place to organise classes, find student records and keep track of fee payments.</p>
            <Link href="/sign-in" className={button + " mt-7 gap-2 px-5 py-3"}>Open school workspace <ArrowRight aria-hidden="true" size={17} /></Link>
          </div>
          <StudentListPreview />
        </div>
      </section>
      <section aria-labelledby="school-tools" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <h2 id="school-tools" className="text-2xl font-semibold tracking-tight sm:text-3xl">What you can do</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {work.map(({ title, description, Icon }) => <article key={title} className="rounded-xl border border-slate-200 p-5">
            <Icon aria-hidden="true" size={22} className="mb-4 text-blue-700" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">{description}</p>
          </article>)}
        </div>
      </section>
    </main>
    <footer className="border-t border-slate-200">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 text-sm sm:px-8">
        <span className="font-medium">Vidiya Setu</span><Link className="text-slate-600 underline-offset-4 hover:underline" href="/sign-in">School sign in</Link>
      </div>
    </footer>
  </div>;
}
