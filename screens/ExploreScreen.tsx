"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  Bike,
  CalendarPlus,
  Dumbbell,
  Map,
  MapPin,
  MessageCircle,
  Navigation,
  SlidersHorizontal,
  Sparkles,
  Users
} from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { users } from "@/constants/mockData";
import { useAppStore } from "@/store/useAppStore";
import type { EventItem, Sport, UserProfile } from "@/types";
import { getRankGradient } from "@/utils/ranks";

const sportFilters: Array<Sport | "Tumu"> = ["Tumu", "Fitness", "Pilates", "Bisiklet"];
const levelFilters = ["Tumu", "Active", "Athlete", "Warrior", "Elite"] as const;

export function ExploreScreen() {
  const [cityFilter, setCityFilter] = useState<"Istanbul" | "Tumu">("Istanbul");
  const [sportFilter, setSportFilter] = useState<Sport | "Tumu">("Tumu");
  const [levelFilter, setLevelFilter] = useState<(typeof levelFilters)[number]>("Tumu");
  const [showFilters, setShowFilters] = useState(false);
  const currentUser = useAppStore((state) => state.currentUser);
  const events = useAppStore((state) => state.events);
  const openMiniProfile = useAppStore((state) => state.openMiniProfile);
  const openEventDetail = useAppStore((state) => state.openEventDetail);
  const joinEvent = useAppStore((state) => state.joinEvent);
  const startDirectMessage = useAppStore((state) => state.startDirectMessage);
  const inviteUserToEvent = useAppStore((state) => state.inviteUserToEvent);

  const allPartnerMatches = useMemo(
    () =>
      users
        .filter((user) => user.id !== currentUser?.id)
        .map((user, index) => ({
          user,
          score: 94 - index * 5,
          reason: getPartnerReason(user, sportFilter)
        })),
    [currentUser?.id, sportFilter]
  );

  const partnerMatches = useMemo(
    () =>
      allPartnerMatches
        .filter(({ user }) => cityFilter === "Tumu" || user.city === cityFilter)
        .filter(({ user }) => sportFilter === "Tumu" || user.sports.includes(sportFilter))
        .filter(({ user }) => levelFilter === "Tumu" || user.rank === levelFilter),
    [allPartnerMatches, cityFilter, levelFilter, sportFilter]
  );

  const visiblePartnerMatches = partnerMatches.length > 0 ? partnerMatches : allPartnerMatches;

  const filteredEvents = useMemo(
    () =>
      events
        .filter((event) => cityFilter === "Tumu" || event.city === cityFilter)
        .filter((event) => sportFilter === "Tumu" || event.sport === sportFilter)
        .filter((event) => levelFilter === "Tumu" || event.level === levelFilter)
        .sort((first, second) => second.matchRate - first.matchRate),
    [cityFilter, events, levelFilter, sportFilter]
  );

  function cycleSport() {
    const currentIndex = sportFilters.indexOf(sportFilter);
    setSportFilter(sportFilters[(currentIndex + 1) % sportFilters.length]);
  }

  function cycleLevel() {
    const currentIndex = levelFilters.indexOf(levelFilter);
    setLevelFilter(levelFilters[(currentIndex + 1) % levelFilters.length]);
  }

  function resetFilters() {
    setCityFilter("Istanbul");
    setSportFilter("Tumu");
    setLevelFilter("Tumu");
    setShowFilters(false);
  }

  const topEvent = filteredEvents[0] ?? events[0];

  return (
    <section className="discover-screen">
      <div className="screen-title">
        <span>Kesfet</span>
        <h1>Yakindaki sporcular ve etkinlikler</h1>
      </div>

      <section className="discover-hero glass">
        <div>
          <span>
            <Sparkles size={16} />
            AI eslesme motoru
          </span>
          <strong>{visiblePartnerMatches[0]?.score ?? topEvent?.matchRate ?? 90}% partner uyumu bulundu</strong>
          <p>Konum, spor dali, seviye ve hedef ritmine gore partner ve etkinlik onerileri.</p>
        </div>
        <GlowButton variant="ghost" icon={<Navigation size={18} />} onClick={() => topEvent && openEventDetail(topEvent)}>
          En yakin
        </GlowButton>
      </section>

      <div className="filter-bar glass">
        <button
          type="button"
          className={cityFilter === "Istanbul" ? "is-active" : ""}
          onClick={() => setCityFilter((value) => (value === "Istanbul" ? "Tumu" : "Istanbul"))}
        >
          <MapPin size={17} />
          {cityFilter}
        </button>
        <button type="button" className={sportFilter !== "Tumu" ? "is-active" : ""} onClick={cycleSport}>
          <Dumbbell size={17} />
          {sportFilter}
        </button>
        <button type="button" className={showFilters ? "is-active" : ""} onClick={() => setShowFilters((value) => !value)}>
          <SlidersHorizontal size={17} />
          Filtre
        </button>
      </div>

      {showFilters ? (
        <div className="discover-filter-panel glass">
          <button type="button" onClick={cycleLevel}>
            Seviye: {levelFilter}
          </button>
          <button type="button" onClick={() => setSportFilter("Fitness")}>
            Gym partner
          </button>
          <button type="button" onClick={resetFilters}>
            Sifirla
          </button>
        </div>
      ) : null}

      <div className="map-panel glass">
        <div className="map-panel__grid" />
        {filteredEvents.slice(0, 3).map((event, index) => (
          <button
            key={event.id}
            type="button"
            className={`map-pin-button map-pin-button--${index + 1}`}
            onClick={() => openEventDetail(event)}
            aria-label={`${event.title} harita pini`}
          >
            <span />
          </button>
        ))}
        {visiblePartnerMatches.slice(0, 3).map(({ user, score }, index) => (
          <AvatarMapPin
            key={user.id}
            user={user}
            score={score}
            index={index}
            onClick={() => openMiniProfile(user)}
          />
        ))}
        <div className="map-athlete-bubbles">
          {visiblePartnerMatches.slice(0, 2).map(({ user, score }) => (
            <button key={user.id} type="button" onClick={() => openMiniProfile(user)}>
              <Image src={user.avatar} alt={`${user.name} harita avatar`} width={30} height={30} />
              <span>%{score}</span>
            </button>
          ))}
        </div>
        <div className="map-panel__live-count">
          <Map size={20} />
          {filteredEvents.length} canli nokta
        </div>
      </div>

      <div className="section-head">
        <h2>%90+ uyumlu partnerler</h2>
        <button type="button" onClick={resetFilters}>
          Tumu
        </button>
      </div>

      <div className="athlete-list">
        {visiblePartnerMatches.map(({ user, score, reason }) => (
          <PartnerCard
            key={user.id}
            user={user}
            score={score}
            reason={reason}
            onProfile={() => openMiniProfile(user)}
            onMessage={() => startDirectMessage(user, `${score}% uyumlu spor partneri`)}
            onInvite={() => inviteUserToEvent(user, topEvent?.id)}
          />
        ))}
      </div>

      <div className="section-head">
        <h2>Yakindaki etkinlikler</h2>
        <button type="button" onClick={() => topEvent && openEventDetail(topEvent)}>
          Harita
        </button>
      </div>

      <div className="event-list">
        {filteredEvents.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onOpen={() => openEventDetail(event)}
            onJoin={() => joinEvent(event.id)}
            onMessage={() => startDirectMessage(event.organizer, `${event.title} organizator sohbeti`)}
          />
        ))}
      </div>
    </section>
  );
}

