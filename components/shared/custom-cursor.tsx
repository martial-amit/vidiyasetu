"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useMounted } from "@/hooks/use-mounted";

/**
 * Premium dual-ring custom cursor — desktop only. Hides on touch devices and
 * when the user prefers reduced motion. Grows on interactive elements.
 */
export function CustomCursor() {
  const mounted = useMounted();
  const isDesktop = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const enabled = mounted && isDesktop && !reduced;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const dotX = useSpring(x, { stiffness: 900, damping: 50, mass: 0.4 });
  const dotY = useSpring(y, { stiffness: 900, damping: 50, mass: 0.4 });
  const ringX = useSpring(x, { stiffness: 200, damping: 22, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 200, damping: 22, mass: 0.6 });

  const [hovering, setHovering] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("cursor-active");

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = !!target.closest(
        'a, button, [role="button"], input, textarea, select, label, [data-cursor="hover"]'
      );
      setHovering(interactive);
    };
    const onLeave = () => setHidden(true);
    const onEnter = () => setHidden(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.documentElement.classList.remove("cursor-active");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        aria-hidden
        style={{
          translateX: dotX,
          translateY: dotY,
          opacity: hidden ? 0 : 1,
        }}
        animate={{ scale: hovering ? 0 : 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-foreground mix-blend-difference"
      />
      <motion.div
        aria-hidden
        style={{
          translateX: ringX,
          translateY: ringY,
          opacity: hidden ? 0 : 1,
        }}
        animate={{
          scale: hovering ? 1.6 : 1,
          backgroundColor: hovering ? "rgba(37, 99, 235, 0.15)" : "rgba(37, 99, 235, 0)",
          borderColor: hovering ? "rgba(37, 99, 235, 0.6)" : "rgba(15, 23, 42, 0.5)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full border-[1.5px] mix-blend-difference"
      />
    </>
  );
}
