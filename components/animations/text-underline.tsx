"use client";

import { motion } from "framer-motion";
import * as React from "react";
import { cn } from "@/lib/utils";

interface TextUnderlineProps {
  children: React.ReactNode;
  className?: string;
  color?: string;
  delay?: number;
  duration?: number;
}

/**
 * Inline word with a hand-drawn underline that animates on mount.
 * Use to emphasize a single word inside a headline.
 */
export function TextUnderline({
  children,
  className,
  color = "currentColor",
  delay = 0.6,
  duration = 1.2,
}: TextUnderlineProps) {
  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <span className="relative z-10">{children}</span>
      <motion.svg
        aria-hidden
        className="absolute -bottom-2 left-0 right-0 h-[0.55em] w-full"
        viewBox="0 0 200 12"
        fill="none"
        preserveAspectRatio="none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay - 0.05, duration: 0.05 }}
      >
        <motion.path
          d="M2 8 C 40 2, 90 12, 198 6"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay, duration, ease: [0.16, 1, 0.3, 1] }}
        />
      </motion.svg>
    </span>
  );
}
