import type { AthleteStat, AthleteStatKey } from "@/types";

export const defaultAthleteStats: AthleteStat[] = [
  { key: "strength", label: "Guc", value: 72, max: 100, tone: "orange" },
  { key: "endurance", label: "Dayaniklilik", value: 81, max: 100, tone: "cyan" },
  { key: "speed", label: "Hiz", value: 66, max: 100, tone: "volt" },
  { key: "mobility", label: "Mobilite", value: 58, max: 100, tone: "violet" },
  { key: "discipline", label: "Disiplin", value: 89, max: 100, tone: "orange" },
  { key: "conditioning", label: "Kondisyon", value: 74, max: 100, tone: "cyan" }
];

export function resolveAthleteStats(stats?: AthleteStat[]) {
  if (!stats?.length) {
    return defaultAthleteStats;
  }

  return stats;
}

export function improveAthleteStats(
  stats: AthleteStat[] | undefined,
  key: AthleteStatKey,
  gain: number
) {
  return resolveAthleteStats(stats).map((stat) =>
    stat.key === key ? { ...stat, value: Math.min(stat.max, stat.value + gain) } : stat
  );
}

export function getStatLabel(stats: AthleteStat[] | undefined, key: AthleteStatKey) {
  return resolveAthleteStats(stats).find((stat) => stat.key === key)?.label ?? "Sporcu puani";
}

export function getReadinessScore(stats?: AthleteStat[]) {
  const resolvedStats = resolveAthleteStats(stats);
  const total = resolvedStats.reduce((sum, stat) => sum + stat.value, 0);

  return Math.round(total / resolvedStats.length);
}
