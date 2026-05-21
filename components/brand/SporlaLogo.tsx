"use client";

import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/utils/classNames";

type SporlaMarkProps = ComponentPropsWithoutRef<"span"> & {
  size?: "sm" | "md" | "lg" | "xl";
};

export function SporlaMark({ className, size = "md", ...props }: SporlaMarkProps) {
  return (
    <span className={cn("sporla-mark", `sporla-mark--${size}`, className)} {...props}>
      <svg viewBox="0 0 512 512" role="img" aria-label="SPORLA logo">
        <rect className="sporla-mark__tile" x="36" y="36" width="440" height="440" rx="104" />
        <rect className="sporla-mark__rim" x="46" y="46" width="420" height="420" rx="96" />
        <path
          className="sporla-mark__glow"
          d="M156 184 226 108h118l68 72-34 40-60-64h-78l-35 26 127 134-58 72H154l-58-72 34-39 60 62h66l35-25L164 190z"
        />
        <path
          className="sporla-mark__glyph"
          d="M156 184 226 108h118l68 72-34 40-60-64h-78l-35 26 127 134-58 72H154l-58-72 34-39 60 62h66l35-25L164 190z"
        />
        <path className="sporla-mark__slash" d="M160 184 226 108h118l34 36" />
        <path className="sporla-mark__spark" d="M143 306 194 359h72" />
      </svg>
    </span>
  );
}

export function SporlaWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("sporla-wordmark", className)}>
      <SporlaMark size="sm" />
      <strong>SPORLA</strong>
    </span>
  );
}
