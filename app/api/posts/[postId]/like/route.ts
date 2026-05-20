import { NextResponse } from "next/server";
import { requireAuthContext } from "@/services/authContext";
import { togglePostLike } from "@/services/postsRepository";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    postId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  let auth;

  try {
    auth = await requireAuthContext(request);
  } catch {
    return NextResponse.json({ message: "Oturum gerekli." }, { status: 401 });
  }

  const { postId } = await context.params;

  const result = await togglePostLike(postId, auth.userId);
  return NextResponse.json(result);
}
