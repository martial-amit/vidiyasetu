"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Bus,
  Clock,
  IdCard,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Shield,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import type { RouteDTO, RouteStopDTO, StudentRouteMappingDTO } from "@/lib/transport-store";
import { cn, formatINR } from "@/lib/utils";

interface Props {
  child: { id: string; name: string; avatarUrl: string | null; className: string | null };
  mapping: StudentRouteMappingDTO | null;
  route: RouteDTO | null;
  stop: RouteStopDTO | null;
}

export function ParentTransportClient({ child, mapping, route, stop }: Props) {
  if (!mapping || !route || !stop) {
    return (
      <div className="space-y-5">
        <PageHeader title="Transport" subtitle={`${child.name} ka school transport`} />
        <div className="rounded-2xl border bg-card p-12 text-center shadow-soft-sm">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Bus className="size-5" />
          </div>
          <div className="mt-4 text-base font-semibold">No bus assigned</div>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            {child.name} school bus pe nahi aate. School office se contact karke route map kar sakte hain.
          </p>
          <Button asChild className="mt-5" variant="outline">
            <a href="https://wa.me/911234567890">
              <MessageCircle className="size-3.5" /> Talk to admin
            </a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Transport" subtitle={`${child.name} · ${child.className}`} />

      {/* Hero card with bus + driver */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/[0.06] via-card to-card p-6 shadow-soft-sm"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-white shadow-glow">
            <Bus className="size-6" />
          </span>
          <div className="flex-1">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {route.name}
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight">
                {route.busNumber}
              </span>
              <Badge variant="success" className="rounded-full">
                {route.active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="mt-1 text-sm text-muted-foreground">
              {route.startPoint} → {route.endPoint} · {formatINR(route.monthlyFeePaise / 100)}/mo
            </div>
          </div>
          <Button asChild variant="outline" className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/5">
            <a href={`https://wa.me/91${route.driverPhone}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" /> WhatsApp driver
            </a>
          </Button>
        </div>
      </motion.div>

      {/* Pickup point */}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {child.name.split(" ")[0]}&apos;s pickup point
          </div>
          <div className="mt-3 flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <MapPin className="size-4" />
            </span>
            <div>
              <div className="text-base font-semibold">{stop.name}</div>
              <div className="mt-1 text-sm text-muted-foreground">
                <Clock className="-mt-0.5 mr-1 inline size-3" />
                Pickup at <span className="font-mono font-semibold tabular-nums text-foreground">{stop.pickupTime}</span>
                {!mapping.pickupOnly && (
                  <> · Drop at <span className="font-mono font-semibold tabular-nums text-foreground">{stop.dropTime}</span></>
                )}
              </div>
            </div>
          </div>

          {/* Daily timeline */}
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <TimelineCard tone="primary" icon={Clock} label="Pickup" time={stop.pickupTime} caption="Morning at stop" />
            <TimelineCard tone="amber" icon={Bus} label="In bus" time={`~${arriveDelta(stop.pickupTime)}min`} caption="Travel to school" />
            {!mapping.pickupOnly && (
              <TimelineCard tone="success" icon={Clock} label="Drop" time={stop.dropTime} caption="Evening" />
            )}
          </div>
        </div>

        {/* Driver / contact card */}
        <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Driver
          </div>
          <div className="mt-3 flex items-center gap-3">
            <Avatar className="size-12 border">
              <AvatarFallback className="bg-secondary">{route.driverName[0]}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold">{route.driverName}</div>
              <div className="text-xs text-muted-foreground">Bus driver</div>
            </div>
          </div>
          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex items-center gap-2 rounded-md bg-secondary/40 px-2.5 py-1.5">
              <Phone className="size-3 text-muted-foreground" />
              <a href={`tel:+91${route.driverPhone}`} className="font-mono tabular-nums hover:text-primary">
                +91 {route.driverPhone}
              </a>
            </div>
            {route.attendantName && (
              <div className="flex items-center gap-2 rounded-md bg-secondary/40 px-2.5 py-1.5">
                <IdCard className="size-3 text-muted-foreground" />
                <span className="text-xs">
                  Attendant: <strong>{route.attendantName}</strong> · +91 {route.attendantPhone}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live tracking placeholder */}
      <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.05] to-card p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-600">
            <Navigation className="size-4" />
          </span>
          <div className="flex-1">
            <div className="text-sm font-semibold inline-flex items-center gap-2">
              Live bus tracking
              <Badge variant="soft" className="rounded-full text-[10px] uppercase">
                Coming soon
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              GPS device install ho raha hai routes pe. Once live: real-time location dikha denge,
              auto-WhatsApp jab bachhe board / disembark karen, aur late-arrival alerts.
            </p>
          </div>
        </div>
      </div>

      {/* Full route map (visual diagram, not GPS) */}
      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">Full route</h2>
          <span className="text-xs text-muted-foreground tabular-nums">{route.stops.length} stops</span>
        </div>
        <ol className="relative ml-4 space-y-3 border-l-2 border-dashed border-primary/30 pl-6">
          {route.stops.map((s, i) => {
            const isLast = i === route.stops.length - 1;
            const isMine = s.id === mapping.stopId;
            return (
              <motion.li
                key={s.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="relative"
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute -left-[33px] grid size-6 place-items-center rounded-full ring-4 ring-card",
                    isMine ? "bg-primary text-white shadow-glow" : isLast ? "bg-emerald-500 text-white" : "bg-secondary text-foreground"
                  )}
                >
                  <MapPin className="size-3" />
                </span>
                <div
                  className={cn(
                    "rounded-lg border bg-background p-3",
                    isMine && "border-primary/40 bg-primary/5"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">
                        {s.name}
                        {isMine && (
                          <Badge variant="default" className="ml-2 rounded-full text-[10px]">
                            Your stop
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground tabular-nums">
                        Pickup {s.pickupTime} · Drop {s.dropTime}
                      </div>
                    </div>
                    {isLast && <Badge variant="success" className="rounded-full text-[10px]">School</Badge>}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* Safety & emergency note */}
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] p-4 text-sm">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 size-4 shrink-0 text-rose-600" />
          <div>
            <div className="font-semibold text-rose-900 dark:text-rose-200">Emergency</div>
            <p className="text-xs text-rose-900/85 dark:text-rose-200/80">
              Bus break-down ya delay ho? Driver ko direct call karein. Saarthi ki support team bhi WhatsApp pe available hai{" "}
              <a className="underline" href="https://wa.me/911234567890">+91 12345 67890</a>.
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-rose-900/70 dark:text-rose-200/70">
              <AlertCircle className="size-3" />
              Driver app pe ek emergency button hai jo school + parents ko alert karta hai instantly.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineCard({
  tone,
  icon: Icon,
  label,
  time,
  caption,
}: {
  tone: "primary" | "amber" | "success";
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  time: string;
  caption: string;
}) {
  const t = {
    primary: "from-primary/15 to-primary/0 text-primary",
    amber: "from-amber-500/15 to-amber-500/0 text-amber-600",
    success: "from-emerald-500/15 to-emerald-500/0 text-emerald-600",
  }[tone];
  return (
    <div className={cn("rounded-xl border bg-gradient-to-br p-3", t)}>
      <Icon className="size-4" />
      <div className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-foreground">{time}</div>
      <div className="text-[11px] text-muted-foreground">{caption}</div>
    </div>
  );
}

function arriveDelta(pickupTime: string): number {
  // crude delta from pickup → 07:55 (school)
  const [h, m] = pickupTime.split(":").map(Number);
  const start = (h ?? 7) * 60 + (m ?? 0);
  const arrive = 7 * 60 + 55;
  return Math.max(15, arrive - start);
}
