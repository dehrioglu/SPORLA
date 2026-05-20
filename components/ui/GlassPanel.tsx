import type { HTMLAttributes } from "react";
import { cn } from "@/utils/classNames";

type GlassPanelProps = HTMLAttributes<HTMLDivElement> & {
  tone?: "default" | "orange" | "cyan";
};

export function GlassPanel({ className, tone = "default", ...props }: GlassPanelProps) {
  return <div className={cn("glass-panel", `glass-panel--${tone}`, className)} {...props} />;
}
