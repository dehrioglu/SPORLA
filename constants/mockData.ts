import type { AiMessage, Community, EventItem, FeedPost, NotificationItem, Quest, UserProfile } from "@/types";
import { defaultAthleteStats } from "@/utils/athleteStats";

export const users: UserProfile[] = [
  {
    id: "u-arya",
    name: "Arya Demir",
    username: "aryaruns",
    city: "Istanbul",
    avatar:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=400&q=80",
    cover:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
    bio: "Tempo, kuvvet ve erken sabah disiplini.",
    verified: true,
    online: true,
    premium: true,
    level: 37,
    xp: 8420,
    nextLevelXp: 10000,
    rank: "Elite",
    trustScore: 96,
    aura: "Yuksek tempo, yuksek disiplin",
    sports: ["Koşu", "Fitness", "Pilates"],
    badges: [
      { id: "b-30", title: "30 Gun Seri", tone: "orange" },
      { id: "b-runner", title: "100km Runner", tone: "cyan" },
      { id: "b-morning", title: "Sabah Savascisi", tone: "volt" }
    ],
    athleteStats: defaultAthleteStats,
    stats: {
      streak: 28,
      weeklyWorkouts: 6,
      calories: 3840,
      kilometers: 42.7,
      followers: 18400,
      following: 412
    }
  },
  {
    id: "u-mert",
    name: "Mert Kaya",
    username: "mertpower",
    city: "Ankara",
    avatar:
      "https://images.unsplash.com/photo-1534367610401-9f5ed68180aa?auto=format&fit=crop&w=400&q=80",
    cover:
      "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80",
    bio: "Gym partner, PR avcisi, takim oyuncusu.",
    verified: true,
    online: false,
    premium: false,
    level: 24,
    xp: 5920,
    nextLevelXp: 7200,
    rank: "Warrior",
    trustScore: 89,
    aura: "Guclu set, temiz disiplin",
    sports: ["Fitness", "Basketbol", "Halı Saha"],
    badges: [
      { id: "b-protein", title: "Protein Krali", tone: "orange" },
      { id: "b-team", title: "Takim Oyuncusu", tone: "violet" }
    ],
    athleteStats: [
      { key: "strength", label: "Guc", value: 86, max: 100, tone: "orange" },
      { key: "endurance", label: "Dayaniklilik", value: 62, max: 100, tone: "cyan" },
      { key: "speed", label: "Hiz", value: 68, max: 100, tone: "volt" },
      { key: "mobility", label: "Mobilite", value: 51, max: 100, tone: "violet" },
      { key: "discipline", label: "Disiplin", value: 76, max: 100, tone: "orange" },
      { key: "conditioning", label: "Kondisyon", value: 70, max: 100, tone: "cyan" }
    ],
    stats: {
      streak: 12,
      weeklyWorkouts: 5,
      calories: 4210,
      kilometers: 8.4,
      followers: 7600,
      following: 388
    }
  },
  {
    id: "u-deniz",
    name: "Deniz Ates",
    username: "denizflow",
    city: "Izmir",
    avatar:
      "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=400&q=80",
    cover:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80",
    bio: "Mobilite, nefes ve denge.",
    verified: false,
    online: true,
    premium: true,
    level: 31,
    xp: 7040,
    nextLevelXp: 9000,
    rank: "Athlete",
    trustScore: 92,
    aura: "Sakin guc, temiz form",
    sports: ["Yoga", "Pilates", "Bisiklet"],
    badges: [
      { id: "b-night", title: "Gece Kardiyocusu", tone: "cyan" },
      { id: "b-streak", title: "Seri Koruyucu", tone: "volt" }
    ],
    athleteStats: [
      { key: "strength", label: "Guc", value: 54, max: 100, tone: "orange" },
      { key: "endurance", label: "Dayaniklilik", value: 73, max: 100, tone: "cyan" },
      { key: "speed", label: "Hiz", value: 61, max: 100, tone: "volt" },
      { key: "mobility", label: "Mobilite", value: 91, max: 100, tone: "violet" },
      { key: "discipline", label: "Disiplin", value: 82, max: 100, tone: "orange" },
      { key: "conditioning", label: "Kondisyon", value: 77, max: 100, tone: "cyan" }
    ],
    stats: {
      streak: 19,
      weeklyWorkouts: 4,
      calories: 2180,
      kilometers: 26.2,
      followers: 11200,
      following: 540
    }
  }
];

export const currentUser = users[0];

