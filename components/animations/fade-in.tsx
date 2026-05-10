"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";
import * as React from "react";

interface FadeInProps extends Omit<HTMLMotionProps<"div">, "variants" | "initial" | "animate"> {
  delay?: number;
  duration?: number;
  y?: number;
  once?: boolean;
  inView?: boolean;
  as?: keyof typeof motion;
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.6,
  y = 16,
  once = true,
  inView = true,
  className,
  ...rest
}: FadeInProps) {
  const variants: Variants = {
    hidden: { opacity: 0, y, filter: "blur(6px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration, ease: [0.16, 1, 0.3, 1], delay },
    },
  };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      {...(inView
        ? { whileInView: "show", viewport: { once, margin: "-10% 0px -10% 0px" } }
        : { animate: "show" })}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
