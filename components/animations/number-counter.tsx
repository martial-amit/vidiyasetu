"use client";

import * as React from "react";
import { animate, useInView, useMotionValue, useTransform, motion } from "framer-motion";

interface NumberCounterProps {
  from?: number;
  to: number;
  duration?: number;
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
  className?: string;
  once?: boolean;
}

export function NumberCounter({
  from = 0,
  to,
  duration = 1.6,
  format,
  prefix,
  suffix,
  className,
  once = true,
}: NumberCounterProps) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once, margin: "-15% 0px -15% 0px" });

  const count = useMotionValue(from);
  const rounded = useTransform(count, (latest) =>
    format ? format(latest) : Math.round(latest).toLocaleString("en-IN")
  );

  React.useEffect(() => {
    if (!inView) return;
    const controls = animate(count, to, { duration, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, count, to, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      <motion.span>{rounded}</motion.span>
      {suffix}
    </span>
  );
}
