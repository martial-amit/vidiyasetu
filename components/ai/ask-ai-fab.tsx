"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Floating "Ask AI" button — only renders on teacher routes when the
 * AI assistant flag is on. Hidden on the assistant page itself to avoid
 * a self-referential link.
 *
 * The flag is read at build time via NEXT_PUBLIC_FEATURE_AI_TEACHER, so
 * this component can stay client-only without a fetch.
 */
export function AskAiFab() {
  const pathname = usePathname();
  const enabled =
    process.env.NEXT_PUBLIC_FEATURE_AI_TEACHER == null ||
    process.env.NEXT_PUBLIC_FEATURE_AI_TEACHER === "1" ||
    process.env.NEXT_PUBLIC_FEATURE_AI_TEACHER?.toLowerCase() === "true";

  const onTeacherRoute = pathname?.startsWith("/dashboard/teacher");
  const onAiPage = pathname?.startsWith("/dashboard/teacher/ai");
  if (!enabled || !onTeacherRoute || onAiPage) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="fixed bottom-6 right-6 z-40"
      >
        <Link
          href="/dashboard/teacher/ai"
          className={cn(
            "group flex items-center gap-2 rounded-full bg-gradient-to-tr from-violet-600 via-violet-500 to-blue-500 px-4 py-3 text-sm font-semibold text-white shadow-soft-md transition-all",
            "hover:scale-105 hover:shadow-[0_8px_30px_rgba(139,92,246,0.4)]"
          )}
        >
          <span className="relative">
            <Sparkles className="size-4" />
            <motion.span
              animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full bg-white/40"
            />
          </span>
          <span>Ask AI</span>
          <Wand2 className="size-3.5 -translate-x-0.5 transition-transform group-hover:translate-x-0" />
        </Link>
      </motion.div>
    </AnimatePresence>
  );
}
