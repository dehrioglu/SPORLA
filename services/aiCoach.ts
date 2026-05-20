import type { AiMessage, UserProfile } from "@/types";

export type CoachContext = {
  user: UserProfile;
  recentSleepScore?: number;
  weeklyLoad?: number;
  streakRisk?: boolean;
};

export async function generateCoachReply(input: string, context: CoachContext): Promise<AiMessage> {
  const trimmed = input.trim().toLocaleLowerCase("tr-TR");
  const recoveryHint =
    context.recentSleepScore && context.recentSleepScore < 70
      ? " Uyku skorun dusuk oldugu icin bugun toparlanmayi one aliyorum."
      : "";

  let text = `Bugun ${context.user.rank} seviyene uygun 35 dk kontrollu antrenman oneriyorum.${recoveryHint}`;

  if (trimmed.includes("diyet") || trimmed.includes("protein")) {
    text =
      "Protein hedefini ogunlere bol: kahvalti 30g, antrenman sonrasi 35g, aksam 40g. Su hedefini de 2.5L altina dusurme.";
  }

  if (trimmed.includes("bacak") || trimmed.includes("leg")) {
    text =
      "Bacak icin 4 blok: squat 4x6, Romanian deadlift 3x8, lunge 3x10, calf raise 4x12. Sonuna 8 dk mobilite ekle.";
  }

  return {
    id: crypto.randomUUID(),
    role: "assistant",
    text,
    createdAt: new Intl.DateTimeFormat("tr-TR", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date())
  };
}
