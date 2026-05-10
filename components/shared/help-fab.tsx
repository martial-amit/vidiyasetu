"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, MessageCircle, Sparkles, X } from "lucide-react";
import Link from "next/link";

const SUPPORT_PHONE = "911234567890"; // wa.me format, no +
const FAB_HIDE_ROUTES = ["/sign-in", "/sign-up", "/onboarding"];

/**
 * Floating "Need help?" button on every dashboard page. Opens a small popover
 * with two options: WhatsApp the support number (with pre-filled context) or
 * jump to the /help center. The WhatsApp message includes the current page
 * so the support engineer has context immediately.
 */
export function HelpFab() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  // Hide on auth + onboarding + landing
  const hidden =
    pathname === "/" ||
    FAB_HIDE_ROUTES.some((p) => pathname.startsWith(p));

  if (hidden) return null;

  const ctx = encodeURIComponent(
    `Hi Vidiya Setu team 🙏\n\nI'm on page: ${pathname}\nIssue: `
  );
  const waUrl = `https://wa.me/${SUPPORT_PHONE}?text=${ctx}`;

  return (
    <>
      <motion.button
        onClick={() => setOpen((o) => !o)}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="fixed bottom-20 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-medium text-background shadow-soft-lg backdrop-blur md:bottom-6"
        aria-label="Help"
        aria-expanded={open}
      >
        <HelpCircle className="size-4" />
        <span className="hidden sm:inline">Help</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-30 bg-foreground/20 md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="fixed bottom-36 right-4 z-40 w-72 rounded-2xl border bg-card p-4 shadow-soft-lg md:bottom-20"
              role="dialog"
              aria-label="Help options"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Live · usually under 30 min
                  </div>
                  <h3 className="mt-2 text-sm font-semibold">How can we help?</h3>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="grid size-7 place-items-center rounded-full hover:bg-secondary"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div className="mt-3 grid gap-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-soft-sm"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-emerald-500 text-white">
                    <MessageCircle className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">WhatsApp support</div>
                    <div className="text-[11px] text-muted-foreground">Real engineer answers</div>
                  </div>
                </a>
                <Link
                  href="/help"
                  onClick={() => setOpen(false)}
                  className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft-sm"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">FAQs &amp; tutorials</div>
                    <div className="text-[11px] text-muted-foreground">Browse help center</div>
                  </div>
                </Link>
              </div>
              <p className="mt-3 text-[10px] text-muted-foreground">
                We&apos;ve noted your current page — context goes through with the message automatically.
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
