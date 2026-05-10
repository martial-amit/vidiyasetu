"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Cake, Heart, MessageCircle, PartyPopper, Save, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/dashboard/page-header";
import { toast } from "@/components/ui/toast";
import type { UpcomingWish, WishesSettings } from "@/lib/wishes-store";
import { saveWishesSettings } from "@/app/actions/wishes";
import { cn } from "@/lib/utils";

interface Props {
  initialSettings: WishesSettings;
  upcomingWishes: UpcomingWish[];
}

function dayLabel(iso: string): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  const days = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return `In ${days} days`;
  return target.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function WishesClient({ initialSettings, upcomingWishes }: Props) {
  const [settings, setSettings] = React.useState(initialSettings);
  const [saving, setSaving] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);

  function update<K extends keyof WishesSettings>(key: K, value: WishesSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    try {
      await saveWishesSettings(settings);
      toast.success("Wish settings saved");
      setDirty(false);
    } catch {
      toast.error("Couldn't save");
    } finally {
      setSaving(false);
    }
  }

  const grouped = {
    today: upcomingWishes.filter((w) => w.daysUntil === 0),
    week: upcomingWishes.filter((w) => w.daysUntil > 0 && w.daysUntil <= 7),
    later: upcomingWishes.filter((w) => w.daysUntil > 7),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Auto-wishes"
        subtitle="Birthdays, work anniversaries, and festivals — automatically wished on WhatsApp."
        right={
          <Button size="sm" onClick={save} disabled={!dirty || saving} className="gap-1.5">
            <Save className="size-3.5" />
            {saving ? "Saving..." : "Save changes"}
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        {/* Settings */}
        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-tight">Master switch</h2>
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => update("enabled", e.target.checked)}
                className="size-5 cursor-pointer rounded"
              />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Turn off to pause all auto-wishes. You can still send manually from the Communications page.
            </p>
          </div>

          <div className={cn("space-y-4 transition-opacity", !settings.enabled && "pointer-events-none opacity-50")}>
            <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
              <h2 className="text-sm font-semibold tracking-tight">Send time</h2>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Wishes are queued and sent at this hour every day (IST).
              </p>
              <Input
                type="time"
                className="mt-2"
                value={settings.sendTimeIST}
                onChange={(e) => update("sendTimeIST", e.target.value)}
              />
            </div>

            <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
              <h2 className="text-sm font-semibold tracking-tight">What to send</h2>
              <ul className="mt-3 space-y-2.5">
                <ToggleRow
                  emoji="🎂"
                  label="Birthday wishes to parents"
                  description="Personal WhatsApp message to the student's parent"
                  checked={settings.birthdaysToParents}
                  onChange={(v) => update("birthdaysToParents", v)}
                />
                <ToggleRow
                  emoji="🎉"
                  label="Birthday shout-out to school"
                  description="Posts the student's name in the daily morning notice"
                  checked={settings.birthdaysToWholeSchool}
                  onChange={(v) => update("birthdaysToWholeSchool", v)}
                />
                <ToggleRow
                  emoji="✨"
                  label="Work anniversaries to staff"
                  description="WhatsApp to the staff member with years served"
                  checked={settings.anniversariesToStaff}
                  onChange={(v) => update("anniversariesToStaff", v)}
                />
                <ToggleRow
                  emoji="🪔"
                  label="Festival greetings to all parents"
                  description="Diwali, Holi, Eid, Christmas etc. — broadcast wish"
                  checked={settings.festivalsToParents}
                  onChange={(v) => update("festivalsToParents", v)}
                />
              </ul>
            </div>

            <div className="rounded-2xl border-2 border-dashed border-violet-500/30 bg-violet-500/5 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-700">
                <Sparkles className="size-4" />
                Coming soon
              </div>
              <p className="mt-1 text-xs text-violet-700/80">
                Custom message templates and AI-personalised wishes.
              </p>
            </div>
          </div>
        </aside>

        {/* Upcoming */}
        <div className="space-y-5">
          <UpcomingSection title="Today" emoji="🎉" wishes={grouped.today} hot />
          <UpcomingSection title="This week" emoji="📅" wishes={grouped.week} />
          <UpcomingSection title="Later this fortnight" emoji="🗓" wishes={grouped.later} />
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  emoji,
  label,
  description,
  checked,
  onChange,
}: {
  emoji: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <li className="flex items-start gap-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-lg">
        {emoji}
      </div>
      <div className="min-w-0 flex-1">
        <Label className="text-xs font-semibold">{label}</Label>
        <p className="text-[11px] text-muted-foreground">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-4 cursor-pointer rounded"
      />
    </li>
  );
}

