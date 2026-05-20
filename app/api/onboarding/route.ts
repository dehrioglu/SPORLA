import { NextResponse } from "next/server";
import { requireAuthContext } from "@/services/authContext";
import { saveOnboardingProfile } from "@/services/onboardingRepository";
import type { OnboardingProfileInput } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let auth;

  try {
    auth = await requireAuthContext(request);
  } catch {
    return NextResponse.json({ message: "Oturum gerekli." }, { status: 401 });
  }

  const body = (await request.json()) as Partial<OnboardingProfileInput>;

  if (!body.city || !body.goal || !body.level || !Array.isArray(body.sports)) {
    return NextResponse.json({ message: "Onboarding verisi eksik." }, { status: 400 });
  }

  const user = await saveOnboardingProfile({
    userId: auth.userId,
    city: body.city,
    goal: body.goal,
    level: body.level,
    sports: body.sports,
    heightCm: body.heightCm,
    weightKg: body.weightKg
  });

  return NextResponse.json({ user });
}
