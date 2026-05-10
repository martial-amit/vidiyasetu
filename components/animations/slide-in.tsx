"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";
import * as React from "react";

type Direction = "up" | "down" | "left" | "right";

interface SlideInProps extends Omit<HTMLMotionProps<"div">, "variants" | "initial" | "animate"> {
  from?: Direction;
  distance?: number;
  delay?: number;
  duration?: number;
  once?: boolean;
}

export function SlideIn({
  children,
  from = "up",
  distance = 40,
  delay = 0,
  duration = 0.7,
  once = true,
  className,
  ...rest
}: SlideInProps) {
  const offset =
    from === "up"
      ? { y: distance, x: 0 }
      : from === "down"
      ? { y: -distance, x: 0 }
      : from === "left"
      ? { x: distance, y: 0 }
      : { x: -distance, y: 0 };

  const variants: Variants = {
    hidden: { opacity: 0, ...offset },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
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