export const feedPosts: FeedPost[] = [
  {
    id: "post-1",
    user: users[0],
    caption: "Sabah temposu tamam. Yeni haftaya net bir PR ile giris.",
    mediaUrl:
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=82",
    mediaType: "image",
    createdAt: "12 dk",
    workout: {
      type: "Koşu",
      distance: "5 km",
      pace: "4:20",
      duration: "21 dk",
      calories: 410,
      pr: "En iyi 5K"
    },
    likes: 1248,
    comments: 86,
    shares: 42,
    saved: false,
    liked: true,
    tags: ["5K", "PR", "Sabah"]
  },
  {
    id: "post-2",
    user: users[1],
    caption: "Chest day bitti. Son sette 110kg geldi, haftaya 115.",
    mediaUrl:
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=82",
    mediaType: "image",
    createdAt: "38 dk",
    workout: {
      type: "Fitness",
      duration: "68 dk",
      calories: 620,
      pr: "Bench 110kg"
    },
    likes: 872,
    comments: 55,
    shares: 18,
    saved: true,
    liked: false,
    tags: ["Gym", "PR", "Push"]
  },
  {
    id: "post-3",
    user: users[2],
    caption: "Bugun dusuk nabiz, temiz nefes, uzun mobilite.",
    mediaUrl:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=82",
    mediaType: "image",
    createdAt: "1 sa",
    workout: {
      type: "Pilates",
      duration: "45 dk",
      calories: 280
    },
    likes: 642,
    comments: 29,
    shares: 11,
    saved: false,
    liked: false,
    tags: ["Mobility", "Recovery"]
  }
];

export const dailyQuests: Quest[] = [
  {
    id: "q-water",
    title: "Su hedefi",
    description: "Bugun 2.5L su ic",
    category: "Disiplin",
    duration: "Gun boyu",
    statKey: "discipline",
    statGain: 2,
    aiReason: "Uyku ve toparlanma skorunu destekler.",
    progress: 1.7,
    target: 2.5,
    rewardXp: 120,
    rewardCoin: 24,
    completed: false
  },
  {
    id: "q-run",
    title: "Tempo gorevi",
    description: "En az 20 dk kosu veya yuruyus",
    category: "Dayaniklilik",
    duration: "20 dk",
    statKey: "endurance",
    statGain: 4,
    aiReason: "Haftalik kardiyo yukunu dengeli artirir.",
    progress: 20,
    target: 20,
    rewardXp: 220,
    rewardCoin: 40,
    completed: true
  },
  {
    id: "q-protein",
    title: "Protein kilidi",
    description: "Hedef proteinin %80'ine ulas",
    category: "Guc",
    duration: "Gun boyu",
    statKey: "strength",
    statGain: 3,
    aiReason: "Kuvvet antrenmani sonrasi kas onarimini besler.",
    progress: 64,
    target: 100,
    rewardXp: 160,
    rewardCoin: 32,
    completed: false
  },
  {
    id: "q-core",
    title: "Core protokolu",
    description: "3 tur plank, dead bug ve hollow hold",
    category: "Kondisyon",
    duration: "12 dk",
    statKey: "conditioning",
    statGain: 3,
    aiReason: "Kosuda form kaybini ve bel yorgunlugunu azaltir.",
    progress: 1,
    target: 3,
    rewardXp: 180,
    rewardCoin: 36,
    completed: false
  },
  {
    id: "q-mobility",
    title: "Mobilite reset",
    description: "Kalca, hamstring ve omuz acma rutini",
    category: "Mobilite",
    duration: "10 dk",
    statKey: "mobility",
    statGain: 4,
    aiReason: "Dunku yuksek tempodan sonra hareket kalitesini korur.",
    progress: 0,
    target: 10,
    rewardXp: 140,
    rewardCoin: 28,
    completed: false
  }
];

export const coachMessages: AiMessage[] = [
  {
    id: "ai-1",
    role: "assistant",
    text: "Son 7 gunde kosu tempon yukselmis ama uyku skorun dusmus. Bugun kuvveti kisa tutup 12 dk mobilite ekleyelim.",
    createdAt: "09:12"
  },
  {
    id: "ai-2",
    role: "user",
    text: "Bugun bacak calisayim mi yoksa recovery mi?",
    createdAt: "09:13"
  },
  {
    id: "ai-3",
    role: "assistant",
    text: "Recovery daha akilli. Streak korunur, sakatlik riski dusurulur. 30 dk zone 2 + esneme oneriyorum.",
    createdAt: "09:13"
  }
];

