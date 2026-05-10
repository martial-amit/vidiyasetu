"use client";

import * as React from "react";
import type { AttendanceStatus } from "@/lib/attendance-store";

const KEY = "vidiyasetu.att.queue.v1";

export interface QueuedAttendance {
  id: string;
  classId: string;
  dateISO: string;
  records: { studentId: string; status: AttendanceStatus }[];
  queuedAt: string;
}

/**
 * Tiny offline queue. localStorage-backed (good enough for the demo;
 * real impl should use IndexedDB via idb-keyval — TODO(prod)). Survives
 * tab restart, drains via `flush(send)` when network returns.
 */
export function useAttendanceQueue() {
  const [queue, setQueue] = React.useState<QueuedAttendance[]>([]);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setQueue(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const persist = React.useCallback((next: QueuedAttendance[]) => {
    setQueue(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* quota / privacy */
    }
  }, []);

  const enqueue = React.useCallback(
    (item: Omit<QueuedAttendance, "id" | "queuedAt">) => {
      const next: QueuedAttendance[] = [
        ...queue,
        {
          ...item,
          id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          queuedAt: new Date().toISOString(),
        },
      ];
      persist(next);
    },
    [queue, persist]
  );

  const flush = React.useCallback(
    async (send: (item: QueuedAttendance) => Promise<unknown>) => {
      if (queue.length === 0) return { sent: 0 };
      const remaining: QueuedAttendance[] = [];
      let sent = 0;
      for (const item of queue) {
        try {
          await send(item);
          sent++;
        } catch {
          remaining.push(item);
        }
      }
      persist(remaining);
      return { sent };
    },
    [queue, persist]
  );

  return { queue, enqueue, flush, count: queue.length };
}
