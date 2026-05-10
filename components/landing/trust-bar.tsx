"use client";

import * as React from "react";
import { motion } from "framer-motion";

const boards = ["CBSE", "ICSE", "State Board", "Cambridge", "NIOS", "IB"];

export function TrustBar() {
  return (
    <div className="space-y-5 text-center">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground"
      >
        Bharat ke 200+ schools ka bharosa — every board, every district
      </motion.p>

      <div className="relative overflow-hidden mask-fade-x">
        <motion.div
          className="flex w-max gap-12 sm:gap-16"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, ease: "linear", repeat: Infinity }}
        >
          {[...boards, ...boards, ...boards].map((b, i) => (
            <span
              key={`${b}-${i}`}
              className="select-none whitespace-nowrap text-2xl font-semibold tracking-tight text-muted-foreground/60 sm:text-3xl"
            >
              {b}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
