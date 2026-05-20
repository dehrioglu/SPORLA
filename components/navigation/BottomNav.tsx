"use client";

import { motion } from "framer-motion";
import { CalendarDays, Compass, Home, Plus, UserRound } from "lucide-react";
import type { AppTab, NavItem } from "@/types";
import { cn } from "@/utils/classNames";

const navItems: NavItem[] = [
  { id: "feed", label: "Akis", icon: Home },
  { id: "discover", label: "Kesfet", icon: Compass },
  { id: "create", label: "Olustur", icon: Plus },
  { id: "calendar", label: "Takvim", icon: CalendarDays },
  { id: "profile", label: "Profil", icon: UserRound }
];

type BottomNavProps = {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
};

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Alt navigasyon">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            className={cn("bottom-nav__item", active && "bottom-nav__item--active")}
            onClick={() => onChange(item.id)}
            onPointerDown={() => onChange(item.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                onChange(item.id);
              }
            }}
          >
            <motion.span
              animate={{
                y: active ? -6 : 0,
                scale: active ? 1.08 : 1
              }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="bottom-nav__icon"
            >
              <Icon size={21} strokeWidth={active ? 2.8 : 2.2} />
            </motion.span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
