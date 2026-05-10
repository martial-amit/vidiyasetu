"use client";

import * as React from "react";

/**
 * Auto-saves form values to localStorage so a parent's accidental refresh
 * doesn't lose 5 minutes of typing. Versioned key prefixes prevent
 * stale drafts from a previous form schema from rehydrating.
 *
 * Usage:
 *   const { initial, save, clear } = useFormDraft({
 *     key: "add-student-v3",
 *     defaults: DEFAULTS,
 *   });
 *   const form = useForm({ defaultValues: initial });
 *   useEffect(() => save(form.getValues()), [form.watch()]);
 *
 * The autosave debounces at 5s by default. Older drafts (>24h) are
 * auto-discarded — the assumption is the user moved on.
 */

interface DraftEnvelope<T> {
  v: number;
  savedAt: number;
  data: T;
}

interface UseFormDraftOptions<T> {
  key: string;
  defaults: T;
  /** Bump when the form schema changes incompatibly. Default 1. */
  version?: number;
  /** ms before auto-clearing a stale draft. Default 24h. */
  maxAgeMs?: number;
  /** Debounce window for the save() call. Default 5000ms. */
  debounceMs?: number;
}

export interface UseFormDraftResult<T> {
  /** Either the loaded draft or the supplied defaults. Stable for the
   *  lifetime of this hook instance. */
  initial: T;
  /** Schedule a debounced write. Calling more than once within the
   *  debounce window cancels the prior save. */
  save: (next: T) => void;
  /** Synchronously discard the draft (call from onSuccess of a
   *  mutation). */
  clear: () => void;
  /** True when we mounted with a previously-saved draft and the user
   *  hasn't yet typed over it. UI can show "Restored your draft from
   *  3 minutes ago" if it likes. */
  hadDraft: boolean;
  /** ms since the loaded draft was last saved, or null if no draft. */
  draftAgeMs: number | null;
}

const STORAGE_PREFIX = "vidiyasetu:draft:";
const DEFAULT_MAX_AGE = 24 * 60 * 60 * 1000;
const DEFAULT_DEBOUNCE = 5000;

function isClient(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function useFormDraft<T>(opts: UseFormDraftOptions<T>): UseFormDraftResult<T> {
  const version = opts.version ?? 1;
  const maxAge = opts.maxAgeMs ?? DEFAULT_MAX_AGE;
  const debounceMs = opts.debounceMs ?? DEFAULT_DEBOUNCE;
  const storageKey = `${STORAGE_PREFIX}${opts.key}:v${version}`;

  // Read once on mount — never re-read, because that would fight react-hook-form
  // controlled inputs.
  const loaded = React.useMemo<{ initial: T; savedAt: number | null }>(() => {
    if (!isClient()) return { initial: opts.defaults, savedAt: null };
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return { initial: opts.defaults, savedAt: null };
      const parsed = JSON.parse(raw) as DraftEnvelope<T>;
      if (!parsed || parsed.v !== version) {
        window.localStorage.removeItem(storageKey);
        return { initial: opts.defaults, savedAt: null };
      }
      const age = Date.now() - parsed.savedAt;
      if (age > maxAge) {
        window.localStorage.removeItem(storageKey);
        return { initial: opts.defaults, savedAt: null };
      }
      return { initial: parsed.data, savedAt: parsed.savedAt };
    } catch {
      // Corrupt JSON; clean up and fall back to defaults.
      try {
        window.localStorage.removeItem(storageKey);
      } catch { /* ignore */ }
      return { initial: opts.defaults, savedAt: null };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draftAgeMs = loaded.savedAt ? Date.now() - loaded.savedAt : null;
  const hadDraft = loaded.savedAt !== null;

  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = React.useCallback(
    (next: T) => {
      if (!isClient()) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        try {
          const env: DraftEnvelope<T> = { v: version, savedAt: Date.now(), data: next };
          window.localStorage.setItem(storageKey, JSON.stringify(env));
        } catch {
          // Quota exceeded or disabled — fail silently. The user's
          // current session still works; only the recovery story is lost.
        }
      }, debounceMs);
    },
    [storageKey, version, debounceMs]
  );

  const clear = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!isClient()) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  // Cancel any pending save on unmount so we don't write stale data
  // after the form has been submitted + closed.
  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return { initial: loaded.initial, save, clear, hadDraft, draftAgeMs };
}
