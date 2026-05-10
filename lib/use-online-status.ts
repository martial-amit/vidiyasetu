"use client";

import * as React from "react";

/**
 * Online / offline state, plus a "slow connection" hint when the
 * Network Information API exposes one (Chromium browsers, most Indian
 * Android devices). The hint is conservative — we mark the connection
 * slow when effectiveType is 2g/3g or saveData is true. Components
 * use this to disable heavy animations, defer non-essential prefetches,
 * etc.
 *
 * SSR-safe: returns { online: true, slow: false } on the server, then
 * updates on mount with the real values.
 */

interface OnlineState {
  online: boolean;
  slow: boolean;
  effectiveType?: string;
  /** Returns true when Save-Data header is requested by the browser. */
  saveData: boolean;
}

interface NavigatorConnection {
  effectiveType?: string;
  saveData?: boolean;
  addEventListener: (type: "change", listener: () => void) => void;
  removeEventListener: (type: "change", listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NavigatorConnection;
}

function readState(): OnlineState {
  if (typeof navigator === "undefined") return { online: true, slow: false, saveData: false };
  const conn = (navigator as NavigatorWithConnection).connection;
  const effectiveType = conn?.effectiveType;
  const saveData = !!conn?.saveData;
  const slow =
    saveData ||
    effectiveType === "2g" ||
    effectiveType === "slow-2g" ||
    effectiveType === "3g";
  return { online: navigator.onLine, slow, effectiveType, saveData };
}

export function useOnlineStatus(): OnlineState {
  const [state, setState] = React.useState<OnlineState>({ online: true, slow: false, saveData: false });

  React.useEffect(() => {
    setState(readState());

    const handle = () => setState(readState());
    window.addEventListener("online", handle);
    window.addEventListener("offline", handle);
    const conn = (navigator as NavigatorWithConnection).connection;
    conn?.addEventListener("change", handle);

    return () => {
      window.removeEventListener("online", handle);
      window.removeEventListener("offline", handle);
      conn?.removeEventListener("change", handle);
    };
  }, []);

  return state;
}
