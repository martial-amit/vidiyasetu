"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Bus,
  Calendar,
  ChevronRight,
  IdCard,
  MapPin,
  Phone,
  Shield,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { NumberCounter } from "@/components/animations";
import { cn, formatINR, formatDate } from "@/lib/utils";
import {
  daysUntil,
  getBusFitness,
  type BusDTO,
  type DriverDTO,
  type RouteDTO,
  type RouteStats,
} from "@/lib/transport-store";

const TABS = [
  { id: "routes", label: "Routes", icon: MapPin },
  { id: "buses", label: "Buses", icon: Bus },
  { id: "drivers", label: "Drivers", icon: IdCard },
] as const;
type TabId = (typeof TABS)[number]["id"];

interface Props {
  routes: RouteDTO[];
  buses: BusDTO[];
  drivers: DriverDTO[];
  stats: RouteStats;
}

export function TransportClient({ routes, buses, drivers, stats }: Props) {
  const [tab, setTab] = React.useState<TabId>("routes");
  const [activeRouteId, setActiveRouteId] = React.useState<string>(routes[0]?.id ?? "");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transport"
        subtitle="Routes, buses, drivers, fitness tracking — sab ek jagah."
      />

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat icon={Users} label="Students" value={stats.totalStudents} tone="primary" />
        <Stat icon={MapPin} label="Active routes" value={stats.activeRoutes} tone="success" suffix={` of ${routes.length}`} />
        <Stat icon={Bus} label="Buses" value={stats.totalBuses} tone="violet" />
        <Stat icon={Shield} label="Expiring soon" value={stats.expiringSoon} tone="amber" />
        <Stat icon={AlertTriangle} label="Expired" value={stats.expired} tone="rose" />
      </div>

      {/* Tabs */}
      <div role="tablist" className="flex flex-wrap gap-1 border-b">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {t.label}
              {active && (
                <motion.span
                  layoutId="transport-tab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-x-1 -bottom-px h-[2px] rounded-full bg-primary"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
        >
          {tab === "routes" && (
            <RoutesTab
              routes={routes}
              activeRouteId={activeRouteId}
              onSelectRoute={setActiveRouteId}
            />
          )}
          {tab === "buses" && <BusesTab buses={buses} />}
          {tab === "drivers" && <DriversTab drivers={drivers} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ---- Routes tab -----------------------------------------------------------

function RoutesTab({
  routes,
  activeRouteId,
  onSelectRoute,
}: {
  routes: RouteDTO[];
  activeRouteId: string;
  onSelectRoute: (id: string) => void;
}) {
  const active = routes.find((r) => r.id === activeRouteId);
  return (
    <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
      <ul className="space-y-2">
        {routes.map((r) => {
          const isActive = r.id === activeRouteId;
          return (
            <li key={r.id}>
              <button
                onClick={() => onSelectRoute(r.id)}
                aria-pressed={isActive}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-all hover:-translate-y-px hover:shadow-soft-sm",
                  isActive && "border-primary/50 bg-primary/5"
                )}
              >
                <span className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-lg",
                  r.active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                )}>
                  <Bus className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{r.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {r.stops.length} stops · {formatINR(r.monthlyFeePaise / 100)}/mo
                  </div>
                </div>
                <ChevronRight className={cn("size-4 text-muted-foreground transition-transform", isActive && "translate-x-0.5 text-primary")} />
              </button>
            </li>
          );
        })}
      </ul>

      {active && <RouteDetail route={active} />}
    </div>
  );
}

function RouteDetail({ route }: { route: RouteDTO }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold">{route.name}</h3>
              <Badge variant={route.active ? "success" : "outline"} className="rounded-full">
                {route.active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {route.startPoint} → {route.endPoint} · {formatINR(route.monthlyFeePaise / 100)} / month
            </div>
          </div>
          <div className="flex flex-col gap-1 text-xs sm:items-end">
            <div className="inline-flex items-center gap-1.5">
              <Bus className="size-3" /> {route.busNumber}
            </div>
            <div className="inline-flex items-center gap-1.5">
              <Phone className="size-3" /> {route.driverName} · +91 {route.driverPhone}
            </div>
            {route.attendantName && (
              <div className="inline-flex items-center gap-1.5 text-muted-foreground">
                Attendant: {route.attendantName} · +91 {route.attendantPhone}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stop visual map */}
      <div className="rounded-2xl border bg-card p-5 shadow-soft-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Route stops</div>
            <p className="text-xs text-muted-foreground">Pickup times shown for morning trip.</p>
          </div>
          <Badge variant="soft" className="rounded-full text-[10px]">
            {route.stops.length} stops
          </Badge>
        </div>
        <RouteDiagram route={route} />
      </div>
    </div>
  );
}

function RouteDiagram({ route }: { route: RouteDTO }) {
  return (
    <ol className="relative ml-4 space-y-4 border-l-2 border-dashed border-primary/30 pl-6">
      {route.stops.map((s, i) => {
        const isLast = i === route.stops.length - 1;
        return (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="relative"
          >
            <span
              aria-hidden
              className={cn(
                "absolute -left-[33px] grid size-6 place-items-center rounded-full ring-4 ring-card",
                isLast ? "bg-emerald-500 text-white" : i === 0 ? "bg-primary text-white" : "bg-secondary text-foreground"
              )}
            >
              <MapPin className="size-3" />
            </span>
            <div className="rounded-lg border bg-background p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{s.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    Pickup {s.pickupTime} · Drop {s.dropTime}
                  </div>
                </div>
                {isLast ? (
                  <Badge variant="success" className="rounded-full text-[10px]">School</Badge>
                ) : i === 0 ? (
                  <Badge variant="default" className="rounded-full text-[10px]">Start</Badge>
                ) : null}
              </div>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

// ---- Buses tab ------------------------------------------------------------

function BusesTab({ buses }: { buses: BusDTO[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {buses.map((b) => {
        const fitness = getBusFitness(b);
        const tone = fitness === "VALID" ? "success" : fitness === "EXPIRING_SOON" ? "warning" : "destructive";
        const insuranceDays = daysUntil(b.insuranceExpiry);
        const fitnessDays = daysUntil(b.fitnessExpiry);
        const pucDays = daysUntil(b.pucExpiry);
        return (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={cn(
              "rounded-2xl border bg-card p-5 shadow-soft-sm",
              fitness === "EXPIRED" && "border-rose-300/50",
              fitness === "EXPIRING_SOON" && "border-amber-300/50"
            )}
          >
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="soft" className="rounded-md text-[10px] uppercase">
                  Bus
                </Badge>
                <div className="mt-2 font-mono text-base font-semibold tabular-nums">{b.number}</div>
              </div>
              <Badge variant={tone} className="rounded-full uppercase tracking-wider text-[10px]">
                {fitness.replace("_", " ")}
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <Meta label="Capacity" value={`${b.capacity} students`} />
              <Meta label="RC" value={b.registration} mono />
              <ExpiryMeta label="Insurance" days={insuranceDays} date={b.insuranceExpiry} />
              <ExpiryMeta label="Fitness" days={fitnessDays} date={b.fitnessExpiry} />
              <ExpiryMeta label="PUC" days={pucDays} date={b.pucExpiry} />
              <Meta label="Status" value={b.active ? "In service" : "Out of service"} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function ExpiryMeta({ label, days, date }: { label: string; days: number; date: string }) {
  const tone =
    days < 0 ? "text-rose-600" : days < 30 ? "text-rose-600" : days < 90 ? "text-amber-600" : "text-foreground/85";
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-0.5 font-medium tabular-nums", tone)}>
        {days < 0 ? `Expired ${Math.abs(days)}d ago` : `${days} days`}
      </div>
      <div className="text-[10px] text-muted-foreground tabular-nums">{formatDate(date, { short: true })}</div>
    </div>
  );
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-0.5 text-foreground/85", mono && "font-mono text-[11px]")}>{value}</div>
    </div>
  );
}

// ---- Drivers tab ----------------------------------------------------------

function DriversTab({ drivers }: { drivers: DriverDTO[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {drivers.map((d) => {
        const lic = daysUntil(d.licenseExpiry);
        return (
          <motion.div
            key={d.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl border bg-card p-5 shadow-soft-sm"
          >
            <div className="flex items-center gap-3">
              <Avatar className="size-12 border-2 border-background shadow-soft-sm">
                {d.photo && <AvatarImage src={d.photo} alt="" />}
                <AvatarFallback className="text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg,#2563EB,#1d4ed8)" }}>
                  {d.name[0]}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{d.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {d.yearsOfService}y service
                </div>
              </div>
              {d.active ? (
                <Badge variant="success" className="rounded-full text-[10px]">Active</Badge>
              ) : (
                <Badge variant="outline" className="rounded-full text-[10px]">Off-duty</Badge>
              )}
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center gap-2 rounded-md bg-secondary/40 px-2.5 py-1.5">
                <Phone className="size-3 text-muted-foreground" />
                <span className="font-mono tabular-nums">+91 {d.phone}</span>
              </div>
              <div className="flex items-center gap-2 rounded-md bg-secondary/40 px-2.5 py-1.5">
                <IdCard className="size-3 text-muted-foreground" />
                <span className="font-mono tabular-nums text-[11px]">{d.licenseNo}</span>
              </div>
              <div className={cn(
                "flex items-center gap-2 rounded-md px-2.5 py-1.5",
                lic < 60 ? "bg-amber-500/10 text-amber-700" : "bg-emerald-500/10 text-emerald-700"
              )}>
                <Calendar className="size-3" />
                {lic < 0
                  ? `License expired ${Math.abs(lic)}d ago`
                  : lic < 60
                  ? `License expires in ${lic}d`
                  : `License valid for ${lic}d`}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ---- Bits -----------------------------------------------------------------

function Stat({
  icon: Icon,
  label,
  value,
  tone,
  suffix,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone: "primary" | "success" | "violet" | "amber" | "rose";
  suffix?: string;
}) {
  const t = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600",
    violet: "bg-violet-500/10 text-violet-600",
    amber: "bg-amber-500/10 text-amber-600",
    rose: "bg-rose-500/10 text-rose-600",
  }[tone];
  return (
    <div className="rounded-xl border bg-card p-4 shadow-soft-sm">
      <span className={cn("grid size-9 place-items-center rounded-lg", t)}>
        <Icon className="size-4" />
      </span>
      <div className="mt-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">
        <NumberCounter to={value} duration={1.4} />
        {suffix && <span className="ml-1 text-xs text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}

