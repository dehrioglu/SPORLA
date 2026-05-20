import { theme } from "@/constants/theme";
import type { SportRank } from "@/types";

export function getRankGradient(rank: SportRank) {
  return theme.ranks[rank].gradient;
}

export function getXpProgress(xp: number, nextLevelXp: number) {
  if (nextLevelXp <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((xp / nextLevelXp) * 100));
}

export function formatCompact(value: number) {
  return new Intl.NumberFormat("tr-TR", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}
