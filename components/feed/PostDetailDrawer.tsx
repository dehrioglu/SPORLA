"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { BadgeCheck, Bookmark, Heart, MessageCircle, Repeat2, Send, Share2, Trophy, X } from "lucide-react";
import { cardPop } from "@/animations/motion";
import { GlowButton } from "@/components/ui/GlowButton";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { users } from "@/constants/mockData";
import { useAppStore } from "@/store/useAppStore";
import type { PostComment } from "@/types";
import { cn } from "@/utils/classNames";
import { formatCompact, getRankGradient, getXpProgress } from "@/utils/ranks";

const emptyComments: PostComment[] = [];

export function PostDetailDrawer() {
  const [comment, setComment] = useState("");
  const commentInputRef = useRef<HTMLInputElement>(null);
  const post = useAppStore((state) => state.selectedPost);
  const commentsByPost = useAppStore((state) => state.commentsByPost);
  const isCommentSyncing = useAppStore((state) => state.isCommentSyncing);
  const closePostDetail = useAppStore((state) => state.closePostDetail);
  const openMiniProfile = useAppStore((state) => state.openMiniProfile);
  const toggleLike = useAppStore((state) => state.toggleLike);
  const toggleSave = useAppStore((state) => state.toggleSave);
  const registerShare = useAppStore((state) => state.registerShare);
  const repostPost = useAppStore((state) => state.repostPost);
  const loadComments = useAppStore((state) => state.loadComments);
  const addComment = useAppStore((state) => state.addComment);
  const comments = post ? commentsByPost[post.id] ?? emptyComments : emptyComments;
  const likedBy = post ? [post.user, ...users.filter((user) => user.id !== post.user.id)].slice(0, 3) : [];

  useEffect(() => {
    if (post) {
      void loadComments(post.id);
    }
  }, [loadComments, post]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!post || !comment.trim()) {
      return;
    }

    await addComment(post.id, comment);
    setComment("");
  }

  async function handleShare() {
    if (!post) {
      return;
    }

    registerShare(post.id);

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
      // Share dialogs can be closed without breaking the in-app action.
    }
  }

  function handleRepost() {
    if (!post) {
      return;
    }

    repostPost(post.id);
    closePostDetail();
  }

  return (
    <AnimatePresence>
      {post ? (
        <motion.div
          className="post-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closePostDetail}
        >
          <motion.article
            className="post-detail-drawer"
            variants={cardPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="post-detail-drawer__header">
              <button type="button" className="post-user" onClick={() => openMiniProfile(post.user)}>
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
              <IconButton label="Kapat" onClick={closePostDetail}>
                <X size={19} />
              </IconButton>
            </header>

            <div className="post-detail-drawer__media">
              {post.mediaType === "video" ? (
                <video src={post.mediaUrl} controls playsInline preload="metadata" />
              ) : (
                <Image
                  src={post.mediaUrl}
                  alt={`${post.user.name} spor paylasimi`}
                  fill
                  sizes="(max-width: 520px) 100vw, 520px"
                />
              )}
            </div>

            <section className="post-detail-drawer__content">
              <div className="post-detail-drawer__workout">
                <span>{post.workout.type}</span>
                {post.workout.duration ? <span>{post.workout.duration}</span> : null}
                {post.workout.distance ? <span>{post.workout.distance}</span> : null}
                {post.workout.pr ? (
                  <span>
                    <Trophy size={14} />
                    {post.workout.pr}
                  </span>
                ) : null}
              </div>

              <p>{post.caption}</p>

              <div className="post-detail-drawer__xp">
                <span>Profil XP</span>
                <ProgressBar value={getXpProgress(post.user.xp, post.user.nextLevelXp)} />
                <b>{post.user.level}</b>
              </div>

              <div className="post-detail-drawer__social-proof">
                <div>
                  {likedBy.map((user) => (
                    <button key={user.id} type="button" onClick={() => openMiniProfile(user)}>
                      <Image src={user.avatar} alt={`${user.name} profil`} width={28} height={28} />
                    </button>
                  ))}
                </div>
                <span>{formatCompact(post.likes)} sporcu begendi</span>
              </div>

              <div className="post-detail-drawer__tags">
                {post.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>

              <div className="post-detail-drawer__actions">
                <button
                  type="button"
                  className={cn(post.liked && "is-liked")}
                  onClick={() => void toggleLike(post.id)}
                >
                  <Heart size={19} fill={post.liked ? "currentColor" : "none"} />
                  {formatCompact(post.likes)}
                </button>
                <button type="button" onClick={() => commentInputRef.current?.focus()}>
                  <MessageCircle size={19} />
                  {formatCompact(post.comments)}
                </button>
                <button type="button" onClick={() => void handleShare()}>
                  <Share2 size={19} />
                  Paylas
                </button>
                <button type="button" onClick={handleRepost}>
                  <Repeat2 size={19} />
                  Repost
                </button>
                <button
                  type="button"
                  className={cn(post.saved && "is-saved")}
                  onClick={() => void toggleSave(post.id)}
                >
                  <Bookmark size={19} fill={post.saved ? "currentColor" : "none"} />
                  {post.saved ? "Kayitli" : "Kaydet"}
                </button>
              </div>
            </section>

            <section className="comment-panel">
              <div className="section-head">
                <h2>Yorumlar</h2>
                <span>{isCommentSyncing ? "Yukleniyor" : `${comments.length} yorum`}</span>
              </div>

              <div className="comment-list">
                {comments.map((item) => (
                  <article key={item.id} className="comment-item">
                    <button type="button" onClick={() => openMiniProfile(item.author)}>
                      <Image src={item.author.avatar} alt={`${item.author.name} profil`} width={36} height={36} />
                    </button>
                    <div>
                      <strong>{item.author.name}</strong>
                      <p>{item.body}</p>
                      <small>{item.createdAt}</small>
                    </div>
                  </article>
                ))}
                {!isCommentSyncing && !comments.length ? (
                  <div className="comment-empty">Ilk yorumu sen yaz.</div>
                ) : null}
              </div>

              <form className="comment-form" onSubmit={(event) => void handleSubmit(event)}>
                <input
                  ref={commentInputRef}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Yorum yaz..."
                />
                <GlowButton icon={<Send size={16} />} type="submit" disabled={!comment.trim()}>
                  Gonder
                </GlowButton>
              </form>
            </section>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
