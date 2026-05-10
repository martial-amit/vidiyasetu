"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Building2, GraduationCap, Loader2, PlayCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { OnboardingFlow } from "./onboarding-flow";
import { BrandMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

type Mode = "choose" | "wizard" | "demo";

export function OnboardingEntry() {
  const [mode, setMode] = React.useState<Mode>("choose");

  if (mode === "wizard") return <OnboardingFlow />;
  if (mode === "demo") return <DemoCreator onCancel={() => setMode("choose")} />;

  return (
    <div className="relative min-h-dvh">
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-60" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-fade-y opacity-40" />

      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 pt-6 sm:px-8">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-primary to-blue-700 text-white shadow-glow">
            <BrandMark />
          </span>
          <span className="text-base font-semibold tracking-tight">Vidiya Setu · Setup</span>
        </div>
      </header>

      <main className="relative mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-3"
        >
          <Badge variant="soft" className="rounded-full">Get started</Badge>
          <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Create your organisation
          </h1>
          <p className="max-w-xl text-balance text-base text-muted-foreground">
            Vidiya Setu works for both schools and colleges — tell us what you&apos;re onboarding.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Card
            badge="Recommended"
            badgeTone="primary"
            icon={<Sparkles className="size-5" />}
            title="Full setup"
            caption="5-step wizard · type, campuses, branding, features"
            cta={
              <Button size="lg" variant="glow" className="w-full" onClick={() => setMode("wizard")}>
                Start setup <ArrowRight className="size-4" />
              </Button>
            }
            bullets={[
              "Choose School or College",
              "Add one or more campuses",
              "Pick only the features you need",
            ]}
          />
          <Card
            badge="Sales / demo mode"
            badgeTone="violet"
            icon={<PlayCircle className="size-5" />}
            title="Quick demo organisation"
            caption="Pre-filled with sample data — for live demos and onboarding meetings"
            cta={
              <Button size="lg" variant="outline" className="w-full" onClick={() => setMode("demo")}>
                Create demo org <ArrowRight className="size-4" />
              </Button>
            }
            bullets={[
              "Ready in 5 seconds",
              "All Pro features pre-enabled",
              "Marked DEMO — never billed",
            ]}
          />
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Already onboarded?{" "}
          <a href="/dashboard" className="font-medium text-primary hover:underline">
            Go to dashboard
          </a>
        </p>
      </main>
    </div>
  );
}

function Card({
  badge,
  badgeTone,
  icon,
  title,
  caption,
  bullets,
  cta,
}: {
  badge: string;
  badgeTone: "primary" | "violet";
  icon: React.ReactNode;
  title: string;
  caption: string;
  bullets: string[];
  cta: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="flex flex-col rounded-2xl border bg-card p-5 shadow-soft-sm transition-shadow hover:shadow-soft"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "grid size-10 place-items-center rounded-xl",
            badgeTone === "primary" ? "bg-primary/10 text-primary" : "bg-violet-500/15 text-violet-600 dark:text-violet-300"
          )}
        >
          {icon}
        </span>
        <Badge
          variant={badgeTone === "primary" ? "default" : "soft"}
          className={cn("rounded-full text-[10px]", badgeTone === "violet" && "bg-violet-500/15 text-violet-700 dark:text-violet-300")}
        >
          {badge}
        </Badge>
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{caption}</p>
      <ul className="mt-4 space-y-1.5 text-xs">
        {bullets.map((b) => (
          <li key={b} className="flex items-start gap-2 text-foreground/80">
            <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary/70" />
            <span>{b}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5">{cta}</div>
    </motion.div>
  );
}

// ----- Quick demo creator -----------------------------------------------

function DemoCreator({ onCancel }: { onCancel: () => void }) {
  const router = useRouter();
  const [type, setType] = React.useState<"SCHOOL" | "COLLEGE">("SCHOOL");
  const [name, setName] = React.useState("");
  const [city, setCity] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  async function create() {
    if (!name.trim()) {
      toast.error("Please enter a name for the demo organisation");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/onboarding/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), type, city: city.trim() || undefined }),
      });
      if (!res.ok) throw new Error("Failed");
      const { id } = await res.json();
      toast.success("Demo org created!", { description: `Switched to ${name}.` });
      // Brief pause so the toast registers, then navigate.
      setTimeout(() => router.push("/dashboard?demo=" + id), 400);
    } catch {
      toast.error("Couldn't create demo — try again.");
      setCreating(false);
    }
  }

  return (
    <div className="relative min-h-dvh">
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-60" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid mask-fade-y opacity-40" />

      <main className="relative mx-auto max-w-xl px-4 py-16 sm:px-8">
        <Badge variant="soft" className="rounded-full">Demo mode</Badge>
        <h1 className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          Create demo organisation
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We&apos;ll create a pre-filled org with sample data — ideal when you&apos;re showing a school/college a live demo.
        </p>

        <div className="mt-8 space-y-5 rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["SCHOOL", "COLLEGE"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setType(v)}
                  aria-pressed={type === v}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                    type === v ? "border-primary/50 bg-primary/5 text-foreground" : "border-border hover:border-foreground/20"
                  )}
                >
                  {v === "COLLEGE" ? <GraduationCap className="size-4" /> : <Building2 className="size-4" />}
                  {v === "COLLEGE" ? "College" : "School"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Organisation name
            </label>
            <Input
              className="mt-1.5"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={type === "COLLEGE" ? "Vidya Institute (Demo)" : "Sunrise Public School (Demo)"}
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
              City <span className="text-muted-foreground/60">(optional)</span>
            </label>
            <Input
              className="mt-1.5"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Mumbai, Pune, Delhi…"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <Button variant="ghost" onClick={onCancel} disabled={creating}>
              ← Back
            </Button>
            <Button variant="glow" onClick={create} disabled={creating || !name.trim()}>
              <AnimatePresence mode="wait" initial={false}>
                {creating ? (
                  <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" /> Creating…
                  </motion.span>
                ) : (
                  <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2">
                    <Sparkles className="size-4" /> Create demo
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
