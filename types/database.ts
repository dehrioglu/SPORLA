import type { Sport, SportRank } from "@/types";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type DatabaseProfile = {
  id: string;
  name: string;
  username: string;
  city: string;
  avatar_url: string;
  cover_url: string;
  bio: string;
  verified: boolean;
  online: boolean;
  premium: boolean;
  level: number;
  xp: number;
  next_level_xp: number;
  rank: SportRank;
  trust_score: number;
  aura: string;
  sports: Sport[];
  badges: JsonValue[];
  stats: JsonValue;
  created_at: string;
  updated_at: string;
};

export type DatabasePost = {
  id: string;
  author_id: string;
  caption: string;
  media_url: string;
  media_type: "image" | "video";
  workout: JsonValue;
  tags: string[];
  likes_count: number;
  comments_count: number;
  shares_count: number;
  created_at: string;
  author?: DatabaseProfile;
  liked_by_me?: boolean;
  saved_by_me?: boolean;
};

export type DatabaseComment = {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author?: DatabaseProfile;
};
