import { NextResponse } from "next/server";
import { requireAuthContext } from "@/services/authContext";
import { toggleFollowUser } from "@/services/postsRepository";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    userId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  let auth;

  try {
    auth = await requireAuthContext(request);
  } catch {
    return NextResponse.json({ message: "Oturum gerekli." }, { status: 401 });
  }

  const { userId } = await context.params;
  const result = await toggleFollowUser(userId, auth.userId);

  return NextResponse.json(result);
}
