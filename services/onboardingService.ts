import { apiClient } from "@/services/apiClient";
import type { OnboardingProfileInput, UserProfile } from "@/types";

export async function persistOnboarding(input: OnboardingProfileInput) {
  return apiClient<{ user: UserProfile }>("/onboarding", {
    method: "POST",
    body: JSON.stringify(input)
  });
}
