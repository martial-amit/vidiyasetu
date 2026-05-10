"use client";

import { motion } from "framer-motion";
import { ADMISSION_STAGES, type AdmissionApplicationDTO } from "@/lib/admissions-store";

export function StatusTimeline({
  history,
  primary,
}: {
  history: AdmissionApplicationDTO["history"];
  primary: string;
}) {
  return (
    <ol className="mt-6 space-y-4">
      {history.map((h, i) => {
        const stage = ADMISSION_STAGES.find((s) => s.code === h.stage)!;
        return (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="relative flex gap-4 pl-2"
          >
            <span
              className="mt-1.5 size-3 shrink-0 rounded-full ring-4 ring-background"
              style={{ backgroundColor: primary }}
            />
            {i < history.length - 1 && (
              <span
                className="absolute left-[14px] top-4 h-full w-px"
                style={{ backgroundColor: `${primary}33` }}
              />
            )}
            <div className="flex-1 pb-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold">{stage.label}</span>
                <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                  {new Date(h.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              </div>
              {h.note && <p className="mt-0.5 text-xs text-muted-foreground">{h.note}</p>}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
