"use client";

import * as React from "react";
import { DEFAULT_LOCALE, type Locale, SUPPORTED_LOCALES, translate, type MessageKey } from "./dictionary";

/**
 * Locale context + hook. Persists per-user via localStorage so a parent
 * who picks Hindi sees Hindi everywhere, while the admin in the next
 * tab sees English. Server-rendered HTML always starts in English; the
 * client effect swaps to the persisted locale on hydration.
 *
 * No provider boundary at the route level — the LocaleProvider mounts
 * once near the root layout and lives for the session.
 */

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  /** True until the persisted locale has been read from localStorage —
   *  callers can avoid flashing English content if they care. */
  hydrated: boolean;
  /** True when the active locale is right-to-left (Urdu, future Arabic). */
  rtl: boolean;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

const STORAGE_KEY = "vidiyasetu:locale";

function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    if (SUPPORTED_LOCALES.some((l) => l.code === raw)) return raw as Locale;
    return null;
  } catch {
    return null;
  }
}

export function LocaleProvider({ children, initialLocale }: { children: React.ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = React.useState<Locale>(initialLocale ?? DEFAULT_LOCALE);
  const [hydrated, setHydrated] = React.useState(false);

  // Hydrate from localStorage on mount.
  React.useEffect(() => {
    const stored = readStoredLocale();
    if (stored && stored !== locale) setLocaleState(stored);
    setHydrated(true);
    // Intentionally one-shot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reflect the active locale on <html> for CSS hooks + screen readers.
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;
    const isRtl = SUPPORTED_LOCALES.find((l) => l.code === locale)?.rtl ?? false;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage disabled — change still applies for the session.
    }
  }, []);

  const t = React.useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) => translate(key, locale, vars),
    [locale]
  );

  const rtl = SUPPORTED_LOCALES.find((l) => l.code === locale)?.rtl ?? false;

  const value: LocaleContextValue = React.useMemo(
    () => ({ locale, setLocale, hydrated, rtl, t }),
    [locale, setLocale, hydrated, rtl, t]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/**
 * Read the active locale + helpers from anywhere in the tree. Throws
 * if used outside a LocaleProvider — that surfaces missing-provider
 * bugs in development instead of silently falling back to English.
 */
export function useLocale(): LocaleContextValue {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale() must be used inside <LocaleProvider>.");
  }
  return ctx;
}

/**
 * Sugar for the common "I just need t()" case:
 *
 *   const t = useT();
 *   <h1>{t("auth.signin_title")}</h1>
 */
export function useT() {
  return useLocale().t;
}
