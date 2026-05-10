"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  CalendarCheck,
  ChevronDown,
  CreditCard,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  Megaphone,
  MessageCircle,
  Play,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const QUICKLINKS = [
  { href: "/dashboard/admin/students", label: "Students", icon: Users },
  { href: "/dashboard/admin/fees", label: "Fees", icon: IndianRupee },
  { href: "/dashboard/teacher/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/dashboard/teacher/homework", label: "Homework", icon: BookOpen },
  { href: "/dashboard/admin/exams", label: "Exams", icon: GraduationCap },
  { href: "/dashboard/admin/notices", label: "Notices", icon: Megaphone },
  { href: "/dashboard/admin/communications", label: "WhatsApp", icon: MessageCircle },
  { href: "/dashboard/admin/fees", label: "Razorpay", icon: CreditCard },
];

const TUTORIALS = [
  { title: "Setup your school in 5 minutes", duration: "4:42", thumb: "🏫" },
  { title: "Mark attendance for 60 students in 30 sec", duration: "2:18", thumb: "✅" },
  { title: "Collect fees · cash, UPI, Razorpay", duration: "3:55", thumb: "💸" },
  { title: "Generate report cards", duration: "2:10", thumb: "📄" },
  { title: "Bulk import students from Excel", duration: "3:20", thumb: "📊" },
  { title: "Send WhatsApp broadcasts", duration: "2:48", thumb: "📨" },
];

const FAQS = [
  {
    q: "Can parents pay fees without installing the app?",
    a: "Haan! Hum WhatsApp pe direct Razorpay payment link bhejte hain. Parents ko sirf link pe click karna hai, UPI/card/netbanking se pay karna hai — automatically receipt generate ho jata hai aur WhatsApp pe wapas aa jata hai.",
  },
  {
    q: "Yeh kaunsi languages me hai?",
    a: "Currently Hinglish (default), Hindi, aur English. Aane wale months me Punjabi, Marathi, Tamil, Telugu, aur Bengali bhi add ho rahi hai. Templates aap khud bhi customize kar sakte hain.",
  },
  {
    q: "Internet nahi hai to attendance kaise mark karein?",
    a: "Vidiya Setu offline-first hai. Internet na ho to bhi attendance mark karein — local me save ho jata hai. Net wapas aate hi automatically sync ho jata hai.",
  },
  {
    q: "Data ka backup kaise milega?",
    a: "Settings → Data export se Excel, CSV, ya full ZIP backup download kar sakte hain. Hum bhi rolling 30-day backups apne servers pe rakhte hain (Pro plan me).",
  },
  {
    q: "Kitne students tak free hai?",
    a: "First 3 months bilkul free for unlimited students. Uske baad ₹25/student/month (Pro). 50+ students walo ke liye custom Enterprise pricing.",
  },
  {
    q: "Razorpay aur AiSensy integrations kaise enable karein?",
    a: "Settings → Integrations me API keys daalein. Demo mode me sab kuch simulated chalta hai — production keys configure karte hi switch ho jata hai.",
  },
];

export function HelpClient() {
  const [open, setOpen] = React.useState<number | null>(0);
  const [query, setQuery] = React.useState("");
  const filtered = FAQS.filter(
    (f) =>
      !query.trim() ||
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="relative min-h-dvh bg-background">
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-40" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-fade-y opacity-30" />

      <header className="container px-4 pb-8 pt-12 sm:pt-16">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          Vidiya Setu
        </Link>
        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          Help & support
        </h1>
        <p className="mt-3 max-w-xl text-balance text-base text-muted-foreground">
          Documentation, video tutorials, FAQs — aur seedha WhatsApp pe help, bina kisi ticket queue ke.
        </p>

        <div className="relative mt-6 max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type karke FAQ search karein..."
            className="h-11 pl-10"
          />
        </div>
      </header>

      <section className="container space-y-12 pb-20">
        {/* Quick links */}
        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Quick links</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {QUICKLINKS.map((q) => {
              const Icon = q.icon;
              return (
                <li key={q.href}>
                  <Link
                    href={q.href}
                    className="group flex h-full flex-col items-center gap-2 rounded-xl border bg-card p-4 text-center transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft-sm"
                  >
                    <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-xs font-medium">{q.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Tutorials */}
        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Video tutorials</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Coming soon — recordings WhatsApp + YouTube channel pe publish honge.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TUTORIALS.map((t, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                className="group cursor-pointer overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-soft-sm"
              >
                <div className="relative grid aspect-video place-items-center bg-gradient-to-br from-primary/10 via-secondary/30 to-violet-500/10 text-5xl">
                  {t.thumb}
                  <span className="absolute right-2 top-2 rounded bg-foreground/80 px-1.5 py-0.5 text-[10px] font-medium text-background tabular-nums">
                    {t.duration}
                  </span>
                  <span className="absolute inset-0 grid place-items-center bg-foreground/0 transition-colors group-hover:bg-foreground/30">
                    <span className="grid size-12 place-items-center rounded-full bg-background/90 text-primary opacity-0 shadow-soft transition-opacity group-hover:opacity-100">
                      <Play className="size-5 fill-current" />
                    </span>
                  </span>
                </div>
                <div className="p-3">
                  <div className="text-sm font-medium leading-tight">{t.title}</div>
                  <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">Tutorial</div>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* FAQs */}
        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Frequently asked</h2>
          <ul className="mt-3 divide-y rounded-2xl border bg-card shadow-soft-sm">
            {filtered.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q}>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left"
                  >
                    <HelpCircle className={cn("size-4", isOpen ? "text-primary" : "text-muted-foreground")} />
                    <span className="flex-1 text-sm font-medium">{f.q}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-muted-foreground"
                    >
                      <ChevronDown className="size-4" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-muted-foreground">
                Kuch nahi mila &quot;{query}&quot; ke liye. WhatsApp pe poochiye 👇
              </li>
            )}
          </ul>
        </div>

        {/* Contact */}
        <div className="rounded-3xl border bg-gradient-to-br from-emerald-500/[0.06] via-card to-card p-6 sm:p-10">
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500" /> Live · usually replies under 30 min
              </div>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                WhatsApp se seedha humse baat karein
              </h3>
              <p className="mt-2 max-w-md text-balance text-sm text-muted-foreground">
                No tickets, no email queue. Vidiya Setu team WhatsApp pe respond karti hai — Hindi ya English me, jo aapko comfortable lage.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="lg" className="bg-emerald-500 text-white hover:bg-emerald-600">
                  <a href="https://wa.me/911234567890" target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4" /> Chat on WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="mailto:hello@vidiyasetu.school">Email support</a>
                </Button>
              </div>
            </div>
            <div className="rounded-2xl border bg-emerald-50 p-4 dark:bg-emerald-950/20">
              <div className="text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Vidiya Setu · WhatsApp
              </div>
              <div className="mt-1 text-sm font-mono tabular-nums">+91 12345 67890</div>
              <div className="mt-3 space-y-1.5">
                <div className="rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[12px] leading-snug shadow-soft-sm">
                  Namaste! Vidiya Setu team se baat karne ke liye yahin reply karein 🙏
                </div>
                <div className="ml-auto w-fit rounded-2xl rounded-br-sm bg-emerald-500 px-3 py-2 text-[12px] leading-snug text-white">
                  Hi, fees module me ek doubt hai...
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
