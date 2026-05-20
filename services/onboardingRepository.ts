import { currentUser } from "@/constants/mockData";
import { getSupabaseServerClient } from "@/services/supabaseAdmin";
import type { OnboardingProfileInput, UserProfile } from "@/types";

export async function saveOnboardingProfile(input: OnboardingProfileInput): Promise<UserProfile> {
  const user: UserProfile = {
    ...currentUser,
    id: input.userId,
    city: input.city,
    sports: input.sports,
    rank: input.level,
    aura: `${input.goal} hedefinde ${input.level} profil`
  };

  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return user;
  }

  await supabase.from("profiles").upsert({
    id: input.userId,
    name: user.name,
    username: user.username,
    city: input.city,
    avatar_url: user.avatar,
    cover_url: user.cover,
    bio: user.bio,
    verified: user.verified,
    online: true,
    premium: user.premium,
    level: user.level,
    xp: user.xp,
    next_level_xp: user.nextLevelXp,
    rank: input.level,
    trust_score: user.trustScore,
    aura: user.aura,
    sports: input.sports,
    badges: user.badges,
    stats: user.stats,
    onboarding: input
  });

  return user;
}
