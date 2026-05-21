"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AiCoachScreen } from "@/components/ai/AiCoachScreen";
import { PostCard } from "@/components/feed/PostCard";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { users } from "@/constants/mockData";
import { useAppStore } from "@/store/useAppStore";
import { getRankGradient } from "@/utils/ranks";

export function HomeScreen() {
  const mode = useAppStore((state) => state.homeMode);
  const currentUser = useAppStore((state) => state.currentUser);
  const posts = useAppStore((state) => state.posts);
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
      {mode === "ai" ? (
        <AiCoachScreen />
      ) : (
        <>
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
