/**
 * Tiny i18n layer for Vidiya Setu.
 *
 * We don't use a heavy i18n framework — copy lives inline in components as
 * t("English form", "Hinglish form"). The current language is read from
 * a cookie (`vidiyasetu.lang`) so server components and client components agree.
 *
 * Default = English. Users opt into Hinglish from Settings.
 */

export type Lang = "en" | "hi-en";

export const LANG_COOKIE = "vidiyasetu.lang";
export const LANG_STORAGE = "vidiyasetu.lang";
export const DEFAULT_LANG: Lang = "en";

export function isLang(v: unknown): v is Lang {
  return v === "en" || v === "hi-en";
}

export function pickLang(raw: string | null | undefined): Lang {
  return isLang(raw) ? raw : DEFAULT_LANG;
}

/** Pure translator — pick the string for the given language. */
export function translate(lang: Lang, en: string, hi: string): string {
  return lang === "hi-en" ? hi : en;
}

export const LANG_LABEL: Record<Lang, { native: string; english: string; hint: string }> = {
  en: { native: "English", english: "English", hint: "Default — clean, formal English" },
  "hi-en": { native: "Hinglish", english: "Hinglish", hint: "Hindi + English mix — friendly, like WhatsApp" },
};
