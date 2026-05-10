import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { LANG_COOKIE, pickLang, translate, type Lang } from "./i18n";

/**
 * Server-side: read the current language from the request cookie.
 * Cached per-request — every Server Component asking for `lang` shares one
 * cookie read.
 */
export const getServerLang = cache(async (): Promise<Lang> => {
  const store = await cookies();
  return pickLang(store.get(LANG_COOKIE)?.value);
});

/** Server-side translator. Use inside async server components. */
export async function tServer(en: string, hi: string): Promise<string> {
  const lang = await getServerLang();
  return translate(lang, en, hi);
}
