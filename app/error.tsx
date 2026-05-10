"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, Home, RefreshCw, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  React.useEffect(() => {
    // TODO(prod): forward to Sentry / error tracker
    console.error("[vidiyasetu:error]", error);
  }, [error]);

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-background px-4">
      <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-40" />
      <div className="mx-auto w-full max-w-lg text-center">
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 14 }}
          className="mx-auto grid size-16 place-items-center rounded-full bg-rose-500/15 text-rose-600"
        >
          <AlertTriangle className="size-7" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mt-6 text-balance text-3xl font-semibold tracking-tight"
        >
          Kuch toh galat ho gaya 😕
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground"
        >
          Hum is error ko log kar liya hai. Aap ek baar refresh karke try karein,
          ya seedha home page pe wapas aa jaayein.
        </motion.p>

        {error.digest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 font-mono text-[11px] tabular-nums text-muted-foreground"
          >
            ref · {error.digest}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Button onClick={reset} size="lg" variant="glow">
            <RefreshCw className="size-4" /> Try again
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">
              <Home className="size-4" /> Home
            </Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="text-muted-foreground">
            <a href="https://wa.me/" target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" /> Contact support
            </a>
          </Button>
        </motion.div>
      </div>
    </main>
  );
}
