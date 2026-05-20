import { currentUser } from "@/constants/mockData";
import type { DatabaseComment, DatabasePost, DatabaseProfile, JsonValue } from "@/types/database";
import type { Badge, FeedPost, PostComment, ProfileStats, UserProfile, WorkoutMeta } from "@/types";

const defaultStats: ProfileStats = {
  streak: 0,
  weeklyWorkouts: 0,
  calories: 0,
  kilometers: 0,
  followers: 0,
  following: 0
};

function isRecord(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseStats(value: JsonValue): ProfileStats {
  if (!isRecord(value)) {
    return defaultStats;
  }

  return {
    streak: Number(value.streak ?? 0),
    weeklyWorkouts: Number(value.weeklyWorkouts ?? 0),
    calories: Number(value.calories ?? 0),
    kilometers: Number(value.kilometers ?? 0),
    followers: Number(value.followers ?? 0),
    following: Number(value.following ?? 0)
  };
}

function parseBadges(value: JsonValue[]): Badge[] {
  return value
    .filter(isRecord)
    .map((badge) => ({
      id: String(badge.id ?? crypto.randomUUID()),
      title: String(badge.title ?? "SPORLA Rozeti"),
      tone:
        badge.tone === "cyan" || badge.tone === "volt" || badge.tone === "violet"
          ? badge.tone
          : "orange"
    }));
}

function parseWorkout(value: JsonValue): WorkoutMeta {
  if (!isRecord(value)) {
    return {
      type: "Fitness"
    };
  }

  return {
    type: typeof value.type === "string" ? (value.type as WorkoutMeta["type"]) : "Fitness",
    distance: typeof value.distance === "string" ? value.distance : undefined,
    pace: typeof value.pace === "string" ? value.pace : undefined,
    duration: typeof value.duration === "string" ? value.duration : undefined,
    calories: typeof value.calories === "number" ? value.calories : undefined,
    pr: typeof value.pr === "string" ? value.pr : undefined
  };
}

export function mapProfile(profile: DatabaseProfile | null | undefined): UserProfile {
  if (!profile) {
    return currentUser;
  }

  return {
    id: profile.id,
    name: profile.name,
    username: profile.username,
    city: profile.city,
    avatar: profile.avatar_url,
    cover: profile.cover_url,
    bio: profile.bio,
    verified: profile.verified,
    online: profile.online,
    premium: profile.premium,
    level: profile.level,
    xp: profile.xp,
    nextLevelXp: profile.next_level_xp,
    rank: profile.rank,
    trustScore: profile.trust_score,
    aura: profile.aura,
    sports: profile.sports,
    badges: parseBadges(profile.badges),
    stats: parseStats(profile.stats)
  };
}

export function mapPost(post: DatabasePost): FeedPost {
  return {
    id: post.id,
    user: mapProfile(post.author),
    caption: post.caption,
    mediaUrl: post.media_url,
    mediaType: post.media_type,
    createdAt: new Intl.RelativeTimeFormat("tr-TR", {
      numeric: "auto"
    }).format(
      Math.max(-30, Math.round((new Date(post.created_at).getTime() - Date.now()) / 60000)),
      "minute"
    ),
    workout: parseWorkout(post.workout),
    likes: post.likes_count,
    comments: post.comments_count,
    shares: post.shares_count,
    saved: Boolean(post.saved_by_me),
    liked: Boolean(post.liked_by_me),
    tags: post.tags
  };
}

export function mapComment(comment: DatabaseComment): PostComment {
  return {
    id: comment.id,
    postId: comment.post_id,
    author: mapProfile(comment.author),
    body: comment.body,
    createdAt: new Intl.RelativeTimeFormat("tr-TR", {
      numeric: "auto"
    }).format(
      Math.max(-30, Math.round((new Date(comment.created_at).getTime() - Date.now()) / 60000)),
      "minute"
    )
  };
}
