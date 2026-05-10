"use client";

import { motion } from "framer-motion";
import { CloudOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

export function NetworkError({
  title = "Internet thodi slow hai",
  description = "Hum data fetch nahi kar paaye. Net check karein aur ek baar try karein — aapka kaam save hai.",
  onRetry,
  retrying,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border bg-card p-6 text-center sm:p-10"
      role="alert"
      aria-live="polite"
    >
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-amber-500/15 text-amber-600">
        <CloudOff className="size-5" />
      </div>
      <div className="mt-4 text-base font-semibold">{title}</div>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">{description}</p>
      {onRetry && (
        <div className="mt-5">
          <Button onClick={onRetry} disabled={retrying} variant="outline">
            <RefreshCw className={retrying ? "size-4 animate-spin" : "size-4"} />
            {retrying ? "Retrying..." : "Try again"}
          </Button>
        </div>
      )}
    </motion.div>
  );
}
