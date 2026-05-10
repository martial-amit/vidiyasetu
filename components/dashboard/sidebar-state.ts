"use client";

import * as React from "react";

const KEY = "vidiyasetu.sidebar.collapsed";

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    const v = localStorage.getItem(KEY);
    if (v === "1") setCollapsed(true);
    setHydrated(true);
  }, []);

  const toggle = React.useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(KEY, next ? "1" : "0");
      return next;
    });
  }, []);

  return { collapsed: hydrated ? collapsed : false, toggle, hydrated };
}
