"use client";

import Link from "next/link";
import { RefreshCcw } from "lucide-react";

/**
 * Client-side action row for the offline page. Uses location.reload()
 * for the "Try again" button — the whole point on this screen is to
 * force a network re-attempt, not a soft client-side route.
 */
export function OfflineActions() {
  return (
    <div className="mt-6 flex flex-wrap justify-center gap-2">
      <button
        type="button"
        onClick={() => {
          if (typeof window !== "undefined") window.location.reload();
        }}
        className="inline-flex items-center gap-1.5 rounded-md border bg-card px-3 py-2 text-sm font-medium hover:bg-secondary"
      >
        <RefreshCcw className="size-3.5" />
        Try again
      </button>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 rounded-md border bg-card px-3 py-2 text-sm font-medium hover:bg-secondary"
      >
        Open dashboard
      </Link>
    </div>
  );
}
