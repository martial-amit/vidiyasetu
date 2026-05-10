"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Vidiya Setu skeletons — uses a real shimmer (motion-driven gradient sweep)
 * instead of just opacity pulse. Respects prefers-reduced-motion.
 */
type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export function SkeletonBase({ className, ...rest }: SkeletonProps) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-md bg-muted/70 motion-reduce:animate-pulse",
        className
      )}
      aria-hidden="true"
      {...rest}
    >
      <motion.span
        initial={{ x: "-100%" }}
        animate={{ x: "100%" }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        className="motion-reduce:hidden absolute inset-y-0 -left-1/2 block w-1/2 bg-gradient-to-r from-transparent via-foreground/[0.06] to-transparent"
      />
    </div>
  );
}

export function SkeletonCircle({ className }: { className?: string }) {
  return <SkeletonBase className={cn("rounded-full", className)} />;
}

export function SkeletonText({
  lines = 1,
  width = "100%",
  className,
}: {
  lines?: number;
  width?: string | string[];
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBase
          key={i}
          className="h-3"
          style={{ width: Array.isArray(width) ? width[i] ?? "100%" : width }}
        />
      ))}
    </div>
  );
}

export function SkeletonStatCard() {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between">
        <SkeletonBase className="size-9 rounded-lg" />
        <SkeletonBase className="h-5 w-12 rounded-full" />
      </div>
      <SkeletonBase className="mt-4 h-3 w-24" />
      <SkeletonBase className="mt-2 h-8 w-32" />
      <SkeletonBase className="mt-2 h-3 w-40" />
      <div className="mt-3 flex h-8 items-end gap-0.5">
        {Array.from({ length: 7 }).map((_, i) => (
          <SkeletonBase key={i} className="flex-1 rounded-sm" style={{ height: `${30 + (i * 9) % 60}%` } as React.CSSProperties} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-background p-3">
      <SkeletonCircle className="size-7" />
      <div className="flex-1 space-y-1.5">
        <SkeletonBase className="h-3 w-2/3" />
        <SkeletonBase className="h-2.5 w-1/3" />
      </div>
    </div>
  );
}
