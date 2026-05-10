"use client";

import * as React from "react";

/**
 * Persists form values to localStorage so a refresh / accidental close doesn't
 * lose work. Returns hydrated initial value, a save function (debounced), and
 * a clear-on-submit helper.
 */
export function useFormDraft<T extends object>(key: string, defaults: T) {
  const [hydrated, setHydrated] = React.useState(false);
  const [initial, setInitial] = React.useState<T>(defaults);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setInitial({ ...defaults, ...(JSON.parse(raw) as T) });
    } catch {
      // ignore
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const save = React.useMemo(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    return (next: T) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // quota / privacy mode; silently ignore
        }
      }, 300);
    };
  }, [key]);

  const clear = React.useCallback(() => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }, [key]);

  return { initial, hydrated, save, clear };
}