export const nearbyEvents: EventItem[] = [
  {
    id: "e-1",
    title: "Kadikoy 5K Night Run",
    sport: "Koşu",
    city: "Istanbul",
    district: "Kadikoy",
    venue: "Moda Sahil",
    address: "Moda Cad. sahil parkuru, Kadikoy",
    distanceKm: 1.8,
    date: "Cumartesi",
    time: "20:30",
    level: "Active",
    limit: 24,
    joined: 18,
    matchRate: 92,
    description:
      "Isinma, 5K tempo kosusu ve sahilde cooldown. Orta tempo grup, yeni gelenlere pacer destegi var.",
    tags: ["5K", "NightRun", "Pacer"],
    xpReward: 420,
    joinedByMe: false,
    organizer: users[0],
    participants: [users[0], users[2]]
  },
  {
    id: "e-2",
    title: "Hali Saha Draft",
    sport: "Halı Saha",
    city: "Istanbul",
    district: "Atasehir",
    venue: "Atasehir Arena",
    address: "Barbaros Mah. Spor Sok. No:8",
    distanceKm: 4.6,
    date: "Pazar",
    time: "18:00",
    level: "Warrior",
    limit: 14,
    joined: 10,
    matchRate: 87,
    description:
      "Eksik oyuncu tamamlamali draft maci. Seviye dengeli takim kurulur, kaleci ve kanat oyuncusu oncelikli.",
    tags: ["Draft", "Takim", "Rekabet"],
    xpReward: 520,
    joinedByMe: false,
    organizer: users[1],
    participants: [users[1], users[2]]
  },
  {
    id: "e-3",
    title: "Bagdat Caddesi Gym Partner",
    sport: "Fitness",
    city: "Istanbul",
    district: "Caddebostan",
    venue: "IronLab Studio",
    address: "Caddebostan Mah. Bagdat Cad. No:142",
    distanceKm: 2.9,
    date: "Bugun",
    time: "21:00",
    level: "Athlete",
    limit: 6,
    joined: 4,
    matchRate: 94,
    description:
      "Push day partner bulusmasi. Bench, shoulder press ve triceps bitirici. PR denemesi icin spotter hazir.",
    tags: ["Gym", "PushDay", "Spotter"],
    xpReward: 360,
    joinedByMe: false,
    organizer: users[1],
    participants: [users[0], users[1]]
  },
  {
    id: "e-4",
    title: "Recovery Pilates Flow",
    sport: "Pilates",
    city: "Istanbul",
    district: "Besiktas",
    venue: "Flow Room",
    address: "Sinanpasa Mah. Ortabahce Cad. No:18",
    distanceKm: 5.3,
    date: "Sali",
    time: "19:15",
    level: "Active",
    limit: 12,
    joined: 7,
    matchRate: 89,
    description:
      "Kosucular ve fitness yapanlar icin mobilite odakli recovery seansi. Core aktivasyon ve kalca acma agirlikli.",
    tags: ["Recovery", "Mobility", "Core"],
    xpReward: 280,
    joinedByMe: false,
    organizer: users[2],
    participants: [users[0], users[2]]
  }
];

export const communities: Community[] = [
  {
    id: "c-1",
    name: "Kadikoy Fitness Club",
    city: "Istanbul",
    members: 1842,
    score: 98200,
    weeklyRank: 1,
    sports: ["Fitness", "Koşu", "Pilates"]
  },
  {
    id: "c-2",
    name: "Cankiri Runners",
    city: "Cankiri",
    members: 438,
    score: 42100,
    weeklyRank: 4,
    sports: ["Koşu", "Bisiklet"]
  }
];

export const demoNotifications: NotificationItem[] = [
  {
    id: "n-ai",
    title: "AI gorev uyarisi",
    body: "Dayaniklilik puanin bugun +4 artabilir. Tempo gorevini kapat.",
    createdAt: "simdi",
    unread: true,
    tone: "orange",
    action: "ai"
  },
  {
    id: "n-event",
    title: "Etkinlik daveti",
    body: "Bagdat Caddesi Gym Partner icin %94 uyumlu davet bekliyor.",
    createdAt: "4 dk",
    unread: true,
    tone: "cyan",
    action: "event",
    eventId: "e-3"
  },
  {
    id: "n-dm",
    title: "Yeni mesaj",
    body: "Mert: Saat ve konumu netlestirelim.",
    createdAt: "9 dk",
    unread: true,
    tone: "violet",
    action: "dm",
    userId: "u-mert"
  },
  {
    id: "n-streak",
    title: "Streak koruma",
    body: "Serin guvende ama bugun 10 dk mobilite ile ekstra XP alabilirsin.",
    createdAt: "21 dk",
    unread: false,
    tone: "volt",
    action: "ai"
  },
  {
    id: "n-premium",
    title: "Premium aura hazir",
    body: "Ozel border, gelismis AI ve partner boost sunum icin aktif edilebilir.",
    createdAt: "1 sa",
    unread: false,
    tone: "orange",
    action: "premium"
  }
];

export const weeklyActivity = [72, 46, 88, 64, 94, 78, 55];
