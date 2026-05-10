"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";
import * as React from "react";

interface ScaleInProps extends Omit<HTMLMotionProps<"div">, "variants" | "initial" | "animate"> {
  delay?: number;
  duration?: number;
  initialScale?: number;
  once?: boolean;
}

export function ScaleIn({
  children,
  delay = 0,
  duration = 0.6,
  initialScale = 0.92,
  once = true,
  className,
  ...rest
}: ScaleInProps) {
  const variants: Variants = {
    hidden: { opacity: 0, scale: initialScale },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration, ease: [0.16, 1, 0.3, 1], delay },
    },
  };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-10% 0px -10% 0px" }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
