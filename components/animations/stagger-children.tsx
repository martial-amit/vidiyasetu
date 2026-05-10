"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";
import * as React from "react";

interface StaggerProps extends Omit<HTMLMotionProps<"div">, "variants" | "initial" | "animate"> {
  staggerDelay?: number;
  childDelay?: number;
  once?: boolean;
}

export function StaggerChildren({
  children,
  staggerDelay = 0.08,
  childDelay = 0,
  once = true,
  className,
  ...rest
}: StaggerProps) {
  const variants: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: childDelay,
      },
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

interface StaggerItemProps extends Omit<HTMLMotionProps<"div">, "variants"> {
  y?: number;
}

export function StaggerItem({ children, y = 18, className, ...rest }: StaggerItemProps) {
  const variants: Variants = {
    hidden: { opacity: 0, y },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <motion.div className={className} variants={variants} {...rest}>
      {children}
    </motion.div>
  );
}
