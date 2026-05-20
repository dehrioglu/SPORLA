"use client";

import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/utils/classNames";

type GlowButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children: ReactNode;
  icon?: ReactNode;
  variant?: "primary" | "ghost" | "danger";
};

export function GlowButton({
  className,
  children,
  icon,
  variant = "primary",
  type = "button",
  ...props
}: GlowButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -1 }}
      className={cn("glow-button", `glow-button--${variant}`, className)}
      type={type}
      {...props}
    >
      {icon ? <span className="glow-button__icon">{icon}</span> : null}
      <span>{children}</span>
    </motion.button>
  );
}
