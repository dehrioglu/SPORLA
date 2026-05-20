"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
  BadgeCheck,
  CalendarPlus,
  MessageCircle,
  ShieldCheck,
  UserPlus,
  X,
  Zap
} from "lucide-react";
import { cardPop } from "@/animations/motion";
import { GlowButton } from "@/components/ui/GlowButton";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/utils/classNames";
import { formatCompact, getRankGradient, getXpProgress } from "@/utils/ranks";

export function UserMiniProfileCard() {
  const user = useAppStore((state) => state.selectedProfile);
  const closeMiniProfile = useAppStore((state) => state.closeMiniProfile);
  const toggleFollow = useAppStore((state) => state.toggleFollow);
  const startDirectMessage = useAppStore((state) => state.startDirectMessage);
  const inviteUserToEvent = useAppStore((state) => state.inviteUserToEvent);
  const currentUser = useAppStore((state) => state.currentUser);

  return (
    <AnimatePresence>
      {user ? (
        <motion.div
          className="mini-profile-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeMiniProfile}
        >
          <motion.article
            className="mini-profile-card"
            variants={cardPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mini-profile-card__cover">
              <Image
                src={user.cover}
                alt={`${user.name} kapak`}
                fill
                sizes="(max-width: 460px) 100vw, 460px"
              />
              <IconButton label="Kapat" onClick={closeMiniProfile}>
                <X size={19} />
              </IconButton>
            </div>

            <div className="mini-profile-card__body">
              <div className="mini-profile-card__identity">
                <span className="mini-profile-card__avatar" style={{ background: getRankGradient(user.rank) }}>
                  <Image src={user.avatar} alt={`${user.name} profil`} width={86} height={86} />
                  <i className={cn(user.online && "is-online")} />
                </span>
                <div>
                  <h2>
                    {user.name}
                    {user.verified ? <BadgeCheck size={18} /> : null}
                  </h2>
                  <p>@{user.username}</p>
                </div>
              </div>

              <div className="mini-profile-card__aura" style={{ borderColor: "rgba(255, 106, 0, 0.42)" }}>
                <Zap size={17} />
                {user.aura}
              </div>

              <div className="mini-profile-card__level">
                <div>
                  <span>Level {user.level}</span>
                  <strong>{user.rank}</strong>
                </div>
                <ProgressBar value={getXpProgress(user.xp, user.nextLevelXp)} />
                <small>
                  {formatCompact(user.xp)} / {formatCompact(user.nextLevelXp)} XP
                </small>
              </div>

              <div className="mini-profile-card__stats">
                <span>
                  <b>{formatCompact(user.stats.followers)}</b>
                  Takipci
                </span>
                <span>
                  <b>{user.stats.streak}</b>
                  Seri
                </span>
                <span>
                  <b>%{user.trustScore}</b>
                  Guven
                </span>
              </div>

              <div className="mini-profile-card__sports">
                {user.sports.map((sport) => (
                  <span key={sport}>{sport}</span>
                ))}
              </div>

              <div className="mini-profile-card__badges">
                {user.badges.map((badge) => (
                  <span key={badge.id} className={`badge badge--${badge.tone}`}>
                    <ShieldCheck size={15} />
                    {badge.title}
                  </span>
                ))}
              </div>

              <div className="mini-profile-card__actions">
                <GlowButton
                  icon={<UserPlus size={18} />}
                  disabled={currentUser?.id === user.id}
                  onClick={() => void toggleFollow(user.id)}
                >
                  {user.followedByMe ? "Takipte" : currentUser?.id === user.id ? "Sen" : "Takip et"}
                </GlowButton>
                <GlowButton
                  variant="ghost"
                  icon={<MessageCircle size={18} />}
                  onClick={() => startDirectMessage(user, `${user.name} ile spor partneri sohbeti`)}
                >
                  Mesaj
                </GlowButton>
                <GlowButton
                  variant="ghost"
                  icon={<CalendarPlus size={18} />}
                  onClick={() => inviteUserToEvent(user)}
                >
                  Davet
                </GlowButton>
              </div>
            </div>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