function AvatarMapPin({
  user,
  score,
  index,
  onClick
}: {
  user: UserProfile;
  score: number;
  index: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`avatar-map-pin avatar-map-pin--${index + 1}`}
      data-avatar-kind="profile-photo"
      onClick={onClick}
      aria-label={`${user.name} avatar harita pini`}
    >
      <span>
        <Image src={user.avatar} alt={`${user.name} avatar`} width={42} height={42} />
      </span>
      <b>%{score}</b>
    </button>
  );
}

function PartnerCard({
  user,
  score,
  reason,
  onProfile,
  onMessage,
  onInvite
}: {
  user: UserProfile;
  score: number;
  reason: string;
  onProfile: () => void;
  onMessage: () => void;
  onInvite: () => void;
}) {
  return (
    <article className="athlete-card glass">
      <button type="button" className="athlete-card__profile" onClick={onProfile}>
        <span className="athlete-card__avatar" style={{ background: getRankGradient(user.rank) }}>
          <Image src={user.avatar} alt={`${user.name} profil`} width={56} height={56} />
        </span>
      </button>
      <div>
        <strong>
          {user.name}
          {user.verified ? <BadgeCheck size={15} /> : null}
        </strong>
        <p>
          {user.sports.slice(0, 2).join(" - ")} - {user.rank}
        </p>
        <small>{reason}</small>
        <ProgressBar value={score} />
        <div className="athlete-card__actions">
          <button type="button" onClick={onMessage}>
            <MessageCircle size={15} />
            Mesaj
          </button>
          <button type="button" onClick={onInvite}>
            <CalendarPlus size={15} />
            Davet
          </button>
        </div>
      </div>
      <b>%{score}</b>
    </article>
  );
}

function EventCard({
  event,
  onOpen,
  onJoin,
  onMessage
}: {
  event: EventItem;
  onOpen: () => void;
  onJoin: () => void;
  onMessage: () => void;
}) {
  return (
    <article className="event-card glass">
      <button type="button" className="event-card__icon" onClick={onOpen} aria-label={`${event.title} detay`}>
        {event.sport === "Bisiklet" ? <Bike size={21} /> : <Users size={21} />}
      </button>
      <div>
        <button type="button" className="event-card__title" onClick={onOpen}>
          <strong>{event.title}</strong>
        </button>
        <p>
          {event.district} - {event.date} {event.time} - {event.distanceKm.toFixed(1)} km
        </p>
        <span>
          {event.joined}/{event.limit} katilimci - %{event.matchRate} uyum
        </span>
      </div>
      <div className="event-card__actions">
        <GlowButton variant={event.joinedByMe ? "ghost" : "primary"} onClick={onJoin}>
          {event.joinedByMe ? "Takvimde" : "Katil"}
        </GlowButton>
        <button type="button" onClick={onMessage}>
          <MessageCircle size={16} />
        </button>
      </div>
    </article>
  );
}

function getPartnerReason(user: UserProfile, sportFilter: Sport | "Tumu") {
  if (sportFilter !== "Tumu" && user.sports.includes(sportFilter)) {
    return `${sportFilter} hedefinize uygun antrenman ritmi`;
  }

  if (user.online) {
    return "Online, bugun partner ariyor";
  }

  return "Seviye ve hedef ritmi yakin";
}
