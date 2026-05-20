import { NextResponse } from "next/server";
import { getOptionalAuthContext, requireAuthContext } from "@/services/authContext";
import { createPostComment, listPostComments } from "@/services/postsRepository";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    postId: string;
  }>;
};

export async function GET(request: Request, context: RouteContext) {
  await getOptionalAuthContext(request);
  const { postId } = await context.params;
  const result = await listPostComments(postId);

  return NextResponse.json(result);
}

export async function POST(request: Request, context: RouteContext) {
  let auth;

  try {
    auth = await requireAuthContext(request);
  } catch {
    return NextResponse.json({ message: "Oturum gerekli." }, { status: 401 });
  }

  const { postId } = await context.params;
  const body = (await request.json()) as { body?: string };
  const commentBody = body.body?.trim();

  if (!commentBody || commentBody.length < 2) {
    return NextResponse.json({ message: "Yorum en az 2 karakter olmali." }, { status: 400 });
  }

  if (commentBody.length > 1000) {
    return NextResponse.json({ message: "Yorum 1000 karakteri gecemez." }, { status: 400 });
  }

  const result = await createPostComment(postId, auth.userId, commentBody);
  return NextResponse.json(result, { status: 201 });
}
