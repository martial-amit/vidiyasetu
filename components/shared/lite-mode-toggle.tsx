"use client";

import { motion } from "framer-motion";
import { Battery, BatteryCharging, BatteryLow } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLiteMode } from "@/lib/use-lite-mode";

/**
 * Lite-mode toggle for the topbar / settings. Three states:
 *   auto  — rely on prefers-reduced-motion + slow connection + low memory
 *   on    — force lite (heavy users on shared phones may want this)
 *   off   — full experience always
 *
 * The active mode is reflected in the icon: charging-bolt = full,
 * dim battery = lite, plain battery = auto. Caption underneath shows
 * the reason ("OS prefers reduced motion", "Slow 3G", etc.).
 */
export function LiteModeToggle() {
  const { active, preference, reason, setPreference } = useLiteMode();

  const reasonLabel: Record<typeof reason, string> = {
    user: "You chose this",
    "reduced-motion": "OS asked for less motion",
    "slow-connection": "Slow connection",
    "low-memory": "Low device memory",
    default: "Full experience available",
  };

  const Icon = active ? BatteryLow : preference === "auto" ? Battery : BatteryCharging;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn("gap-1.5", active && "text-amber-600")}
          aria-label={`Lite mode: ${active ? "on" : "off"}`}
          title={`Lite mode: ${active ? "on" : "off"} (${reasonLabel[reason]})`}
        >
          <motion.span
            key={active ? "on" : "off"}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="grid place-items-center"
          >
            <Icon className="size-4" />
          </motion.span>
          <span className="hidden sm:inline">{active ? "Lite" : "Full"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60">
        <DropdownMenuLabel className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Performance mode
        </DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setPreference("auto")} className="flex items-center gap-2">
          <Battery className="size-4" />
          <span className="flex-1">
            <span className="block text-sm font-medium">Automatic</span>
            <span className="block text-[11px] text-muted-foreground">
              Lite kicks in on slow networks or low-end devices.
            </span>
          </span>
          {preference === "auto" && <span className="text-[9px] uppercase tracking-wider text-emerald-600">Active</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setPreference("on")} className="flex items-center gap-2">
          <BatteryLow className="size-4" />
          <span className="flex-1">
            <span className="block text-sm font-medium">Always lite</span>
            <span className="block text-[11px] text-muted-foreground">
              Saves battery + data on every visit.
            </span>
          </span>
          {preference === "on" && <span className="text-[9px] uppercase tracking-wider text-emerald-600">Active</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setPreference("off")} className="flex items-center gap-2">
          <BatteryCharging className="size-4" />
          <span className="flex-1">
            <span className="block text-sm font-medium">Always full</span>
            <span className="block text-[11px] text-muted-foreground">
              All animations + images, even on slow networks.
            </span>
          </span>
          {preference === "off" && <span className="text-[9px] uppercase tracking-wider text-emerald-600">Active</span>}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-[10px] text-muted-foreground">
          Currently: <span className="font-medium text-foreground">{active ? "Lite" : "Full"}</span> · {reasonLabel[reason]}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
