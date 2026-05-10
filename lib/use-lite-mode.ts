"use client";

import * as React from "react";
import { useOnlineStatus } from "./use-online-status";

/**
 * Lite mode trims heavy animations + decorative imagery for tier-3 /
 * low-end-device users. Three sources of truth, in order:
 *
 *   1. Explicit user toggle (persisted to localStorage)
 *   2. prefers-reduced-motion media query (respect the OS hint)
 *   3. Auto-detect: slow connection (2G/3G) OR low-memory device
 *      (deviceMemory < 2 GB) OR explicit Save-Data header
 *
 * Components consume this via `const lite = useLiteMode()` and check
 * `lite.active` to skip motion / drop image quality / etc.
 */

const STORAGE_KEY = "vidiyasetu:lite-mode";

type ManualPref = "auto" | "on" | "off";

interface LiteModeState {
  /** Final decision to render in lite mode. */
  active: boolean;
  /** What the user has explicitly chosen. */
  preference: ManualPref;
  /** Why we settled on the current value (for the settings UI). */
  reason: "user" | "reduced-motion" | "slow-connection" | "low-memory" | "default";
  setPreference: (next: ManualPref) => void;
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

function readPreference(): ManualPref {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "on" || raw === "off" || raw === "auto") return raw;
  } catch {
    /* storage disabled */
  }
  return "auto";
}

function deviceMemoryGB(): number | null {
  if (typeof navigator === "undefined") return null;
  const mem = (navigator as NavigatorWithMemory).deviceMemory;
  return typeof mem === "number" ? mem : null;
}

export function useLiteMode(): LiteModeState {
  const [pref, setPref] = React.useState<ManualPref>("auto");
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const { slow } = useOnlineStatus();

  React.useEffect(() => {
    setPref(readPreference());
    if (typeof window === "undefined") return;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(m.matches);
    const handler = () => setReducedMotion(m.matches);
    m.addEventListener?.("change", handler);
    return () => m.removeEventListener?.("change", handler);
  }, []);

  const setPreference = React.useCallback((next: ManualPref) => {
    setPref(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const memory = deviceMemoryGB();
  const lowMemory = memory !== null && memory < 2;

  // Decision waterfall
  let active = false;
  let reason: LiteModeState["reason"] = "default";
  if (pref === "on") {
    active = true;
    reason = "user";
  } else if (pref === "off") {
    active = false;
    reason = "user";
  } else if (reducedMotion) {
    active = true;
    reason = "reduced-motion";
  } else if (slow) {
    active = true;
    reason = "slow-connection";
  } else if (lowMemory) {
    active = true;
    reason = "low-memory";
  }

  return { active, preference: pref, reason, setPreference };
}
