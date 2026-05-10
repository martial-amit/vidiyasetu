"use client";

import * as React from "react";
import {
  DEFAULT_LANG,
  LANG_COOKIE,
  LANG_STORAGE,
  pickLang,
  translate,
  type Lang,
} from "@/lib/i18n";

type LanguageContext = {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  /** Pick the right copy based on current language. */
  t: (en: string, hi: string) => string;
};

const Ctx = React.createContext<LanguageContext | null>(null);

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  // 1 year, root path, lax — safe defaults for a UI preference.
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

interface ProviderProps {
  children: React.ReactNode;
  /** Server-resolved initial language (from cookie). Avoids a flash. */
  initial?: Lang;
}

export function LanguageProvider({ children, initial }: ProviderProps) {
  const [lang, setLangState] = React.useState<Lang>(initial ?? DEFAULT_LANG);

  // On mount: reconcile with localStorage (covers the case where the cookie
  // was wiped but the user previously chose a language on this device).
  React.useEffect(() => {
    const fromCookie = pickLang(readCookie(LANG_COOKIE));
    const fromStorage = pickLang(localStorage.getItem(LANG_STORAGE));
    const next = fromCookie !== DEFAULT_LANG ? fromCookie : fromStorage;
    if (next !== lang) setLangState(next);
    // also sync the missing side
    writeCookie(LANG_COOKIE, next);
    localStorage.setItem(LANG_STORAGE, next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reflect on <html lang> for a11y / search engines.
  React.useEffect(() => {
    document.documentElement.setAttribute("lang", lang === "hi-en" ? "hi-Latn-IN" : "en-IN");
  }, [lang]);

  const setLang = React.useCallback((next: Lang) => {
    writeCookie(LANG_COOKIE, next);
    if (typeof window !== "undefined") localStorage.setItem(LANG_STORAGE, next);
    setLangState(next);
  }, []);

  const toggleLang = React.useCallback(() => {
    setLang(lang === "en" ? "hi-en" : "en");
  }, [lang, setLang]);

  const t = React.useCallback(
    (en: string, hi: string) => translate(lang, en, hi),
    [lang]
  );

  const value = React.useMemo<LanguageContext>(
    () => ({ lang, setLang, toggleLang, t }),
    [lang, setLang, toggleLang, t]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLanguage() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}

/**
 * Pure-translator hook — most components only want this.
 *
 *   const t = useT();
 *   <h1>{t("Today's snapshot", "Aaj ka snapshot")}</h1>
 */
export function useT() {
  return useLanguage().t;
}
