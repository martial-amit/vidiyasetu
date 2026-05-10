"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloudOff, Signal, SignalLow } from "lucide-react";
import { useOnlineStatus } from "@/lib/use-online-status";

/**
 * Subtle top-of-page banner shown when the user is offline or on a
 * slow connection. Auto-dismisses 3s after recovery so it doesn't sit
 * in the way on a flaky line.
 *
 * Sourced from the Network Information API where available; we don't
 * fake values when the API is unavailable (Safari) — better to stay
 * silent than wave a false alarm.
 */
export function OfflineBanner() {
  const { online, slow, effectiveType } = useOnlineStatus();
  const [recentlyBack, setRecentlyBack] = React.useState(false);

  // Show a 3s "Back online" pill so the user gets a confirmation that
  // sync is resuming.
  const wasOffline = React.useRef(false);
  React.useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      return;
    }
    if (wasOffline.current) {
      wasOffline.current = false;
      setRecentlyBack(true);
      const t = setTimeout(() => setRecentlyBack(false), 3000);
      return () => clearTimeout(t);
    }
  }, [online]);

  const visible = !online || slow || recentlyBack;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="offline-banner"
          initial={{ y: -32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -32, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          role="status"
          aria-live="polite"
          className={
            !online
              ? "sticky top-0 z-50 flex items-center justify-center gap-2 bg-rose-600 px-3 py-1.5 text-[12px] font-medium text-white shadow-soft-md"
              : recentlyBack
                ? "sticky top-0 z-50 flex items-center justify-center gap-2 bg-emerald-600 px-3 py-1.5 text-[12px] font-medium text-white shadow-soft-md"
                : "sticky top-0 z-50 flex items-center justify-center gap-2 bg-amber-500 px-3 py-1.5 text-[12px] font-medium text-amber-950 shadow-soft-md"
          }
        >
          {!online ? (
            <>
              <CloudOff className="size-3.5" aria-hidden />
              <span>
                Offline — aapke changes phone me save ho rahe hain. Sync hote hi auto-upload ho jayenge.
              </span>
            </>
          ) : recentlyBack ? (
            <>
              <Signal className="size-3.5" aria-hidden />
              <span>Back online — syncing your changes.</span>
            </>
          ) : (
            <>
              <SignalLow className="size-3.5" aria-hidden />
              <span>
                Slow connection ({effectiveType?.toUpperCase() ?? "low"}) — Lite mode is on for a smoother
                experience.
              </span>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
