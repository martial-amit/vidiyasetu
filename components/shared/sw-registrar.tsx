"use client";

import * as React from "react";

/**
 * Registers the service worker on mount. Mounted once near the root
 * layout. Skipped in dev to avoid stale-cache headaches when building.
 *
 * The worker scope is "/" so it controls every navigation. We listen
 * for `controllerchange` and force a reload when the worker activates
 * a new version, so users running an old shell don't keep stale
 * route bundles.
 */
export function ServiceWorkerRegistrar() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let cancelled = false;

    (async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        // If a new worker takes control while the user is on the page,
        // refresh once so the new shell is active.
        if (!cancelled) {
          reg.addEventListener("updatefound", () => {
            const installing = reg.installing;
            installing?.addEventListener("statechange", () => {
              if (installing.state === "activated" && navigator.serviceWorker.controller) {
                window.location.reload();
              }
            });
          });
        }
      } catch (err) {
        // Registration failure is non-fatal — the app still works,
        // just without the offline shell.
        console.warn("[sw] registration failed", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
