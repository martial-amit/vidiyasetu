"use client";

import * as React from "react";

/**
 * Global error boundary — the absolute last line of defence.
 *
 * Catches errors thrown in the root layout itself (above the regular
 * /app/error.tsx boundary). When that happens, React unmounted EVERYTHING
 * including providers, fonts, and Tailwind — so this file must:
 *   - render its OWN <html> and <body>
 *   - rely on inline styles only (no Tailwind classes; styles not loaded)
 *   - import nothing fancy (Framer Motion, Lucide etc. may have been the
 *     source of the bug)
 *
 * Without this file, users see a blank white screen with a generic Next.js
 * error overlay in production. Not what a parent should see.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Forwarded to Sentry / similar tracker when configured.
    console.error("[vidiyasetu:global-error]", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "24px",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
          backgroundColor: "#fafafa",
          color: "#0f172a",
        }}
      >
        <div style={{ maxWidth: "32rem", textAlign: "center" }}>
          <div
            style={{
              margin: "0 auto 1.5rem",
              width: "4rem",
              height: "4rem",
              borderRadius: "9999px",
              backgroundColor: "rgba(244, 63, 94, 0.12)",
              color: "#e11d48",
              display: "grid",
              placeItems: "center",
              fontSize: "1.75rem",
            }}
            aria-hidden
          >
            !
          </div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 700, margin: "0 0 0.5rem", letterSpacing: "-0.02em" }}>
            Application crashed
          </h1>
          <p style={{ fontSize: "0.95rem", color: "#64748b", margin: "0 0 1.5rem", lineHeight: 1.5 }}>
            Vidiya Setu hit a serious error. Hum is bug ko log kar liya hai —
            usually a refresh ya 2-3 minute baad fix ho jaata hai.
          </p>
          {error.digest && (
            <p
              style={{
                fontSize: "0.7rem",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                color: "#94a3b8",
                marginBottom: "1.5rem",
              }}
            >
              ref · {error.digest}
            </p>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.75rem" }}>
            <button
              onClick={reset}
              style={{
                padding: "0.625rem 1.25rem",
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "white",
                backgroundColor: "#2563eb",
                border: 0,
                borderRadius: "0.5rem",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* Plain <a> required — Next/Link depends on the router which
             *  is unmounted inside the global-error boundary. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                padding: "0.625rem 1.25rem",
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "#0f172a",
                backgroundColor: "white",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                textDecoration: "none",
              }}
            >
              Home page
            </a>
          </div>
          <p style={{ marginTop: "2rem", fontSize: "0.75rem", color: "#94a3b8" }}>
            Persistent issue? Email support@vidiyasetu.school with the ref code above.
          </p>
        </div>
      </body>
    </html>
  );
}
