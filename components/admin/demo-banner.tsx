"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Sparkles, X } from "lucide-react";
import { timeUntilDemoReset } from "@/lib/demo";

const DISMISS_KEY = "vidiyasetu.demo-banner.dismissed";

interface Props {
  /** Pass `true` to force-show even if the user dismissed it before. */
  show: boolean;
  /** Org name displayed in the banner. */
  orgName?: string;
}

/**
 * Slim banner that sits above the topbar when the user is signed in as the
 * sales-demo account. Shows a "resets in Xh Ym" countdown so prospects know
 * they can tinker without permanent damage.
 */
export function DemoBanner({ show, orgName }: Props) {
  const [visible, setVisible] = React.useState(show);
  const [resetIn, setResetIn] = React.useState<string>("");

  React.useEffect(() => {
    if (!show) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") setVisible(false);
    } catch {
      /* ignore */
    }
  }, [show]);

  React.useEffect(() => {
    if (!visible) return;
    const update = () => setResetIn(timeUntilDemoReset());
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, [visible]);

  if (!show) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden border-b border-violet-500/30 bg-gradient-to-r from-violet-500/15 via-primary/15 to-violet-500/15"
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 text-xs sm:px-6 lg:px-10">
            <Sparkles className="size-3.5 shrink-0 text-violet-700 dark:text-violet-300" />
            <span className="font-medium text-violet-900 dark:text-violet-100">
              Demo mode · {orgName ?? "Sample organisation"}
            </span>
            <span className="text-violet-900/70 dark:text-violet-200/80">
              Tinker freely — data resets in <span className="font-mono tabular-nums">{resetIn}</span>
            </span>
            <Link
              href="/onboarding"
              className="ml-auto rounded-full bg-violet-700 px-3 py-1 font-medium text-white transition-colors hover:bg-violet-800"
            >
              Set up your own organisation →
            </Link>
            <button
              onClick={() => {
                setVisible(false);
                try {
                  sessionStorage.setItem(DISMISS_KEY, "1");
                } catch {
                  /* ignore */
                }
              }}
              className="grid size-6 place-items-center rounded-full text-violet-900/70 transition-colors hover:bg-violet-500/20 dark:text-violet-200/70"
              aria-label="Dismiss demo banner"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
