"use client";

import * as React from "react";
import { features } from "@/lib/config";

const ClerkProvider = features.clerk
  ? React.lazy(() =>
      import("@clerk/nextjs").then((m) => ({ default: m.ClerkProvider }))
    )
  : null;

const clerkAppearance = {
  variables: {
    colorPrimary: "#2563EB",
    colorBackground: "#ffffff",
    colorText: "#0f172a",
    colorTextSecondary: "#64748b",
    colorInputBackground: "#ffffff",
    colorInputText: "#0f172a",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-inter)",
  },
  elements: {
    formButtonPrimary:
      "bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg shadow-soft-sm transition-all",
    card: "bg-transparent shadow-none border-0",
    headerTitle: "text-2xl font-semibold tracking-tight",
    headerSubtitle: "text-muted-foreground",
    formFieldInput:
      "h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
    formFieldLabel: "text-sm font-medium",
    socialButtonsBlockButton: "rounded-lg border-border h-11",
    footerActionLink: "text-primary hover:text-primary/80",
  },
};

/**
 * Wraps children in Clerk's provider when keys are configured. In demo mode
 * (no keys) renders children directly so the app still boots.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  if (!ClerkProvider) return <>{children}</>;
  return (
    <React.Suspense fallback={<>{children}</>}>
      <ClerkProvider appearance={clerkAppearance}>{children}</ClerkProvider>
    </React.Suspense>
  );
}

export { clerkAppearance };
