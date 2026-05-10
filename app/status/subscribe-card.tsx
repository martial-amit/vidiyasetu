"use client";

import * as React from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Status-page email subscribe widget. The endpoint at /api/status/subscribe
 * receives the email; in demo mode it's a no-op + console log. Real impl
 * pushes to a transactional email list and confirms via double opt-in.
 */
export function SubscribeCard() {
  const [email, setEmail] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return;
    setBusy(true);
    try {
      await fetch("/api/status/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setDone(true);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <section className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 p-5 text-center">
        <CheckCircle2 className="mx-auto size-7 text-emerald-700" />
        <p className="mt-2 text-sm font-semibold">Confirmation sent</p>
        <p className="mt-0.5 text-xs text-emerald-700/80">Check your inbox to confirm — we&apos;ll only email you about incidents that affect Vidiya Setu.</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <Bell className="size-4 text-amber-500" /> Get notified about incidents
        </h2>
        <span className="text-[11px] text-muted-foreground">No marketing — incidents only.</span>
      </div>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@school.example.in"
          className="flex-1"
        />
        <Button type="submit" size="sm" disabled={busy}>
          {busy ? "Subscribing…" : "Subscribe"}
        </Button>
      </form>
    </section>
  );
}
