"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  Crown,
  Flame,
  LogOut,
  Medal,
  PlayCircle,
  Route,
  Sun,
  Trophy,
  Users,
  Zap
} from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { communities, weeklyActivity } from "@/constants/mockData";
import { useAppStore } from "@/store/useAppStore";
import type { AthleteStat, Badge } from "@/types";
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

      <ProfileAthletePanel stats={athleteStats} />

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
        <BadgeMedalGrid badges={getBadgeCollection(user.badges)} />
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

function ProfileAthletePanel({ stats }: { stats: AthleteStat[] }) {
  const user = useAppStore((state) => state.currentUser);

  if (!user) {
    return null;
  }

  const topStats = [...stats].sort((a, b) => b.value - a.value).slice(0, 3);

  return (
    <section className="profile-athlete-panel glass">
      <div className="profile-athlete-panel__head">
        <span>
          <Zap size={16} />
          Sporcu Paneli
        </span>
        <strong>Bugun seviye atlama gunu.</strong>
        <p>{user.aura}</p>
      </div>

      <div className="profile-athlete-panel__level">
        <div>
          <span style={{ background: getRankGradient(user.rank) }}>Lv. {user.level}</span>
          <strong>{user.rank}</strong>
        </div>
        <ProgressBar value={getXpProgress(user.xp, user.nextLevelXp)} />
        <small>
          {formatCompact(user.xp)} / {formatCompact(user.nextLevelXp)} XP
        </small>
      </div>

      <div className="profile-athlete-panel__metrics">
        <PanelMetric icon={<Flame size={17} />} label="Streak" value={`${user.stats.streak}`} />
        <PanelMetric icon={<Trophy size={17} />} label="Hafta" value={`${user.stats.weeklyWorkouts}`} />
        <PanelMetric icon={<Zap size={17} />} label="Kalori" value={formatCompact(user.stats.calories)} />
      </div>

      <div className="profile-athlete-panel__aura">
        <Crown size={18} />
        <div>
          <strong>{user.premium ? "Premium aura aktif" : "Premium aura hazir"}</strong>
          <span>AI eslesme boost ve ozel profil border.</span>
        </div>
      </div>

      <div className="profile-athlete-panel__stats">
        {topStats.map((stat) => (
          <span key={stat.key} className={`profile-athlete-panel__stat profile-athlete-panel__stat--${stat.tone}`}>
            <b>{stat.value}</b>
            {stat.label}
          </span>
        ))}
      </div>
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

function PanelMetric({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="profile-panel-metric">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function BadgeMedalGrid({ badges }: { badges: Badge[] }) {
  return (
    <div className="badge-medal-grid">
      {badges.map((badge) => (
        <article key={badge.id} className={`badge-medal badge-medal--${badge.tone}`}>
          <span className="badge-medal__icon">{getBadgeIcon(badge.title)}</span>
          <div>
            <strong>{badge.title}</strong>
            <small>{getBadgeSubtitle(badge.title)}</small>
          </div>
        </article>
      ))}
    </div>
  );
}

function getBadgeCollection(badges: Badge[]) {
  const hasPremium = badges.some((badge) => badge.id === "b-premium" || badge.title === "Premium Aura");

  if (hasPremium) {
    return badges;
  }

  return [
    ...badges,
    {
      id: "b-premium-demo",
      title: "Premium Aura",
      tone: "violet" as const
    }
  ];
}

function getBadgeIcon(title: string) {
  if (title.includes("30")) {
    return <Flame size={24} />;
  }

  if (title.includes("100") || title.includes("Runner")) {
    return <Route size={24} />;
  }

  if (title.includes("Sabah")) {
    return <Sun size={24} />;
  }

  if (title.includes("Premium")) {
    return <Crown size={24} />;
  }

  if (title.includes("Takim")) {
    return <Users size={24} />;
  }

  if (title.includes("Protein")) {
    return <Trophy size={24} />;
  }

  return <Medal size={24} />;
}

function getBadgeSubtitle(title: string) {
  if (title.includes("30")) {
    return "Seri madalyasi";
  }

  if (title.includes("100") || title.includes("Runner")) {
    return "Rota madalyasi";
  }

  if (title.includes("Sabah")) {
    return "Enerji madalyasi";
  }

  if (title.includes("Premium")) {
    return "Glow madalyasi";
  }

  return "Koleksiyon rozeti";
}