function UpcomingSection({
  title,
  emoji,
  wishes,
  hot,
}: {
  title: string;
  emoji: string;
  wishes: UpcomingWish[];
  hot?: boolean;
}) {
  if (wishes.length === 0) {
    return (
      <section
        className={cn(
          "rounded-2xl border bg-card p-5 shadow-soft-sm",
          hot && "border-rose-500/30 bg-rose-500/[0.03]"
        )}
      >
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <span>{emoji}</span>
          {title}
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">No celebrations.</p>
      </section>
    );
  }

  return (
    <section
      className={cn(
        "rounded-2xl border bg-card p-5 shadow-soft-sm",
        hot && "border-rose-500/30 bg-gradient-to-br from-rose-500/[0.04] to-amber-500/[0.04]"
      )}
    >
      <div className="flex items-baseline justify-between">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          <span>{emoji}</span>
          {title}
        </h2>
        <Badge variant="soft" className="rounded-full text-[10px] tabular-nums">
          {wishes.length}
        </Badge>
      </div>
      <ul className="mt-3 space-y-2">
        {wishes.map((w, i) => (
          <WishRow key={`${w.kind}-${w.name}-${i}`} wish={w} delay={i * 0.04} />
        ))}
      </ul>
    </section>
  );
}

function WishRow({ wish, delay }: { wish: UpcomingWish; delay: number }) {
  const kindIcon =
    wish.kind === "BIRTHDAY" ? <Cake className="size-3" /> : wish.kind === "ANNIVERSARY" ? <PartyPopper className="size-3" /> : <Heart className="size-3" />;
  const kindLabel =
    wish.kind === "BIRTHDAY" ? "Birthday" : wish.kind === "ANNIVERSARY" ? "Anniversary" : "Festival";
  return (
    <motion.li
      initial={{ opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="flex items-center gap-3 rounded-xl border bg-secondary/20 p-3"
    >
      {wish.role === "all" ? (
        <div className="grid size-10 shrink-0 place-items-center rounded-full bg-orange-500/20 text-2xl">
          🪔
        </div>
      ) : (
        <Avatar className="size-10 border">
          {wish.avatarUrl && <AvatarImage src={wish.avatarUrl} alt="" />}
          <AvatarFallback className="text-xs">{wish.name[0]}</AvatarFallback>
        </Avatar>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="truncate text-sm font-semibold">{wish.name}</span>
          <Badge variant="outline" className="rounded-full text-[9px]">
            {kindIcon} {kindLabel}
          </Badge>
        </div>
        <p className="line-clamp-1 text-[11px] text-muted-foreground">{wish.message}</p>
      </div>
      <div className="text-right text-[10px]">
        <div
          className={cn(
            "rounded-full border px-2 py-0.5 font-bold",
            wish.daysUntil === 0
              ? "border-rose-500/40 bg-rose-500/10 text-rose-700"
              : wish.daysUntil <= 3
              ? "border-amber-500/40 bg-amber-500/10 text-amber-700"
              : "border-border text-muted-foreground"
          )}
        >
          {dayLabel(wish.date)}
        </div>
        <div className="mt-1 text-muted-foreground">
          <MessageCircle className="mr-0.5 inline size-2.5" />
          Queued
        </div>
      </div>
    </motion.li>
  );
}
