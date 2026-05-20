"use client";

import { useState } from "react";
import Image from "next/image";
import { BadgeCheck, Crown, Flame, LogOut, PlayCircle, ShieldCheck, Star, Trophy, Users, Zap } from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { communities, weeklyActivity } from "@/constants/mockData";
import { useAppStore } from "@/store/useAppStore";
import type { AthleteStat } from "@/types";
import { resolveAthleteStats } from "@/utils/athleteStats";
import { formatCompact, getRankGradient, getXpProgress } from "@/utils/ranks";

type ProfileTab = "posts" | "events" | "badges" | "stats" | "teams";

export function ProfileScreen() {
  const [tab, setTab] = useState<ProfileTab>("stats");
  const user = useAppStore((state) => state.currentUser);
  const logout = useAppStore((state) => state.logout);
  const openPremiumPanel = useAppStore((state) => state.openPremiumPanel);
  const activatePresentationMode = useAppStore((state) => state.activatePresentationMode);

  if (!user) {
    return null;
  }

  const athleteStats = resolveAthleteStats(user.athleteStats);

  return (
    <section className="profile-screen">
      <div className="profile-cover glass">
        <Image src={user.cover} alt={`${user.name} kapak`} fill sizes="(max-width: 510px) 100vw, 510px" />
        <GlowButton variant="ghost" icon={<LogOut size={17} />} onClick={logout}>
          Cikis
        </GlowButton>
      </div>

      <div className="profile-head glass">
        <span className="profile-head__avatar" style={{ background: getRankGradient(user.rank) }}>
          <Image src={user.avatar} alt={`${user.name} profil`} width={92} height={92} />
        </span>
        <div className="profile-head__main">
          <h1>
            {user.name}
            {user.verified ? <BadgeCheck size={18} /> : null}
          </h1>
          <p>{user.bio}</p>
          <div className="profile-tags">
            {user.sports.map((sport) => (
              <span key={sport}>{sport}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="profile-rank glass">
        <div>
          <span>
            <Zap size={16} />
            {user.rank}
          </span>
          <strong>Level {user.level}</strong>
        </div>
        <ProgressBar value={getXpProgress(user.xp, user.nextLevelXp)} />
        <small>
          {formatCompact(user.xp)} / {formatCompact(user.nextLevelXp)} XP
        </small>
      </div>

      <ProfilePowerCard stats={athleteStats} />

      <section className="profile-premium-strip glass">
        <div>
          <span>
            <Crown size={16} />
            {user.premium ? "Premium aktif" : "Premium hazir"}
          </span>
          <strong>Sunum icin aura, AI ve eslesme boost.</strong>
        </div>
        <GlowButton variant="ghost" icon={<Crown size={17} />} onClick={openPremiumPanel}>
          Premium
        </GlowButton>
        <GlowButton icon={<PlayCircle size={17} />} onClick={activatePresentationMode}>
          Sunum
        </GlowButton>
      </section>

      <div className="profile-stats-row">
        <ProfileStat icon={<Users size={17} />} label="Takipci" value={formatCompact(user.stats.followers)} />
        <ProfileStat icon={<Flame size={17} />} label="Streak" value={`${user.stats.streak}`} />
        <ProfileStat icon={<Trophy size={17} />} label="Guven" value={`%${user.trustScore}`} />
      </div>

      <SegmentedControl<ProfileTab>
        label="Profil sekmeleri"
        value={tab}
        onChange={setTab}
        options={[
          { value: "posts", label: "Post" },
          { value: "events", label: "Etkinlik" },
          { value: "badges", label: "Rozet" },
          { value: "stats", label: "Istatistik" },
          { value: "teams", label: "Takim" }
        ]}
      />

      {tab === "stats" ? (
        <div className="stats-panel glass">
          <div className="stats-panel__head">
            <h2>Weekly activity</h2>
            <span>{user.stats.kilometers} km</span>
          </div>
          <div className="bar-chart" aria-label="Haftalik aktivite grafigi">
            {weeklyActivity.map((value, index) => (
              <span key={`${value}-${index}`} style={{ height: `${value}%` }} />
            ))}
          </div>
          <div className="stats-grid">
            <span>
              <b>{formatCompact(user.stats.calories)}</b>
              Kalori
            </span>
            <span>
              <b>{user.stats.weeklyWorkouts}</b>
              Workout
            </span>
            <span>
              <b>{user.stats.kilometers}</b>
              KM
            </span>
          </div>
          <div className="profile-stat-stack">
            {athleteStats.map((stat) => (
              <div key={stat.key} className={`profile-stat-line profile-stat-line--${stat.tone}`}>
                <span>{stat.label}</span>
                <ProgressBar value={(stat.value / stat.max) * 100} />
                <b>{stat.value}</b>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "badges" ? (
        <div className="badge-wall">
          {user.badges.map((badge) => (
            <span key={badge.id} className={`badge badge--${badge.tone}`}>
              <ShieldCheck size={16} />
              {badge.title}
            </span>
          ))}
          <span className="badge badge--violet">
            <Star size={16} />
            Premium Aura
          </span>
        </div>
      ) : null}

      {tab === "teams" ? (
        <div className="team-list">
          {communities.map((community) => (
            <article key={community.id} className="team-card glass">
              <div>
                <strong>{community.name}</strong>
                <p>
                  {community.city} • {formatCompact(community.members)} uye
                </p>
              </div>
              <span>#{community.weeklyRank}</span>
            </article>
          ))}
        </div>
      ) : null}

      {tab === "posts" || tab === "events" ? (
        <div className="empty-state glass">
          <Trophy size={22} />
          Bu sekme backend verisi baglaninca gercek zamanli dolacak.
        </div>
      ) : null}
    </section>
  );
}

function ProfilePowerCard({ stats }: { stats: AthleteStat[] }) {
  const topStats = [...stats].sort((a, b) => b.value - a.value).slice(0, 3);

  return (
    <section className="profile-power-card glass">
      <div className="section-head">
        <h2>Sporcu kimligi</h2>
        <span>AI stat</span>
      </div>
      <div className="profile-power-card__grid">
        {topStats.map((stat) => (
          <div key={stat.key} className={`profile-power profile-power--${stat.tone}`}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProfileStat({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="profile-stat glass">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
