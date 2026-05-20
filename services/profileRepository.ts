import { currentUser } from "@/constants/mockData";
import { mapProfile } from "@/services/postMapper";
import { getSupabaseServerClient } from "@/services/supabaseAdmin";
import type { DatabaseProfile } from "@/types/database";
import type { UserProfile } from "@/types";

export type ProfileLookupResult = {
  user: UserProfile | null;
  needsOnboarding: boolean;
  source: "supabase" | "local";
};

export async function getProfileById(userId: string): Promise<ProfileLookupResult> {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return {
      user: currentUser,
      needsOnboarding: false,
      source: "local"
    };
  }

  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: data ? mapProfile(data as DatabaseProfile) : null,
    needsOnboarding: !data,
    source: "supabase"
  };
}
