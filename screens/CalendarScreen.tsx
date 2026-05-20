"use client";

import { CalendarDays, Clock, MapPin, MessageCircle, Plus, Trophy, Users } from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAppStore } from "@/store/useAppStore";

export function CalendarScreen() {
  const events = useAppStore((state) => state.events);
  const openEventDetail = useAppStore((state) => state.openEventDetail);
  const joinEvent = useAppStore((state) => state.joinEvent);
  const createDemoEvent = useAppStore((state) => state.createDemoEvent);
  const startDirectMessage = useAppStore((state) => state.startDirectMessage);
  const joinedEvents = events.filter((event) => event.joinedByMe);
  const weekLoad = Math.min(100, events.reduce((sum, event) => sum + event.matchRate, 0) / Math.max(events.length, 1));

  return (
    <section className="calendar-screen">
      <div className="screen-title">
        <span>Takvim</span>
        <h1>Etkinlikler ve streak korumasi</h1>
      </div>

      <div className="calendar-hero glass">
        <div>
          <span>
            <CalendarDays size={17} />
            Bu hafta
          </span>
          <strong>{events.length} etkinlik, {joinedEvents.length} takvimde</strong>
          <p>Streak riskin dusuk. Etkinlige katilinca AI planin otomatik dengelenir.</p>
        </div>
        <GlowButton icon={<Plus size={18} />} onClick={createDemoEvent}>
          Etkinlik kur
        </GlowButton>
      </div>

      <section className="calendar-summary glass">
        <div>
          <Trophy size={18} />
          <span>Haftalik sosyal yuk</span>
          <strong>%{Math.round(weekLoad)}</strong>
        </div>
        <ProgressBar value={weekLoad} />
      </section>

      <div className="timeline-list">
        {events.map((event) => (
          <article key={event.id} className={`timeline-card glass${event.joinedByMe ? " timeline-card--joined" : ""}`}>
            <button type="button" className="timeline-card__date" onClick={() => openEventDetail(event)}>
              <span>{event.date.slice(0, 3)}</span>
              <strong>{event.time}</strong>
            </button>
            <div>
              <button type="button" className="timeline-card__title" onClick={() => openEventDetail(event)}>
                <h2>{event.title}</h2>
              </button>
              <p>
                <MapPin size={15} />
                {event.venue}, {event.district}
              </p>
              <p>
                <Clock size={15} />
                {event.level} seviye - +{event.xpReward} XP
              </p>
              <ProgressBar value={(event.joined / event.limit) * 100} />
              <small>
                <Users size={14} />
                {event.joined}/{event.limit} katilimci
              </small>
              <div className="timeline-card__actions">
                <GlowButton variant={event.joinedByMe ? "ghost" : "primary"} onClick={() => joinEvent(event.id)}>
                  {event.joinedByMe ? "Takvimde" : "Katil"}
                </GlowButton>
                <button
                  type="button"
                  onClick={() => startDirectMessage(event.organizer, `${event.title} organizator sohbeti`)}
                >
                  <MessageCircle size={16} />
                  Yaz
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
