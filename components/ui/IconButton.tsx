"use client";

import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/utils/classNames";

type IconButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  label: string;
  children: ReactNode;
  active?: boolean;
};

export function IconButton({
  label,
  children,
  active,
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      aria-label={label}
      title={label}
      type={type}
      className={cn("icon-button tap-target", active && "icon-button--active", className)}
      {...props}
    >
      {children}
    </motion.button>
  );
}
