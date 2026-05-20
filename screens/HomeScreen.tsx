"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Award, BrainCircuit, Flame, Plus, Radio, ShieldCheck, Timer, Zap } from "lucide-react";
import { AiCoachScreen } from "@/components/ai/AiCoachScreen";
import { PostCard } from "@/components/feed/PostCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { users } from "@/constants/mockData";
import { useAppStore } from "@/store/useAppStore";
import type { AthleteStat, HomeMode } from "@/types";
import { resolveAthleteStats } from "@/utils/athleteStats";
import { formatCompact, getRankGradient, getXpProgress } from "@/utils/ranks";

export function HomeScreen() {
  const mode = useAppStore((state) => state.homeMode);
  const currentUser = useAppStore((state) => state.currentUser);
  const posts = useAppStore((state) => state.posts);
  const quests = useAppStore((state) => state.quests);
  const feedSource = useAppStore((state) => state.feedSource);
  const isFeedSyncing = useAppStore((state) => state.isFeedSyncing);
  const setActiveTab = useAppStore((state) => state.setActiveTab);
  const setHomeMode = useAppStore((state) => state.setHomeMode);
  const hydrateFeed = useAppStore((state) => state.hydrateFeed);
  const openMiniProfile = useAppStore((state) => state.openMiniProfile);
  const openPostDetail = useAppStore((state) => state.openPostDetail);
  const toggleLike = useAppStore((state) => state.toggleLike);
  const toggleSave = useAppStore((state) => state.toggleSave);
  const registerShare = useAppStore((state) => state.registerShare);
  const repostPost = useAppStore((state) => state.repostPost);
  const claimQuest = useAppStore((state) => state.claimQuest);

  useEffect(() => {
    void hydrateFeed();
  }, [hydrateFeed]);

  if (!currentUser) {
    return null;
  }

  return (
    <>
      <section className="home-hero glass">
        <div className="home-hero__content">
          <span className="live-pill">
            <Radio size={15} />
            {feedSource === "supabase" ? "Canli backend" : "Demo backend"}
          </span>
          <h1>
            Bugun <span className="text-gradient">seviye atlama</span> gunu.
          </h1>
          <p>{currentUser.aura}. Gorevleri bitir, partnerleri yakala, XP hedefini kilitle.</p>

          <div className="home-hero__actions">
            <GlowButton icon={<Plus size={18} />} onClick={() => setActiveTab("create")}>
              Antrenman ekle
            </GlowButton>
            <GlowButton variant="ghost" icon={<BrainCircuit size={18} />} onClick={() => setHomeMode("ai")}>
              Streak koru
            </GlowButton>
          </div>
        </div>

        <div className="home-hero__level">
          <span style={{ background: getRankGradient(currentUser.rank) }}>
            Lv. {currentUser.level}
          </span>
          <ProgressBar value={getXpProgress(currentUser.xp, currentUser.nextLevelXp)} />
          <small>
            {formatCompact(currentUser.xp)} XP - {currentUser.rank}
          </small>
        </div>
      </section>

      <div className="metric-row">
        <Metric icon={<Flame size={18} />} label="Seri" value={`${currentUser.stats.streak} gun`} />
        <Metric icon={<Timer size={18} />} label="Hafta" value={`${currentUser.stats.weeklyWorkouts} idman`} />
        <Metric
          icon={<Award size={18} />}
          label={isFeedSyncing ? "Senkron" : "Kalori"}
          value={isFeedSyncing ? "aktif" : formatCompact(currentUser.stats.calories)}
        />
      </div>

      <SegmentedControl<HomeMode>
        label="Ana ekran modu"
        value={mode}
        onChange={setHomeMode}
        options={[
          { value: "feed", label: "Akis" },
          { value: "ai", label: "AI Koc" }
        ]}
      />

      {mode === "ai" ? (
        <AiCoachScreen />
      ) : (
        <>
          <AthleteStatBoard stats={resolveAthleteStats(currentUser.athleteStats)} />

          <section className="quest-strip">
            {quests.map((quest) => {
              const progress = Math.min(100, Math.round((quest.progress / quest.target) * 100));

              return (
                <motion.button
                  layout
                  key={quest.id}
                  type="button"
                  className={`quest-card glass${quest.completed ? " quest-card--done" : ""}`}
                  onClick={() => claimQuest(quest.id)}
                  whileTap={{ scale: 0.98 }}
                >
                  <span>
                    {quest.completed ? <ShieldCheck size={18} /> : <Zap size={18} />}
                    {quest.completed ? "Tamamlandi" : `${quest.rewardXp} XP`}
                  </span>
                  <small>
                    {quest.category} +{quest.statGain} - {quest.duration}
                  </small>
                  <strong>{quest.title}</strong>
                  <p>{quest.description}</p>
                  <ProgressBar value={progress} />
                </motion.button>
              );
            })}
          </section>

          <section className="story-rail" aria-label="Aktif sporcular">
            {users.map((user) => (
              <button key={user.id} type="button" onClick={() => openMiniProfile(user)}>
                <span style={{ background: getRankGradient(user.rank) }}>
                  <Image src={user.avatar} alt={`${user.name} profil`} width={66} height={66} />
                  <i />
                </span>
                <small>{user.username}</small>
              </button>
            ))}
          </section>

          <section className="feed-list">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onProfilePress={() => openMiniProfile(post.user)}
                onToggleLike={() => toggleLike(post.id)}
                onToggleSave={() => toggleSave(post.id)}
                onSharePost={() => registerShare(post.id)}
                onRepost={() => repostPost(post.id)}
                onOpenDetails={() => openPostDetail(post)}
              />
            ))}
            <SkeletonCard />
          </section>
        </>
      )}
    </>
  );
}

function AthleteStatBoard({ stats }: { stats: AthleteStat[] }) {
  return (
    <section className="athlete-stat-board glass">
      <div className="section-head">
        <h2>Sporcu guc karti</h2>
        <span>AI puanlari</span>
      </div>
      <div className="athlete-stat-grid">
        {stats.map((stat) => (
          <div key={stat.key} className={`athlete-stat athlete-stat--${stat.tone}`}>
            <div>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </div>
            <ProgressBar value={(stat.value / stat.max) * 100} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Metric({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="metric-card glass">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
