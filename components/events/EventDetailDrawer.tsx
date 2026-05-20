"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
  CalendarPlus,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Trophy,
  Users,
  X
} from "lucide-react";
import { cardPop } from "@/animations/motion";
import { GlowButton } from "@/components/ui/GlowButton";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAppStore } from "@/store/useAppStore";
import { getRankGradient } from "@/utils/ranks";

export function EventDetailDrawer() {
  const event = useAppStore((state) => state.selectedEvent);
  const closeEventDetail = useAppStore((state) => state.closeEventDetail);
  const joinEvent = useAppStore((state) => state.joinEvent);
  const openMiniProfile = useAppStore((state) => state.openMiniProfile);
  const inviteUserToEvent = useAppStore((state) => state.inviteUserToEvent);
  const startDirectMessage = useAppStore((state) => state.startDirectMessage);

  return (
    <AnimatePresence>
      {event ? (
        <motion.div
          className="event-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeEventDetail}
        >
          <motion.article
            className="event-detail-drawer glass"
            variants={cardPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(item) => item.stopPropagation()}
          >
            <header className="event-detail-hero">
              <div>
                <span>
                  <Trophy size={16} />
                  %{event.matchRate} uyum
                </span>
                <h2>{event.title}</h2>
                <p>{event.description}</p>
              </div>
              <IconButton label="Kapat" onClick={closeEventDetail}>
                <X size={19} />
              </IconButton>
            </header>

            <section className="event-detail-meta">
              <span>
                <Clock size={16} />
                {event.date} {event.time}
              </span>
              <span>
                <MapPin size={16} />
                {event.venue}
              </span>
              <span>
                <Navigation size={16} />
                {event.distanceKm.toFixed(1)} km yakininda
              </span>
              <span>
                <ShieldCheck size={16} />
                {event.level}
              </span>
            </section>

            <section className="event-detail-map">
              <div className="map-panel__grid" />
              <span className="map-pin map-pin--one" />
              <span className="map-pin map-pin--two" />
              <div>
                <MapPin size={18} />
                {event.address}
              </div>
            </section>

            <section className="event-detail-capacity">
              <div>
                <strong>
                  {event.joined}/{event.limit} katilimci
                </strong>
                <span>+{event.xpReward} XP odul</span>
              </div>
              <ProgressBar value={(event.joined / event.limit) * 100} />
            </section>

            <section className="event-detail-participants">
              <div className="section-head">
                <h2>Katilimcilar</h2>
                <span>{event.participants.length} sporcu</span>
              </div>
              <div className="participant-rail">
                {event.participants.map((participant) => (
                  <button
                    key={participant.id}
                    type="button"
                    onClick={() => openMiniProfile(participant)}
                  >
                    <span style={{ background: getRankGradient(participant.rank) }}>
                      <Image
                        src={participant.avatar}
                        alt={`${participant.name} profil`}
                        width={48}
                        height={48}
                      />
                    </span>
                    <small>{participant.username}</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="event-detail-tags">
              {event.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </section>

            <footer className="event-detail-actions">
              <GlowButton icon={<CalendarPlus size={18} />} onClick={() => joinEvent(event.id)}>
                {event.joinedByMe ? "Takvimde" : "Katil"}
              </GlowButton>
              <GlowButton
                variant="ghost"
                icon={<MessageCircle size={18} />}
                onClick={() => startDirectMessage(event.organizer, `${event.title} organizator sohbeti`)}
              >
                Yaz
              </GlowButton>
              <GlowButton
                variant="ghost"
                icon={<Users size={18} />}
                onClick={() => inviteUserToEvent(event.organizer, event.id)}
              >
                Davet
              </GlowButton>
            </footer>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
