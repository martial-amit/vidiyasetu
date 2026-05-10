import Link from "next/link";
import { ArrowLeft, ChevronRight, FileText, RefreshCcw, Shield, ShieldCheck, ScrollText, Activity } from "lucide-react";

const NAV = [
  { href: "/terms", label: "Terms of service", icon: ScrollText },
  { href: "/privacy", label: "Privacy policy", icon: Shield },
  { href: "/refund", label: "Refund policy", icon: RefreshCcw },
  { href: "/security", label: "Security", icon: ShieldCheck },
  { href: "/sla", label: "SLA · uptime", icon: Activity },
];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-dvh bg-background">
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-30" />

      <header className="container px-4 pb-6 pt-10 sm:pt-14">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Back to Vidiya Setu
        </Link>
      </header>

      <div className="container grid gap-8 px-4 pb-20 lg:grid-cols-[220px_1fr]">
        {/* Sidebar nav */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Legal & policies
          </div>
          <nav className="mt-3 grid gap-0.5">
            {NAV.map((n) => {
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className="group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                >
                  <Icon className="size-4" />
                  <span className="flex-1">{n.label}</span>
                  <ChevronRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 rounded-xl border bg-card p-4 text-xs">
            <FileText className="mb-2 size-4 text-primary" />
            <div className="font-medium">Need a custom DPA / MSA?</div>
            <p className="mt-1 text-muted-foreground">
              Email <a className="text-primary underline-offset-2 hover:underline" href="mailto:legal@vidiyasetu.school">legal@vidiyasetu.school</a>
              {" "}— we sign with most schools that ask.
            </p>
          </div>
        </aside>

        <article className="prose prose-slate max-w-2xl dark:prose-invert">
          {children}
        </article>
      </div>
    </main>
  );
}
