"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import * as React from "react";

interface PageTransitionProps {
  children: React.ReactNode;
}

/**
 * Short opacity-only crossfade per route. We deliberately do NOT use
 * `<AnimatePresence mode="wait">` — that blocks the next page from rendering
 * until the exit animation finishes, which makes navigations feel ~300ms
 * slower. With `key={pathname}` Framer remounts on each route change and runs
 * a 120ms fade-in, with no exit hold.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  if (reduced) return <>{children}</>;
  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
