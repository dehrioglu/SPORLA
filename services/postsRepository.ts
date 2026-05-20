import { feedPosts, users } from "@/constants/mockData";
import { getSupabaseServerClient } from "@/services/supabaseAdmin";
import { mapComment, mapPost, mapProfile } from "@/services/postMapper";
import type { CreatePostInput, FeedPost, PostComment, UserProfile } from "@/types";
import type { DatabaseComment, DatabasePost, DatabaseProfile } from "@/types/database";

type LocalStore = {
  posts: FeedPost[];
  comments: Record<string, PostComment[]>;
  follows: Set<string>;
};

const globalStore = globalThis as typeof globalThis & {
  __sporlaLocalStore?: LocalStore;
};

function getLocalStore() {
  if (!globalStore.__sporlaLocalStore) {
    globalStore.__sporlaLocalStore = {
      posts: [...feedPosts],
      comments: {
        "post-1": [
          {
            id: "comment-1",
            postId: "post-1",
            author: users[1],
            body: "Tempo cok temiz. Haftaya ayni parkurda ben de geliyorum.",
            createdAt: "8 dk"
          },
          {
            id: "comment-2",
            postId: "post-1",
            author: users[2],
            body: "PR kilidi acilmis. Recovery'yi atlama.",
            createdAt: "3 dk"
          }
        ],
        "post-2": [
          {
            id: "comment-3",
            postId: "post-2",
            author: users[0],
            body: "115 gelir. Son sette bar hizi iyi gorunuyor.",
            createdAt: "12 dk"
          }
        ]
      },
      follows: new Set<string>()
    };
  }

  globalStore.__sporlaLocalStore.comments ??= {};
  globalStore.__sporlaLocalStore.follows ??= new Set<string>();

  return globalStore.__sporlaLocalStore;
}

function setLocalPost(post: FeedPost) {
  const store = getLocalStore();
  store.posts = store.posts.map((item) => (item.id === post.id ? post : item));
}

function getAuthor(authorId: string) {
  return users.find((user) => user.id === authorId) ?? users[0];
}

function createLocalPost(input: CreatePostInput): FeedPost {
  const post: FeedPost = {
    id: `local-${crypto.randomUUID()}`,
    user: getAuthor(input.authorId),
    caption: input.caption,
    mediaUrl: input.mediaUrl,
    mediaType: input.mediaType,
    createdAt: "simdi",
    workout: input.workout,
    likes: 0,
    comments: 0,
    shares: 0,
    saved: false,
    liked: false,
    tags: input.tags
  };

  getLocalStore().posts = [post, ...getLocalStore().posts];
  return post;
}

export async function listPosts(viewerId?: string) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return {
      posts: getLocalStore().posts,
      source: "local" as const
    };
  }

  const { data, error } = await supabase
    .from("posts")
    .select("*, author:profiles(*)")
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    return {
      posts: getLocalStore().posts,
      source: "local" as const
    };
  }

  const posts = data as DatabasePost[];
  const postIds = posts.map((post) => post.id);

  if (viewerId && postIds.length) {
    const [{ data: likes }, { data: saves }] = await Promise.all([
      supabase.from("post_likes").select("post_id").eq("user_id", viewerId).in("post_id", postIds),
      supabase.from("post_saves").select("post_id").eq("user_id", viewerId).in("post_id", postIds)
    ]);
    const likedIds = new Set((likes ?? []).map((like) => like.post_id as string));
    const savedIds = new Set((saves ?? []).map((save) => save.post_id as string));

    posts.forEach((post) => {
      post.liked_by_me = likedIds.has(post.id);
      post.saved_by_me = savedIds.has(post.id);
    });
  }

  return {
    posts: posts.map(mapPost),
    source: "supabase" as const
  };
}

export async function createPost(input: CreatePostInput) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return {
      post: createLocalPost(input),
      source: "local" as const
    };
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      author_id: input.authorId,
      caption: input.caption,
      media_url: input.mediaUrl,
      media_type: input.mediaType,
      workout: input.workout,
      tags: input.tags
    })
    .select("*, author:profiles(*)")
    .single();

  if (error || !data) {
    return {
      post: createLocalPost(input),
      source: "local" as const
    };
  }

  return {
    post: mapPost(data as DatabasePost),
    source: "supabase" as const
  };
}

export async function togglePostLike(postId: string, userId: string) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    const store = getLocalStore();
    const post = store.posts.find((item) => item.id === postId);

    if (!post) {
      throw new Error("Post bulunamadi.");
    }

    const updatedPost = {
      ...post,
      liked: !post.liked,
      likes: post.liked ? Math.max(post.likes - 1, 0) : post.likes + 1
    };

    store.posts = store.posts.map((item) => (item.id === postId ? updatedPost : item));

    return {
      post: updatedPost,
      source: "local" as const
    };
  }

  const { data: existingLike } = await supabase
    .from("post_likes")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existingLike) {
    await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId);
  } else {
    await supabase.from("post_likes").insert({
      post_id: postId,
      user_id: userId
    });
  }

  const { data, error } = await supabase
    .from("posts")
    .select("*, author:profiles(*)")
    .eq("id", postId)
    .single();

  if (error || !data) {
    throw new Error("Post guncellenemedi.");
  }

  return {
    post: {
      ...mapPost(data as DatabasePost),
      liked: !existingLike
    },
    source: "supabase" as const
  };
}

