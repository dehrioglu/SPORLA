"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BrainCircuit, CheckCircle2, Crown, Search, X } from "lucide-react";
import { fadeInUp } from "@/animations/motion";
import { AuthFlow } from "@/components/auth/AuthFlow";
import { SporlaMark } from "@/components/brand/SporlaLogo";
import { EventDetailDrawer } from "@/components/events/EventDetailDrawer";
import { BottomNav } from "@/components/navigation/BottomNav";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { PostDetailDrawer } from "@/components/feed/PostDetailDrawer";
import { IconButton } from "@/components/ui/IconButton";
import { DirectMessageDrawer } from "@/components/messages/DirectMessageDrawer";
import { PremiumPanel } from "@/components/premium/PremiumPanel";
import { UserMiniProfileCard } from "@/components/profile/UserMiniProfileCard";
import { useAuthBootstrap } from "@/hooks/useAuthBootstrap";
import { useAppStore } from "@/store/useAppStore";
import { CalendarScreen } from "@/screens/CalendarScreen";
import { CreateScreen } from "@/screens/CreateScreen";
import { ExploreScreen } from "@/screens/ExploreScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";

export function AppShell() {
  useAuthBootstrap();

  const [splashVisible, setSplashVisible] = useState(true);
  const authReady = useAppStore((state) => state.authReady);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const activeTab = useAppStore((state) => state.activeTab);
  const setActiveTab = useAppStore((state) => state.setActiveTab);

  useEffect(() => {
    if (!authReady) {
      return;
    }

    const timer = window.setTimeout(() => setSplashVisible(false), 1900);

    return () => window.clearTimeout(timer);
  }, [authReady]);

  if (!authReady || splashVisible) {
    return (
      <main className="mobile-shell mobile-shell--splash">
        <BrandSplash loading={!authReady} />
      </main>
    );
  }

  if (!isAuthenticated) {
    return <AuthFlow />;
  }

  return (
    <main className="mobile-shell">
      <AppHeader />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0, y: 8, transition: { duration: 0.18 } }}
          className="screen-stack"
        >
          {activeTab === "feed" ? <HomeScreen /> : null}
          {activeTab === "discover" ? <ExploreScreen /> : null}
          {activeTab === "create" ? <CreateScreen /> : null}
          {activeTab === "calendar" ? <CalendarScreen /> : null}
          {activeTab === "profile" ? <ProfileScreen /> : null}
        </motion.div>
      </AnimatePresence>

      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
      <ActionNotice />
      <GlobalRewardOverlay />
      <UserMiniProfileCard />
      <PostDetailDrawer />
      <EventDetailDrawer />
      <DirectMessageDrawer />
      <NotificationCenter />
      <PremiumPanel />
    </main>
  );
}

function BrandSplash({ loading }: { loading: boolean }) {
  return (
    <motion.section
      className="brand-splash"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="brand-splash__orb"
        initial={{ scale: 0.78, rotate: -8, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 190, damping: 18 }}
      >
        <SporlaMark size="xl" />
        <i />
      </motion.div>
      <motion.div
        className="brand-splash__text"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.38, duration: 0.44 }}
      >
        <strong>SPORLA</strong>
        <span>{loading ? "Yukleniyor" : "Sporcularin dijital dunyasi aciliyor"}</span>
      </motion.div>
      <motion.div
        className="brand-splash__bar"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: loading ? 1.2 : 1.65, ease: "easeInOut" }}
      />
    </motion.section>
  );
}

function ActionNotice() {
  const actionNotice = useAppStore((state) => state.actionNotice);
  const clearActionNotice = useAppStore((state) => state.clearActionNotice);

  useEffect(() => {
    if (!actionNotice) {
      return;
    }

    const timer = window.setTimeout(clearActionNotice, 2600);

    return () => window.clearTimeout(timer);
  }, [actionNotice, clearActionNotice]);

  return (
    <AnimatePresence>
      {actionNotice ? (
        <motion.div
          className="action-notice glass"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
        >
          {actionNotice}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function AppHeader() {
  const unreadCount = useAppStore((state) => state.notifications.filter((notification) => notification.unread).length);
  const setActiveTab = useAppStore((state) => state.setActiveTab);
  const setHomeMode = useAppStore((state) => state.setHomeMode);
  const openNotificationCenter = useAppStore((state) => state.openNotificationCenter);
  const openPremiumPanel = useAppStore((state) => state.openPremiumPanel);

  return (
    <header className="app-header">
      <button
        type="button"
        className="app-logo"
        aria-label="SPORLA ana sayfa"
        onClick={() => setHomeMode("feed")}
      >
        <SporlaMark size="sm" />
        <strong>SPORLA</strong>
      </button>

      <div className="app-header__actions">
        <IconButton label="AI koc" onClick={() => setHomeMode("ai")}>
          <BrainCircuit size={19} />
        </IconButton>
        <IconButton label="Ara" onClick={() => setActiveTab("discover")}>
          <Search size={19} />
        </IconButton>
        <IconButton
          label="Bildirimler"
          active={unreadCount > 0}
          className="notification-button"
          onClick={openNotificationCenter}
        >
          <Bell size={19} />
          {unreadCount ? <b>{unreadCount}</b> : null}
        </IconButton>
        <IconButton label="Premium" onClick={openPremiumPanel}>
          <Crown size={19} />
        </IconButton>
      </div>
    </header>
  );
}

function GlobalRewardOverlay() {
  const reward = useAppStore((state) => state.rewardFlash);
  const clearRewardFlash = useAppStore((state) => state.clearRewardFlash);

  useEffect(() => {
    if (!reward) {
      return;
    }

    const timer = window.setTimeout(clearRewardFlash, 4200);

    return () => window.clearTimeout(timer);
  }, [clearRewardFlash, reward]);

  return (
    <AnimatePresence>
      {reward ? (
        <motion.aside
          key={reward.id}
          className="reward-overlay glass"
          initial={{ opacity: 0, y: -18, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.94 }}
        >
          <i className="reward-overlay__ring" />
          <span className="reward-overlay__icon">
            <CheckCircle2 size={24} />
          </span>
          <div>
            <strong>{reward.title}</strong>
            <p>
              +{reward.xp} XP - +{reward.coin} coin - {reward.statLabel} +{reward.statGain}
            </p>
            <small>{reward.description}</small>
          </div>
          <IconButton label="Odulu kapat" onClick={clearRewardFlash}>
            <X size={17} />
          </IconButton>
          <em />
          <em />
          <em />
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
