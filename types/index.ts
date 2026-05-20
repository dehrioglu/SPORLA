import type { LucideIcon } from "lucide-react";

export type SportRank = "Rookie" | "Active" | "Athlete" | "Warrior" | "Elite" | "Legend";

export type Sport =
  | "Koşu"
  | "Fitness"
  | "Basketbol"
  | "Bisiklet"
  | "Pilates"
  | "Halı Saha"
  | "CrossFit"
  | "Yoga";

export type UserProfile = {
  id: string;
  name: string;
  username: string;
  city: string;
  avatar: string;
  cover: string;
  bio: string;
  verified: boolean;
  online: boolean;
  premium: boolean;
  level: number;
  xp: number;
  nextLevelXp: number;
  rank: SportRank;
  trustScore: number;
  aura: string;
  sports: Sport[];
  badges: Badge[];
  athleteStats?: AthleteStat[];
  stats: ProfileStats;
  followedByMe?: boolean;
};

export type Badge = {
  id: string;
  title: string;
  tone: "orange" | "cyan" | "volt" | "violet";
};

export type AthleteStatKey =
  | "strength"
  | "endurance"
  | "speed"
  | "mobility"
  | "discipline"
  | "conditioning";

export type AthleteStat = {
  key: AthleteStatKey;
  label: string;
  value: number;
  max: number;
  tone: "orange" | "cyan" | "volt" | "violet" | "red";
};

export type ProfileStats = {
  streak: number;
  weeklyWorkouts: number;
  calories: number;
  kilometers: number;
  followers: number;
  following: number;
};

export type WorkoutMeta = {
  type: Sport;
  distance?: string;
  pace?: string;
  duration?: string;
  calories?: number;
  pr?: string;
};

export type FeedPost = {
  id: string;
  user: UserProfile;
  caption: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  createdAt: string;
  workout: WorkoutMeta;
  likes: number;
  comments: number;
  shares: number;
  saved: boolean;
  liked: boolean;
  tags: string[];
};

export type CreatePostInput = {
  authorId: string;
  caption: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  workout: WorkoutMeta;
  tags: string[];
};

export type OnboardingProfileInput = {
  userId: string;
  sports: Sport[];
  goal: string;
  city: string;
  level: SportRank;
  heightCm?: number;
  weightKg?: number;
};

export type FeedResponse = {
  posts: FeedPost[];
  source: "supabase" | "local";
};

export type PostComment = {
  id: string;
  postId: string;
  author: UserProfile;
  body: string;
  createdAt: string;
};

export type CommentsResponse = {
  comments: PostComment[];
  source: "supabase" | "local";
};

export type Quest = {
  id: string;
  title: string;
  description: string;
  category: "Guc" | "Dayaniklilik" | "Hiz" | "Mobilite" | "Disiplin" | "Kondisyon";
  duration: string;
  statKey: AthleteStatKey;
  statGain: number;
  aiReason: string;
  progress: number;
  target: number;
  rewardXp: number;
  rewardCoin: number;
  completed: boolean;
};

export type RewardFlash = {
  id: string;
  title: string;
  description: string;
  xp: number;
  coin: number;
  statLabel: string;
  statGain: number;
};

export type NotificationAction =
  | "ai"
  | "calendar"
  | "discover"
  | "dm"
  | "event"
  | "feed"
  | "premium"
  | "profile";

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  unread: boolean;
  tone: "orange" | "cyan" | "volt" | "violet" | "danger";
  action: NotificationAction;
  eventId?: string;
  userId?: string;
};

export type AiMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  createdAt: string;
};

export type EventItem = {
  id: string;
  title: string;
  sport: Sport;
  city: string;
  district: string;
  venue: string;
  address: string;
  distanceKm: number;
  date: string;
  time: string;
  level: SportRank;
  limit: number;
  joined: number;
  matchRate: number;
  description: string;
  tags: string[];
  xpReward: number;
  joinedByMe?: boolean;
  organizer: UserProfile;
  participants: UserProfile[];
};

export type Community = {
  id: string;
  name: string;
  city: string;
  members: number;
  score: number;
  weeklyRank: number;
  sports: Sport[];
};

export type NavItem = {
  id: AppTab;
  label: string;
  icon: LucideIcon;
};

export type AppTab = "feed" | "discover" | "create" | "calendar" | "profile";

export type HomeMode = "feed" | "ai";

export type AuthMode = "login" | "register" | "reset" | "onboarding";

export type DirectMessage = {
  id: string;
  role: "me" | "them" | "system";
  text: string;
  createdAt: string;
};

export type DirectThread = {
  id: string;
  recipient: UserProfile;
  context?: string;
  messages: DirectMessage[];
};
