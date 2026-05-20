import { NextResponse } from "next/server";
import { getOptionalAuthContext } from "@/services/authContext";
import { getProfileById } from "@/services/profileRepository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getOptionalAuthContext(request);

  if (!auth) {
    return NextResponse.json({ user: null, needsOnboarding: true, source: "supabase" }, { status: 401 });
  }

  const profile = await getProfileById(auth.userId);

  return NextResponse.json({
    ...profile,
    authUserId: auth.userId,
    email: auth.email
  });
}
