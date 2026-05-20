"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, BrainCircuit, CalendarDays, Crown, MessageCircle, Search, ShieldCheck, X } from "lucide-react";
import { cardPop } from "@/animations/motion";
import { GlowButton } from "@/components/ui/GlowButton";
import { IconButton } from "@/components/ui/IconButton";
import { useAppStore } from "@/store/useAppStore";
import type { NotificationItem } from "@/types";
import { cn } from "@/utils/classNames";

export function NotificationCenter() {
  const isOpen = useAppStore((state) => state.isNotificationCenterOpen);
  const notifications = useAppStore((state) => state.notifications);
  const events = useAppStore((state) => state.events);
  const posts = useAppStore((state) => state.posts);
  const closeNotificationCenter = useAppStore((state) => state.closeNotificationCenter);
  const markNotificationsRead = useAppStore((state) => state.markNotificationsRead);
  const activatePresentationMode = useAppStore((state) => state.activatePresentationMode);
  const setActiveTab = useAppStore((state) => state.setActiveTab);
  const setHomeMode = useAppStore((state) => state.setHomeMode);
  const openEventDetail = useAppStore((state) => state.openEventDetail);
  const openPremiumPanel = useAppStore((state) => state.openPremiumPanel);
  const startDirectMessage = useAppStore((state) => state.startDirectMessage);
  const unreadCount = notifications.filter((notification) => notification.unread).length;

  function handleNotification(notification: NotificationItem) {
    if (notification.action === "ai") {
      setHomeMode("ai");
    }

    if (notification.action === "calendar") {
      setActiveTab("calendar");
    }

    if (notification.action === "discover") {
      setActiveTab("discover");
    }

    if (notification.action === "feed") {
      setHomeMode("feed");
    }

    if (notification.action === "profile") {
      setActiveTab("profile");
    }

    if (notification.action === "premium") {
      openPremiumPanel();
    }

    if (notification.action === "event") {
      const event = events.find((item) => item.id === notification.eventId) ?? events[0];

      if (event) {
        openEventDetail(event);
      }
    }

    if (notification.action === "dm") {
      const user = posts.find((post) => post.user.id === notification.userId)?.user ?? events[0]?.organizer;

      if (user) {
        startDirectMessage(user, "Bildirimden acilan sohbet");
      }
    }
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="notification-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeNotificationCenter}
        >
          <motion.article
            className="notification-center glass"
            variants={cardPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="notification-center__header">
              <div>
                <span>
                  <Bell size={16} />
                  {unreadCount} yeni bildirim
                </span>
                <h2>Canli merkez</h2>
              </div>
              <IconButton label="Bildirimleri kapat" onClick={closeNotificationCenter}>
                <X size={19} />
              </IconButton>
            </header>

            <section className="notification-center__actions">
              <GlowButton icon={<ShieldCheck size={17} />} onClick={activatePresentationMode}>
                Sunum modu
              </GlowButton>
              <GlowButton variant="ghost" icon={<Crown size={17} />} onClick={openPremiumPanel}>
                Premium
              </GlowButton>
              <GlowButton variant="ghost" icon={<Bell size={17} />} onClick={markNotificationsRead}>
                Okundu
              </GlowButton>
            </section>

            <section className="notification-list">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  className={cn(
                    "notification-item",
                    `notification-item--${notification.tone}`,
                    notification.unread && "notification-item--unread"
                  )}
                  onClick={() => handleNotification(notification)}
                >
                  <span>{getNotificationIcon(notification)}</span>
                  <div>
                    <strong>{notification.title}</strong>
                    <p>{notification.body}</p>
                    <small>{notification.createdAt}</small>
                  </div>
                  {notification.unread ? <i /> : null}
                </button>
              ))}
            </section>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function getNotificationIcon(notification: NotificationItem) {
  if (notification.action === "ai") {
    return <BrainCircuit size={18} />;
  }

  if (notification.action === "calendar" || notification.action === "event") {
    return <CalendarDays size={18} />;
  }

  if (notification.action === "dm") {
    return <MessageCircle size={18} />;
  }

  if (notification.action === "premium") {
    return <Crown size={18} />;
  }

  if (notification.action === "discover") {
    return <Search size={18} />;
  }

  return <Bell size={18} />;
}
