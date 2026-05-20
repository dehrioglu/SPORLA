"use client";

import { create } from "zustand";
import {
  coachMessages,
  currentUser,
  dailyQuests,
  demoNotifications,
  feedPosts,
  nearbyEvents
} from "@/constants/mockData";
import { getCurrentAuthProfile, signOut } from "@/services/auth";
import {
  fetchFeed,
  fetchPostComments,
  followUser,
  likePost,
  publishComment,
  publishPost,
  savePost
} from "@/services/feedService";
import type {
  AiMessage,
  AppTab,
  DirectThread,
  EventItem,
  FeedPost,
  HomeMode,
  NotificationItem,
  PostComment,
  Quest,
  RewardFlash,
  SportRank,
  UserProfile
} from "@/types";
import type { CreatePostInput } from "@/types";
import { getStatLabel, improveAthleteStats } from "@/utils/athleteStats";

function persistDemoUser(user: UserProfile | null) {
  if (typeof window === "undefined" || !user) {
    return;
  }

  window.localStorage.setItem("sporla-demo-user", JSON.stringify(user));
}

function getNextRank(level: number): SportRank {
  if (level >= 48) {
    return "Legend";
  }

  if (level >= 36) {
    return "Elite";
  }

  if (level >= 26) {
    return "Warrior";
  }

  if (level >= 16) {
    return "Athlete";
  }

  if (level >= 8) {
    return "Active";
  }

  return "Rookie";
}

function awardXp(user: UserProfile, xp: number): UserProfile {
  let nextXp = user.xp + xp;
  let nextLevelXp = user.nextLevelXp;
  let level = user.level;

  while (nextXp >= nextLevelXp) {
    nextXp -= nextLevelXp;
    level += 1;
    nextLevelXp = Math.round(nextLevelXp * 1.12);
  }

  return {
    ...user,
    xp: nextXp,
    nextLevelXp,
    level,
    rank: getNextRank(level)
  };
}

function formatMessageTime() {
  return new Intl.DateTimeFormat("tr-TR", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());
}

