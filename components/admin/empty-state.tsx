"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  illustration?: "students" | "classes" | "teachers" | "search";
  action?: React.ReactNode;
  secondary?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  illustration = "students",
  action,
  secondary,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-card p-8 text-center sm:p-12",
        className
      )}
    >
      <Illustration kind={illustration} />
      <div className="relative mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-5" />
      </div>
      <h3 className="relative mt-4 text-lg font-semibold tracking-tight">{title}</h3>
      {description && (
        <p className="relative mx-auto mt-1.5 max-w-md text-balance text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {(action || secondary) && (
        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2">
          {action}
          {secondary}
        </div>
      )}
    </motion.div>
  );
}

function Illustration({ kind }: { kind: "students" | "classes" | "teachers" | "search" }) {
  // Decorative SVG halo per illustration kind. Same size, different geometry.
  return (
    <svg
      aria-hidden
      className="absolute left-1/2 top-1/2 -z-0 h-40 w-40 -translate-x-1/2 -translate-y-1/2 opacity-[0.18]"
      viewBox="0 0 200 200"
      fill="none"
    >
      <defs>
        <radialGradient id="es-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="hsl(217 91% 60%)" stopOpacity="0.6" />
          <stop offset="100%" stopColor="hsl(217 91% 60%)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="90" fill="url(#es-grad)" />
      {kind === "students" && (
        <>
          <circle cx="60" cy="80" r="6" fill="hsl(217 91% 60%)" opacity="0.7" />
          <circle cx="100" cy="60" r="8" fill="hsl(217 91% 60%)" opacity="0.85" />
          <circle cx="140" cy="80" r="6" fill="hsl(217 91% 60%)" opacity="0.7" />
          <circle cx="50" cy="130" r="6" fill="hsl(217 91% 60%)" opacity="0.55" />
          <circle cx="100" cy="150" r="8" fill="hsl(217 91% 60%)" opacity="0.7" />
          <circle cx="150" cy="130" r="6" fill="hsl(217 91% 60%)" opacity="0.55" />
        </>
      )}
      {kind === "classes" && (
        <>
          <rect x="50" y="60" width="40" height="40" rx="8" fill="hsl(217 91% 60%)" opacity="0.6" />
          <rect x="110" y="60" width="40" height="40" rx="8" fill="hsl(217 91% 60%)" opacity="0.45" />
          <rect x="80" y="110" width="40" height="40" rx="8" fill="hsl(217 91% 60%)" opacity="0.55" />
        </>
      )}
      {kind === "teachers" && (
        <>
          <circle cx="80" cy="90" r="14" fill="hsl(217 91% 60%)" opacity="0.65" />
          <circle cx="120" cy="90" r="14" fill="hsl(217 91% 60%)" opacity="0.5" />
          <rect x="55" y="115" width="50" height="20" rx="10" fill="hsl(217 91% 60%)" opacity="0.4" />
          <rect x="95" y="115" width="50" height="20" rx="10" fill="hsl(217 91% 60%)" opacity="0.3" />
        </>
      )}
      {kind === "search" && (
        <>
          <circle cx="90" cy="90" r="30" stroke="hsl(217 91% 60%)" strokeWidth="6" fill="none" opacity="0.6" />
          <line x1="115" y1="115" x2="140" y2="140" stroke="hsl(217 91% 60%)" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
        </>
      )}
    </svg>
  );
}
