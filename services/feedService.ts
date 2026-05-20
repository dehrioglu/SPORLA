import { apiClient } from "@/services/apiClient";
import type { CommentsResponse, CreatePostInput, FeedPost, FeedResponse, PostComment, UserProfile } from "@/types";

export async function fetchFeed() {
  return apiClient<FeedResponse>("/posts", {
    cache: "no-store"
  });
}

export async function publishPost(input: CreatePostInput) {
  return apiClient<{ post: FeedPost; source: "supabase" | "local" }>("/posts", {
    method: "POST",
    body: JSON.stringify(input)
  });
}

export async function likePost(postId: string, userId: string) {
  return apiClient<{ post: FeedPost; source: "supabase" | "local" }>(`/posts/${postId}/like`, {
    method: "POST",
    body: JSON.stringify({ userId })
  });
}

export async function savePost(postId: string) {
  return apiClient<{ post: FeedPost; source: "supabase" | "local" }>(`/posts/${postId}/save`, {
    method: "POST",
    body: JSON.stringify({})
  });
}

export async function fetchPostComments(postId: string) {
  return apiClient<CommentsResponse>(`/posts/${postId}/comments`, {
    cache: "no-store"
  });
}

export async function publishComment(postId: string, body: string) {
  return apiClient<{ comment: PostComment; post: FeedPost | null; source: "supabase" | "local" }>(
    `/posts/${postId}/comments`,
    {
      method: "POST",
      body: JSON.stringify({ body })
    }
  );
}

export async function followUser(userId: string) {
  return apiClient<{ user: UserProfile; following: boolean; source: "supabase" | "local" }>(
    `/users/${userId}/follow`,
    {
      method: "POST",
      body: JSON.stringify({})
    }
  );
}