export async function togglePostSave(postId: string, userId: string) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    const store = getLocalStore();
    const post = store.posts.find((item) => item.id === postId);

    if (!post) {
      throw new Error("Post bulunamadi.");
    }

    const updatedPost = {
      ...post,
      saved: !post.saved
    };

    setLocalPost(updatedPost);

    return {
      post: updatedPost,
      source: "local" as const
    };
  }

  const { data: existingSave } = await supabase
    .from("post_saves")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existingSave) {
    await supabase.from("post_saves").delete().eq("post_id", postId).eq("user_id", userId);
  } else {
    await supabase.from("post_saves").insert({
      post_id: postId,
      user_id: userId
    });
  }

  const { data, error } = await supabase
    .from("posts")
    .select("*, author:profiles(*)")
    .eq("id", postId)
    .single();

  if (error || !data) {
    throw new Error("Post kaydedilemedi.");
  }

  return {
    post: {
      ...mapPost(data as DatabasePost),
      saved: !existingSave
    },
    source: "supabase" as const
  };
}

export async function listPostComments(postId: string) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return {
      comments: getLocalStore().comments[postId] ?? [],
      source: "local" as const
    };
  }

  const { data, error } = await supabase
    .from("comments")
    .select("*, author:profiles(*)")
    .eq("post_id", postId)
    .order("created_at", { ascending: true })
    .limit(80);

  if (error) {
    return {
      comments: getLocalStore().comments[postId] ?? [],
      source: "local" as const
    };
  }

  return {
    comments: (data as DatabaseComment[]).map(mapComment),
    source: "supabase" as const
  };
}

export async function createPostComment(postId: string, userId: string, body: string) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    const store = getLocalStore();
    const author = getAuthor(userId);
    const comment: PostComment = {
      id: `local-comment-${crypto.randomUUID()}`,
      postId,
      author,
      body,
      createdAt: "simdi"
    };
    const post = store.posts.find((item) => item.id === postId);

    store.comments[postId] = [...(store.comments[postId] ?? []), comment];

    if (post) {
      setLocalPost({
        ...post,
        comments: post.comments + 1
      });
    }

    return {
      comment,
      post: post ? { ...post, comments: post.comments + 1 } : null,
      source: "local" as const
    };
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      post_id: postId,
      author_id: userId,
      body
    })
    .select("*, author:profiles(*)")
    .single();

  if (error || !data) {
    throw new Error("Yorum eklenemedi.");
  }

  const { data: post } = await supabase
    .from("posts")
    .select("*, author:profiles(*)")
    .eq("id", postId)
    .single();

  return {
    comment: mapComment(data as DatabaseComment),
    post: post ? mapPost(post as DatabasePost) : null,
    source: "supabase" as const
  };
}

export async function toggleFollowUser(targetUserId: string, viewerId: string) {
  const supabase = getSupabaseServerClient();

  if (targetUserId === viewerId) {
    throw new Error("Kendi profilini takip edemezsin.");
  }

  if (!supabase) {
    const store = getLocalStore();
    const key = `${viewerId}:${targetUserId}`;
    const isFollowing = store.follows.has(key);
    const baseUser = getAuthor(targetUserId);
    const nextUser: UserProfile = {
      ...baseUser,
      followedByMe: !isFollowing,
      stats: {
        ...baseUser.stats,
        followers: isFollowing ? Math.max(baseUser.stats.followers - 1, 0) : baseUser.stats.followers + 1
      }
    };

    if (isFollowing) {
      store.follows.delete(key);
    } else {
      store.follows.add(key);
    }

    store.posts = store.posts.map((post) => (post.user.id === targetUserId ? { ...post, user: nextUser } : post));

    return {
      user: nextUser,
      following: !isFollowing,
      source: "local" as const
    };
  }

  const { data: existingFollow } = await supabase
    .from("follows")
    .select("following_id")
    .eq("follower_id", viewerId)
    .eq("following_id", targetUserId)
    .maybeSingle();

  if (existingFollow) {
    await supabase.from("follows").delete().eq("follower_id", viewerId).eq("following_id", targetUserId);
  } else {
    await supabase.from("follows").insert({
      follower_id: viewerId,
      following_id: targetUserId
    });
  }

  const { data, error } = await supabase.from("profiles").select("*").eq("id", targetUserId).single();

  if (error || !data) {
    throw new Error("Takip durumu guncellenemedi.");
  }

  return {
    user: {
      ...mapProfile(data as DatabaseProfile),
      followedByMe: !existingFollow
    },
    following: !existingFollow,
    source: "supabase" as const
  };
}