function createNotification(input: Omit<NotificationItem, "id" | "createdAt" | "unread">): NotificationItem {
  return {
    ...input,
    id: `notification-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    createdAt: "simdi",
    unread: true
  };
}

type AppState = {
  activeTab: AppTab;
  homeMode: HomeMode;
  authReady: boolean;
  feedSource: "supabase" | "local";
  isFeedSyncing: boolean;
  isAuthenticated: boolean;
  currentUser: UserProfile | null;
  posts: FeedPost[];
  selectedPost: FeedPost | null;
  commentsByPost: Record<string, PostComment[]>;
  isCommentSyncing: boolean;
  quests: Quest[];
  events: EventItem[];
  selectedEvent: EventItem | null;
  activeThread: DirectThread | null;
  notifications: NotificationItem[];
  isNotificationCenterOpen: boolean;
  isPremiumPanelOpen: boolean;
  isPresentationMode: boolean;
  actionNotice: string;
  rewardFlash: RewardFlash | null;
  coachMessages: AiMessage[];
  selectedProfile: UserProfile | null;
  setActiveTab: (tab: AppTab) => void;
  setHomeMode: (mode: HomeMode) => void;
  hydrateSession: () => Promise<void>;
  hydrateFeed: () => Promise<void>;
  completeAuth: (user?: UserProfile) => void;
  logout: () => void;
  openMiniProfile: (user: UserProfile) => void;
  closeMiniProfile: () => void;
  openPostDetail: (post: FeedPost) => void;
  closePostDetail: () => void;
  openEventDetail: (event: EventItem) => void;
  closeEventDetail: () => void;
  joinEvent: (eventId: string) => void;
  createDemoEvent: () => void;
  inviteUserToEvent: (user: UserProfile, eventId?: string) => void;
  startDirectMessage: (user: UserProfile, context?: string) => void;
  sendDirectMessage: (text: string) => void;
  closeDirectMessage: () => void;
  openNotificationCenter: () => void;
  closeNotificationCenter: () => void;
  markNotificationsRead: () => void;
  openPremiumPanel: () => void;
  closePremiumPanel: () => void;
  activatePremium: () => void;
  activatePresentationMode: () => void;
  clearActionNotice: () => void;
  loadComments: (postId: string) => Promise<void>;
  addComment: (postId: string, body: string) => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
  toggleSave: (postId: string) => Promise<void>;
  registerShare: (postId: string) => void;
  repostPost: (postId: string) => void;
  toggleFollow: (userId: string) => Promise<void>;
  createFeedPost: (input: CreatePostInput) => Promise<void>;
  claimQuest: (questId: string) => void;
  clearRewardFlash: () => void;
  addCoachMessage: (message: AiMessage) => void;
};

export const useAppStore = create<AppState>((set) => ({
  activeTab: "feed",
  homeMode: "feed",
  authReady: false,
  feedSource: "local",
  isFeedSyncing: false,
  isAuthenticated: false,
  currentUser: null,
  posts: feedPosts,
  selectedPost: null,
  commentsByPost: {},
  isCommentSyncing: false,
  quests: dailyQuests,
  events: nearbyEvents,
  selectedEvent: null,
  activeThread: null,
  notifications: demoNotifications,
  isNotificationCenterOpen: false,
  isPremiumPanelOpen: false,
  isPresentationMode: false,
  actionNotice: "",
  rewardFlash: null,
  coachMessages,
  selectedProfile: null,
  setActiveTab: (tab) => set({ activeTab: tab }),
  setHomeMode: (mode) => set({ homeMode: mode, activeTab: "feed" }),
  hydrateSession: async () => {
    const liveAuth = await getCurrentAuthProfile();

    if (liveAuth?.user) {
      set({
        authReady: true,
        isAuthenticated: true,
        currentUser: liveAuth.user
      });
      return;
    }

    if (liveAuth?.needsOnboarding) {
      if (typeof window !== "undefined" && liveAuth.authUserId) {
        window.localStorage.setItem("sporla-pending-auth-user-id", liveAuth.authUserId);
      }

      set({
        authReady: true,
        isAuthenticated: false,
        currentUser: null
      });
      return;
    }

    const hasDemoSession =
      typeof window !== "undefined" && window.localStorage.getItem("sporla-demo-auth") === "true";
    const storedUser =
      typeof window !== "undefined" ? window.localStorage.getItem("sporla-demo-user") : null;
    let parsedUser = currentUser;

    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser) as UserProfile;
      } catch {
        parsedUser = currentUser;
      }
    }

    set({
      authReady: true,
      isAuthenticated: hasDemoSession,
      currentUser: hasDemoSession ? parsedUser : null
    });
  },
  hydrateFeed: async () => {
    set({ isFeedSyncing: true });

    try {
      const response = await fetchFeed();

      set({
        posts: response.posts,
        feedSource: response.source,
        isFeedSyncing: false
      });
    } catch {
      set({ isFeedSyncing: false });
    }
  },
  completeAuth: (user = currentUser) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("sporla-demo-auth", "true");
      window.localStorage.setItem("sporla-demo-user", JSON.stringify(user));
      window.localStorage.removeItem("sporla-pending-auth-user-id");
    }

    set({
      authReady: true,
      isAuthenticated: true,
      currentUser: user,
      activeTab: "feed",
      homeMode: "feed"
    });
  },
  logout: () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("sporla-demo-auth");
      window.localStorage.removeItem("sporla-demo-user");
      window.localStorage.removeItem("sporla-pending-auth-user-id");
    }

    void signOut();

    set({
      isAuthenticated: false,
      currentUser: null
    });
  },
  openMiniProfile: (user) => set({ selectedProfile: user }),
  closeMiniProfile: () => set({ selectedProfile: null }),
  openPostDetail: (post) => set({ selectedPost: post }),
  closePostDetail: () => set({ selectedPost: null }),
  openEventDetail: (event) => set({ selectedEvent: event }),
  closeEventDetail: () => set({ selectedEvent: null }),
  joinEvent: (eventId) =>
    set((state) => {
      const event = state.events.find((item) => item.id === eventId);

      if (!event || !state.currentUser) {
        return state;
      }

      if (event.joinedByMe) {
        return {
          actionNotice: `${event.title} zaten takviminde.`
        };
      }

      if (event.joined >= event.limit) {
        return {
          actionNotice: `${event.title} kontenjani dolu.`
        };
      }

      const nextEvent: EventItem = {
        ...event,
        joined: event.joined + 1,
        joinedByMe: true,
        participants: event.participants.some((participant) => participant.id === state.currentUser?.id)
          ? event.participants
          : [state.currentUser, ...event.participants]
      };

      return {
        events: state.events.map((item) => (item.id === eventId ? nextEvent : item)),
        selectedEvent: state.selectedEvent?.id === eventId ? nextEvent : state.selectedEvent,
        notifications: [
          createNotification({
            title: "Etkinlik takvimde",
            body: `${event.title} icin yerin ayrildi. +${event.xpReward} XP odulu hazir.`,
            tone: "cyan",
            action: "calendar",
            eventId
          }),
          ...state.notifications
        ],
        actionNotice: `${event.title} takvimine eklendi. +${event.xpReward} XP etkinlik odulu hazir.`
      };
    }),
  createDemoEvent: () =>
    set((state) => {
      if (!state.currentUser) {
        return state;
      }

      const event: EventItem = {
        id: `event-${Date.now()}`,
        title: "SPORLA Demo Bootcamp",
        sport: "Fitness",
        city: state.currentUser.city,
        district: "Merkez",
        venue: "SPORLA Arena",
        address: "Demo sahne konumu",
        distanceKm: 1.2,
        date: "Yarin",
        time: "19:30",
        level: state.currentUser.rank,
        limit: 16,
        joined: 1,
        matchRate: 98,
        description:
          "Sunum modu icin olusturulan demo etkinlik. Isinma, guc istasyonu ve grup finisher akisi icerir.",
        tags: ["Demo", "Bootcamp", "AIPlan"],
        xpReward: 480,
        joinedByMe: true,
        organizer: state.currentUser,
        participants: [state.currentUser]
      };

      return {
        events: [event, ...state.events],
        selectedEvent: event,
        activeTab: "calendar",
        notifications: [
          createNotification({
            title: "Demo etkinlik olustu",
            body: "SPORLA Demo Bootcamp sunum akisi icin takvime eklendi.",
            tone: "orange",
            action: "calendar",
            eventId: event.id
          }),
          ...state.notifications
        ],
        actionNotice: "Yeni etkinlik taslagi olusturuldu."
      };
    }),
  inviteUserToEvent: (user, eventId) =>
    set((state) => {
      const event = state.events.find((item) => item.id === eventId) ?? state.events[0];

      if (!event) {
        return state;
      }

      return {
        selectedProfile: null,
        activeThread: {
          id: `thread-${user.id}`,
          recipient: user,
          context: `${event.title} daveti`,
          messages: [
            {
              id: `system-${Date.now()}`,
              role: "system",
              text: `${event.title} daveti hazirlandi. ${event.date} ${event.time}, ${event.venue}.`,
              createdAt: formatMessageTime()
            },
            {
              id: `invite-${Date.now()}`,
              role: "me",
              text: `${event.title} icin sana davet attim. Uyum oranimiz %${event.matchRate}, birlikte iyi gideriz.`,
              createdAt: formatMessageTime()
            }
          ]
        },
        notifications: [
          createNotification({
            title: "Davet gonderildi",
            body: `${user.name} icin ${event.title} daveti DM icine dustu.`,
            tone: "violet",
            action: "dm",
            userId: user.id,
            eventId: event.id
          }),
          ...state.notifications
        ],
        actionNotice: `${user.name} icin etkinlik daveti mesaja eklendi.`
      };
    }),
  startDirectMessage: (user, context) =>
    set({
      selectedProfile: null,
      activeThread: {
        id: `thread-${user.id}`,
        recipient: user,
        context,
        messages: [
          {
            id: `system-${Date.now()}`,
            role: "system",
            text: context ?? "Partner sohbeti baslatildi.",
            createdAt: formatMessageTime()
          },
          {
            id: `hello-${Date.now()}`,
            role: "them",
            text: user.online
              ? "Online'im. Bugun antrenman icin uygunum."
              : "Mesajini gordugumde donerim. Programi netlestirelim.",
            createdAt: formatMessageTime()
          }
        ]
      }
    }),
  sendDirectMessage: (text) =>
    set((state) => {
      const trimmed = text.trim();

      if (!trimmed || !state.activeThread) {
        return state;
      }

      return {
        activeThread: {
          ...state.activeThread,
          messages: [
            ...state.activeThread.messages,
            {
              id: `me-${Date.now()}`,
              role: "me",
              text: trimmed,
              createdAt: formatMessageTime()
            },
            {
              id: `reply-${Date.now()}`,
              role: "them",
              text: "Uyar. Saat ve konumu netlestirelim.",
              createdAt: formatMessageTime()
            }
          ]
        },
        notifications: [
          createNotification({
            title: "DM cevaplandi",
            body: `${state.activeThread.recipient.name} sohbetinde otomatik demo cevap hazir.`,
            tone: "violet",
            action: "dm",
            userId: state.activeThread.recipient.id
          }),
          ...state.notifications
        ]
      };
    }),
  closeDirectMessage: () => set({ activeThread: null }),
  openNotificationCenter: () => set({ isNotificationCenterOpen: true }),
  closeNotificationCenter: () => set({ isNotificationCenterOpen: false }),
  markNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((notification) => ({
        ...notification,
        unread: false
      }))
    })),
  openPremiumPanel: () => set({ isPremiumPanelOpen: true }),
  closePremiumPanel: () => set({ isPremiumPanelOpen: false }),
  activatePremium: () =>
    set((state) => {
      if (!state.currentUser) {
        return state;
      }

      const premiumBadgeExists = state.currentUser.badges.some((badge) => badge.id === "b-premium");
      const premiumUser: UserProfile = {
        ...state.currentUser,
        premium: true,
        aura: "Premium aura aktif - gelismis AI ve eslesme boost",
        trustScore: Math.min(100, state.currentUser.trustScore + 2),
        badges: premiumBadgeExists
          ? state.currentUser.badges
          : [
              ...state.currentUser.badges,
              {
                id: "b-premium",
                title: "Premium Aura",
                tone: "violet"
              }
            ]
      };

      persistDemoUser(premiumUser);

      return {
        currentUser: premiumUser,
        posts: state.posts.map((post) =>
          post.user.id === premiumUser.id
            ? {
                ...post,
                user: premiumUser
              }
            : post
        ),
        selectedProfile: state.selectedProfile?.id === premiumUser.id ? premiumUser : state.selectedProfile,
        selectedPost:
          state.selectedPost?.user.id === premiumUser.id
            ? {
                ...state.selectedPost,
                user: premiumUser
              }
            : state.selectedPost,
        rewardFlash: {
          id: `premium-${Date.now()}`,
          title: "Premium aura aktif",
          description: "Ozel border, gelismis AI ve partner eslesme boost sunum icin acildi.",
          xp: 500,
          coin: 120,
          statLabel: "Aura",
          statGain: 8
        },
        notifications: [
          createNotification({
            title: "Premium acildi",
            body: "Ozel aura, gelismis AI ve eslesme boost aktif.",
            tone: "orange",
            action: "premium"
          }),
          ...state.notifications
        ],
        actionNotice: "Premium sunum modu aktif edildi."
      };
    }),
  activatePresentationMode: () =>
    set((state) => {
      if (!state.currentUser) {
        return state;
      }

      const event = state.events.find((item) => item.id === "e-3") ?? state.events[0];
      const partner = event?.organizer ?? state.posts.find((post) => post.user.id !== state.currentUser?.id)?.user;
      const premiumUser: UserProfile = {
        ...state.currentUser,
        premium: true,
        aura: "Sunum modu: Premium aura, AI gorev ve sosyal enerji aktif",
        trustScore: Math.min(100, state.currentUser.trustScore + 3)
      };
      const nextEvents = event
        ? state.events.map((item) =>
            item.id === event.id
              ? {
                  ...item,
                  joinedByMe: true,
                  joined: item.joinedByMe ? item.joined : Math.min(item.limit, item.joined + 1),
                  participants: item.participants.some((participant) => participant.id === premiumUser.id)
                    ? item.participants
                    : [premiumUser, ...item.participants]
                }
              : item
          )
        : state.events;

      persistDemoUser(premiumUser);

      return {
        currentUser: premiumUser,
        events: nextEvents,
        activeTab: "feed",
        homeMode: "ai",
        isPresentationMode: true,
        isNotificationCenterOpen: true,
        rewardFlash: {
          id: `presentation-${Date.now()}`,
          title: "Sunum modu aktif",
          description: "Bildirimler, DM, etkinlik ve premium aura demo akisi icin hazir.",
          xp: 900,
          coin: 240,
          statLabel: "Sunum",
          statGain: 10
        },
        activeThread:
          partner && partner.id !== premiumUser.id
            ? {
                id: `thread-${partner.id}`,
                recipient: partner,
                context: "Sunum modu demo sohbeti",
                messages: [
                  {
                    id: `system-${Date.now()}`,
                    role: "system",
                    text: "Sunum modu sohbeti hazir.",
                    createdAt: formatMessageTime()
                  },
                  {
                    id: `me-${Date.now()}`,
                    role: "me",
                    text: "Etkinlik ve antrenman icin hazirim.",
                    createdAt: formatMessageTime()
                  },
                  {
                    id: `them-${Date.now()}`,
                    role: "them",
                    text: "Ben de hazirim. Konumu ve saati netlestirelim.",
                    createdAt: formatMessageTime()
                  }
                ]
              }
            : state.activeThread,
        notifications: [
          createNotification({
            title: "Sunum modu aktif",
            body: "AI gorev, etkinlik, DM ve premium hikaye tek akista hazir.",
            tone: "orange",
            action: "ai"
          }),
          createNotification({
            title: "Canli etkinlik hazir",
            body: event ? `${event.title} takvimde ve detay acmaya hazir.` : "Etkinlik demo akisi hazir.",
            tone: "cyan",
            action: "calendar",
            eventId: event?.id
          }),
          createNotification({
            title: "DM demo hazir",
            body: partner ? `${partner.name} ile partner sohbeti acildi.` : "Partner sohbeti acilmaya hazir.",
            tone: "violet",
            action: "dm",
            userId: partner?.id
          }),
          ...state.notifications
        ],
        actionNotice: "Sunum modu acildi: bildirim, DM, etkinlik ve premium hazir."
      };
    }),
  clearActionNotice: () => set({ actionNotice: "" }),
  loadComments: async (postId) => {
    set({ isCommentSyncing: true });

    try {
      const response = await fetchPostComments(postId);

      set((state) => ({
        commentsByPost: {
          ...state.commentsByPost,
          [postId]: response.comments
        },
        feedSource: response.source,
        isCommentSyncing: false
      }));
    } catch {
      set({ isCommentSyncing: false });
    }
  },
  addComment: async (postId, body) => {
    const trimmedBody = body.trim();

    if (!trimmedBody) {
      return;
    }

    const response = await publishComment(postId, trimmedBody);

    set((state) => {
      const comments = state.commentsByPost[postId] ?? [];
      const nextPosts = response.post
        ? state.posts.map((post) => (post.id === postId ? response.post ?? post : post))
        : state.posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comments: post.comments + 1
                }
              : post
          );
      const nextSelectedPost =
        state.selectedPost?.id === postId
          ? response.post ?? {
              ...state.selectedPost,
              comments: state.selectedPost.comments + 1
            }
          : state.selectedPost;

      return {
        commentsByPost: {
          ...state.commentsByPost,
          [postId]: [...comments, response.comment]
        },
        posts: nextPosts,
        selectedPost: nextSelectedPost,
        feedSource: response.source
      };
    });
  },
  toggleLike: async (postId) => {
    let optimisticPost: FeedPost | undefined;
    let userId = currentUser.id;

    set((state) => {
      userId = state.currentUser?.id ?? currentUser.id;

      return {
        posts: state.posts.map((post) => {
          if (post.id !== postId) {
            return post;
          }

          optimisticPost = {
            ...post,
            liked: !post.liked,
            likes: post.liked ? Math.max(post.likes - 1, 0) : post.likes + 1
          };

          return optimisticPost;
        })
      };
    });

    try {
      const response = await likePost(postId, userId);

      set((state) => ({
        posts: state.posts.map((post) => (post.id === postId ? response.post : post)),
        selectedPost: state.selectedPost?.id === postId ? response.post : state.selectedPost,
        feedSource: response.source
      }));
    } catch {
      const failedPost = optimisticPost;

      if (!failedPost) {
        return;
      }

      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId
            ? {
                ...failedPost,
                liked: !failedPost.liked,
                likes: failedPost.liked ? Math.max(failedPost.likes - 1, 0) : failedPost.likes + 1
              }
            : post
        )
      }));
    }
  },
  toggleSave: async (postId) => {
    let optimisticPost: FeedPost | undefined;
    let nextSaved = false;

    set((state) => ({
      posts: state.posts.map((post) => {
        if (post.id !== postId) {
          return post;
        }

        optimisticPost = {
          ...post,
          saved: !post.saved
        };
        nextSaved = optimisticPost.saved;

        return optimisticPost;
      }),
      selectedPost:
        state.selectedPost?.id === postId
          ? {
              ...state.selectedPost,
              saved: !state.selectedPost.saved
            }
          : state.selectedPost,
      actionNotice: nextSaved ? "Post kaydedildi." : "Post kayittan cikarildi."
    }));

    try {
      const response = await savePost(postId);

      set((state) => ({
        posts: state.posts.map((post) => (post.id === postId ? response.post : post)),
        selectedPost: state.selectedPost?.id === postId ? response.post : state.selectedPost,
        feedSource: response.source
      }));
    } catch {
      const failedPost = optimisticPost;

      if (!failedPost) {
        return;
      }

      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId
            ? {
                ...failedPost,
                saved: !failedPost.saved
              }
            : post
        ),
        selectedPost:
          state.selectedPost?.id === postId
            ? {
                ...failedPost,
                saved: !failedPost.saved
              }
            : state.selectedPost
      }));
    }
  },
  registerShare: (postId) =>
    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              shares: post.shares + 1
            }
          : post
      ),
      selectedPost:
        state.selectedPost?.id === postId
          ? {
              ...state.selectedPost,
              shares: state.selectedPost.shares + 1
            }
          : state.selectedPost,
      actionNotice: "Paylasim baglantisi hazir."
    })),
  repostPost: (postId) =>
    set((state) => {
      const original = state.posts.find((post) => post.id === postId);

      if (!original || !state.currentUser) {
        return state;
      }

      const repost: FeedPost = {
        ...original,
        id: `repost-${Date.now()}`,
        user: state.currentUser,
        caption: `${original.user.username} paylasimini yeniden yayinladi: ${original.caption}`,
        createdAt: "simdi",
        likes: 0,
        comments: 0,
        shares: 0,
        saved: false,
        liked: false,
        tags: Array.from(new Set(["Repost", ...original.tags])).slice(0, 6)
      };

      const updatedPosts = state.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              shares: post.shares + 1
            }
          : post
      );

      return {
        posts: [repost, ...updatedPosts],
        selectedPost:
          state.selectedPost?.id === postId
            ? {
                ...state.selectedPost,
                shares: state.selectedPost.shares + 1
              }
            : state.selectedPost,
        activeTab: "feed",
        homeMode: "feed",
        actionNotice: "Repost akisa eklendi."
      };
    }),
  toggleFollow: async (userId) => {
    const response = await followUser(userId);

    set((state) => ({
      posts: state.posts.map((post) => (post.user.id === userId ? { ...post, user: response.user } : post)),
      selectedPost:
        state.selectedPost?.user.id === userId
          ? {
              ...state.selectedPost,
              user: response.user
            }
          : state.selectedPost,
      selectedProfile: state.selectedProfile?.id === userId ? response.user : state.selectedProfile,
      currentUser: state.currentUser?.id === userId ? response.user : state.currentUser,
      feedSource: response.source
    }));
  },
  createFeedPost: async (input) => {
    const response = await publishPost(input);

    set((state) => ({
      posts: [response.post, ...state.posts.filter((post) => post.id !== response.post.id)],
      feedSource: response.source,
      activeTab: "feed",
      homeMode: "feed"
    }));
  },
  claimQuest: (questId) =>
    set((state) => {
      const quest = state.quests.find((item) => item.id === questId);

      if (!quest) {
        return state;
      }

      if (quest.completed) {
        return {
          rewardFlash: {
            id: `reward-${Date.now()}`,
            title: "Gorev zaten tamam",
            description: "AI bugunku ilerlemeyi kaydetti. Yeni hedef icin diger gorevlere gec.",
            xp: 0,
            coin: 0,
            statLabel: getStatLabel(state.currentUser?.athleteStats, quest.statKey),
            statGain: 0
          }
        };
      }

      const nextAthleteStats = improveAthleteStats(
        state.currentUser?.athleteStats,
        quest.statKey,
        quest.statGain
      );
      const rewardedUser = state.currentUser
        ? awardXp(
            {
              ...state.currentUser,
              athleteStats: nextAthleteStats,
              stats: {
                ...state.currentUser.stats,
                streak: state.currentUser.stats.streak + 1,
                weeklyWorkouts: state.currentUser.stats.weeklyWorkouts + 1
              }
            },
            quest.rewardXp
          )
        : null;

      persistDemoUser(rewardedUser);

      return {
        currentUser: rewardedUser,
        posts: rewardedUser
          ? state.posts.map((post) =>
              post.user.id === rewardedUser.id
                ? {
                    ...post,
                    user: rewardedUser
                  }
                : post
            )
          : state.posts,
        selectedPost:
          rewardedUser && state.selectedPost?.user.id === rewardedUser.id
            ? {
                ...state.selectedPost,
                user: rewardedUser
              }
            : state.selectedPost,
        selectedProfile:
          rewardedUser && state.selectedProfile?.id === rewardedUser.id
            ? rewardedUser
            : state.selectedProfile,
        quests: state.quests.map((item) =>
          item.id === questId
            ? {
                ...item,
                completed: true,
                progress: item.target
              }
            : item
        ),
        rewardFlash: {
          id: `reward-${Date.now()}`,
          title: `${quest.title} tamamlandi`,
          description: quest.aiReason,
          xp: quest.rewardXp,
          coin: quest.rewardCoin,
          statLabel: getStatLabel(nextAthleteStats, quest.statKey),
          statGain: quest.statGain
        },
        notifications: [
          createNotification({
            title: "Gorev odulu geldi",
            body: `${quest.title}: +${quest.rewardXp} XP ve ${getStatLabel(nextAthleteStats, quest.statKey)} +${quest.statGain}.`,
            tone: "volt",
            action: "ai"
          }),
          ...state.notifications
        ]
      };
    }),
  clearRewardFlash: () => set({ rewardFlash: null }),
  addCoachMessage: (message) =>
    set((state) => ({
      coachMessages: [...state.coachMessages, message]
    }))
}));
