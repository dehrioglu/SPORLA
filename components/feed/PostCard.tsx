"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  BadgeCheck,
  Bookmark,
  Flag,
  Flame,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Play,
  Repeat2,
  Share2,
  Trophy
} from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { FeedPost } from "@/types";
import { formatCompact, getRankGradient, getXpProgress } from "@/utils/ranks";

type PostCardProps = {
  post: FeedPost;
  onProfilePress: () => void;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onSharePost: () => void;
  onRepost: () => void;
  onOpenDetails: () => void;
};

export function PostCard({
  post,
  onProfilePress,
  onToggleLike,
  onToggleSave,
  onSharePost,
  onRepost,
  onOpenDetails
}: PostCardProps) {
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const xpProgress = getXpProgress(post.user.xp, post.user.nextLevelXp);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2200);
  }

  async function handleShare() {
    onSharePost();

    const shareText = `${post.user.name} SPORLA paylasimi: ${post.caption}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "SPORLA",
          text: shareText,
          url: window.location.href
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // Share dialogs can be closed by the user; the in-app action still counts.
    }

    showNotice("Paylasim baglantisi hazir");
  }

  function handleRepost() {
    onRepost();
    showNotice("Repost akisa eklendi");
  }

  function handleReport() {
    setMenuOpen(false);
    showNotice("Rapor demo kuyruguna alindi");
  }

  function handleDoubleLike() {
    if (!post.liked) {
      onToggleLike();
    }

    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  }

  return (
    <motion.article
      layout
      className="post-card glass"
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <header className="post-card__header">
        <button type="button" className="post-user" onClick={onProfilePress}>
          <span className="avatar-wrap" style={{ background: getRankGradient(post.user.rank) }}>
            <Image src={post.user.avatar} alt={`${post.user.name} profil`} width={52} height={52} />
            <i className={post.user.online ? "is-online" : ""} />
          </span>
          <span>
            <strong>
              {post.user.name}
              {post.user.verified ? <BadgeCheck size={15} /> : null}
            </strong>
            <small>
              Lv. {post.user.level} • {post.user.rank} • {post.createdAt}
            </small>
          </span>
        </button>

        <IconButton label="Post menusu" onClick={() => setMenuOpen((value) => !value)}>
          <MoreHorizontal size={20} />
        </IconButton>

        {menuOpen ? (
          <motion.div
            className="post-card__menu glass"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <button type="button" onClick={onProfilePress}>
              Profil karti
            </button>
            <button type="button" onClick={onOpenDetails}>
              Post detaylari
            </button>
            <button type="button" onClick={handleReport}>
              <Flag size={15} />
              Raporla
            </button>
          </motion.div>
        ) : null}
      </header>

      <button
        type="button"
        className="post-card__media"
        onClick={onOpenDetails}
        onDoubleClick={handleDoubleLike}
      >
        {post.mediaType === "video" ? (
          <video src={post.mediaUrl} muted loop playsInline preload="metadata" />
        ) : (
          <Image
            src={post.mediaUrl}
            alt={`${post.user.name} spor paylasimi`}
            fill
            sizes="(max-width: 510px) 100vw, 510px"
          />
        )}
        <span className="post-card__media-top">
          <span>
            <Flame size={15} />
            {post.workout.distance ? `${post.workout.distance} ${post.workout.type}` : post.workout.type}
          </span>
          {post.mediaType === "video" ? (
            <b>
              <Play size={13} fill="currentColor" />
              Video
            </b>
          ) : null}
        </span>
        <div className="post-card__media-glow" />
        {heartBurst ? (
          <motion.i
            className="post-card__heart-burst"
            initial={{ scale: 0.25, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.4, opacity: 0 }}
          >
            <Heart size={86} fill="currentColor" />
          </motion.i>
        ) : null}
      </button>

      <footer className="post-card__actions">
        <button
          type="button"
          className={post.liked ? "is-liked" : ""}
          aria-label="Begen"
          onClick={onToggleLike}
        >
          <Heart size={21} fill={post.liked ? "currentColor" : "none"} />
          {formatCompact(post.likes)}
        </button>
        <button type="button" aria-label="Yorumlar" onClick={onOpenDetails}>
          <MessageCircle size={21} />
          {formatCompact(post.comments)}
        </button>
        <button type="button" aria-label="Paylas" onClick={() => void handleShare()}>
          <Share2 size={21} />
          {formatCompact(post.shares)}
        </button>
        <button type="button" aria-label="Repost" onClick={handleRepost}>
          <Repeat2 size={21} />
        </button>
        <button type="button" aria-label="Kaydet" className={post.saved ? "is-saved" : ""} onClick={onToggleSave}>
          <Bookmark size={21} fill={post.saved ? "currentColor" : "none"} />
        </button>
      </footer>

      <div className="post-card__caption-line">
        <button type="button" onClick={onProfilePress}>
          @{post.user.username}
        </button>
        <button type="button" onClick={onOpenDetails}>
          {post.caption}
        </button>
      </div>

      <div className="post-card__workout">
        {post.workout.pace ? <span>Tempo {post.workout.pace}</span> : null}
        {post.workout.duration ? <span>{post.workout.duration}</span> : null}
        {post.workout.pr ? (
          <span>
            <Trophy size={15} />
            {post.workout.pr}
          </span>
        ) : null}
        {post.workout.calories ? <span>{post.workout.calories} kcal</span> : null}
      </div>

      <div className="post-card__tags">
        {post.tags.map((tag) => (
          <span key={tag}>#{tag}</span>
        ))}
      </div>

      <div className="post-card__rank">
        <span>XP ilerleme</span>
        <ProgressBar value={xpProgress} />
        <b>{xpProgress}%</b>
      </div>

      {notice ? <div className="post-card__notice">{notice}</div> : null}
    </motion.article>
  );
}
