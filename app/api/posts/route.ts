import { NextResponse } from "next/server";
import { getOptionalAuthContext, requireAuthContext } from "@/services/authContext";
import { createPost, listPosts } from "@/services/postsRepository";
import type { CreatePostInput } from "@/types";

export const dynamic = "force-dynamic";

function isCreatePostInput(value: Partial<CreatePostInput>): value is CreatePostInput {
  return Boolean(
    value.authorId &&
      value.caption &&
      value.mediaUrl &&
      value.mediaType &&
      value.workout &&
      Array.isArray(value.tags)
  );
}

export async function GET(request: Request) {
  const auth = await getOptionalAuthContext(request);
  const result = await listPosts(auth?.userId);
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  let auth;

  try {
    auth = await requireAuthContext(request);
  } catch {
    return NextResponse.json({ message: "Oturum gerekli." }, { status: 401 });
  }

  const body = (await request.json()) as Partial<CreatePostInput>;

  if (!isCreatePostInput(body)) {
    return NextResponse.json({ message: "Post verisi eksik." }, { status: 400 });
  }

  if (body.caption.trim().length < 3) {
    return NextResponse.json({ message: "Aciklama en az 3 karakter olmali." }, { status: 400 });
  }

  const result = await createPost({
    ...body,
    authorId: auth.userId,
    caption: body.caption.trim(),
    tags: body.tags.map((tag) => tag.trim()).filter(Boolean)
  });

  return NextResponse.json(result, { status: 201 });
}
