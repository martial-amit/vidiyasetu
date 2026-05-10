"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Polished empty-state used by every list/grid/section that could be
 * empty. Replaces the dozens of "No data" strings sprinkled across the
 * codebase.
 *
 * Strict structure:
 *   - tinted icon tile (or your own art)
 *   - title (one line, optimistic — "Pehla student add karein!")
 *   - description (one sentence, explains why empty + what to do)
 *   - primary CTA (the obvious next action)
 *   - optional secondary CTA (sample data / video / template)
 *
 * Variant `inline` is for inside a card section; `card` wraps in a
 * dashed-border card; `page` is the full-page version with extra
 * vertical breathing room.
 */

export interface EmptyStateAction {
  label: string;
  /** Either a Next route OR an onClick handler. Exactly one. */
  href?: string;
  onClick?: () => void;
  icon?: LucideIcon;
  /** When true, opens external href in a new tab. */
  external?: boolean;
}

export interface EmptyStateProps {
  /** Lucide icon component, rendered in a tinted tile */
  icon?: LucideIcon;
  /** Replace the icon tile with custom JSX (illustration, emoji, etc.) */
  illustration?: React.ReactNode;
  title: string;
  description?: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  variant?: "page" | "card" | "inline";
  /** Tone for the icon tile. Default "primary". */
  tone?: "primary" | "emerald" | "amber" | "violet" | "rose";
  /** Additional className on the outer container */
  className?: string;
}

const TONES: Record<NonNullable<EmptyStateProps["tone"]>, { iconBg: string; iconColor: string; ring: string }> = {
  primary: { iconBg: "bg-primary/10", iconColor: "text-primary", ring: "ring-primary/20" },
  emerald: { iconBg: "bg-emerald-500/10", iconColor: "text-emerald-600", ring: "ring-emerald-500/20" },
  amber: { iconBg: "bg-amber-500/10", iconColor: "text-amber-600", ring: "ring-amber-500/20" },
  violet: { iconBg: "bg-violet-500/10", iconColor: "text-violet-600", ring: "ring-violet-500/20" },
  rose: { iconBg: "bg-rose-500/10", iconColor: "text-rose-600", ring: "ring-rose-500/20" },
};

export function EmptyState({
  icon: Icon = Sparkles,
  illustration,
  title,
  description,
  primaryAction,
  secondaryAction,
  variant = "card",
  tone = "primary",
  className,
}: EmptyStateProps) {
  const tones = TONES[tone];
  const padding = variant === "page" ? "py-20" : variant === "card" ? "py-12" : "py-8";
  const wrapperShell =
    variant === "card"
      ? "rounded-2xl border border-dashed bg-card"
      : variant === "inline"
        ? ""
        : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "flex flex-col items-center justify-center px-6 text-center",
        padding,
        wrapperShell,
        className
      )}
    >
      {illustration ?? (
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 250, damping: 20 }}
          className={cn(
            "grid size-14 place-items-center rounded-2xl ring-4 ring-offset-0",
            tones.iconBg,
            tones.iconColor,
            tones.ring
          )}
          aria-hidden="true"
        >
          <Icon className="size-7" />
        </motion.div>
      )}
      <motion.h3
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-4 max-w-md text-balance text-base font-semibold leading-tight sm:text-lg"
      >
        {title}
      </motion.h3>
      {description && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-1.5 max-w-md text-balance text-xs text-muted-foreground sm:text-sm"
        >
          {description}
        </motion.p>
      )}
      {(primaryAction || secondaryAction) && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-5 flex flex-wrap items-center justify-center gap-2"
        >
          {primaryAction && <ActionButton action={primaryAction} variant="default" />}
          {secondaryAction && <ActionButton action={secondaryAction} variant="ghost" />}
        </motion.div>
      )}
    </motion.div>
  );
}

function ActionButton({ action, variant }: { action: EmptyStateAction; variant: "default" | "ghost" }) {
  const Icon = action.icon;
  const inner = (
    <>
      {Icon && <Icon className="size-3.5" />}
      {action.label}
    </>
  );
  if (action.href) {
    if (action.external) {
      return (
        <Button asChild variant={variant} size="sm" className="gap-1.5">
          <a href={action.href} target="_blank" rel="noreferrer">
            {inner}
          </a>
        </Button>
      );
    }
    return (
      <Button asChild variant={variant} size="sm" className="gap-1.5">
        <Link href={action.href}>{inner}</Link>
      </Button>
    );
  }
  return (
    <Button onClick={action.onClick} variant={variant} size="sm" className="gap-1.5">
      {inner}
    </Button>
  );
}
