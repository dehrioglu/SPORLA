"use client";

/* eslint-disable @next/next/no-img-element */

import { ChangeEvent, useMemo, useRef, useState } from "react";
import {
  Camera,
  Clapperboard,
  Cloud,
  Dumbbell,
  Hash,
  ImagePlus,
  MapPin,
  Sparkles,
  Trophy,
  Upload
} from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { uploadMedia } from "@/services/upload";
import { useAppStore } from "@/store/useAppStore";
import type { Sport } from "@/types";

const demoMedia = [
  "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=82"
];

const sportOptions: Sport[] = ["Fitness", "Koşu", "Basketbol", "Bisiklet", "Pilates", "CrossFit", "Yoga"];

export function CreateScreen() {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [demoIndex, setDemoIndex] = useState(0);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [caption, setCaption] = useState("Bugunku antrenman net: tempo yuksek, form temiz.");
  const [sport, setSport] = useState<Sport>("Fitness");
  const [duration, setDuration] = useState("45 dk");
  const [distance, setDistance] = useState("");
  const [pace, setPace] = useState("");
  const [calories, setCalories] = useState("520");
  const [pr, setPr] = useState("");
  const [tags, setTags] = useState("SPORLA,Progress,Gym");
  const [status, setStatus] = useState("Medya, antrenman ozeti veya PR paylas.");
  const [isPublishing, setPublishing] = useState(false);
  const currentUser = useAppStore((state) => state.currentUser);
  const createFeedPost = useAppStore((state) => state.createFeedPost);

  const postTags = useMemo(
    () =>
      tags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean)
        .slice(0, 6),
    [tags]
  );

  const workoutSummary = useMemo(() => {
    const summary = [duration, distance, pace ? `tempo ${pace}` : "", pr, calories ? `${calories} kcal` : ""]
      .filter(Boolean)
      .join(" - ");

    return summary || "Antrenman verisi ekle";
  }, [calories, distance, duration, pace, pr]);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setStatus("Yukleme hazirlaniyor");
    setMediaType(file.type.startsWith("video/") ? "video" : "image");

    try {
      const url = await uploadMedia(file, "demo-posts");
      setPreview(url);
      setStatus("Bulut yukleme katmani hazir");
    } catch {
      setStatus("Medya okunamadi. Tekrar dene.");
    }
  }

  function applyTemplate(type: "workout" | "pr" | "location" | "run") {
    if (type === "workout") {
      setSport("Fitness");
      setCaption("Bugunku antrenman bitti. Form temiz, tempo yuksek, streak devam.");
      setDuration("52 dk");
      setCalories("620");
      setTags("SPORLA,Workout,Progress,Strength");
      setStatus("Antrenman sonucu sablonu eklendi.");
      return;
    }

    if (type === "pr") {
      setPr("Yeni PR");
      setCaption("Yeni PR geldi. Bir sonraki hedef icin not dustum.");
      setTags("SPORLA,PR,LevelUp,Elite");
      setStatus("PR etiketi posta baglandi.");
      return;
    }

    if (type === "run") {
      setSport("Koşu");
      setDuration("28 dk");
      setDistance("5 km");
      setPace("4:32");
      setCalories("410");
      setCaption("5K temiz akti. Tempo sabit, nefes kontrolu iyi, seviye bari doluyor.");
      setTags("SPORLA,5K,RunClub,Streak");
      setStatus("Kosu ozeti otomatik dolduruldu.");
      return;
    }

    setTags((current) => (current.includes("Kadikoy") ? current : `${current},Kadikoy`));
    setStatus("Konum etiketi eklendi: Istanbul / Kadikoy.");
  }

  function applyDemoMedia() {
    const nextIndex = (demoIndex + 1) % demoMedia.length;
    setDemoIndex(nextIndex);
    setMediaType("image");
    setPreview(demoMedia[nextIndex]);
    setStatus("Sunum icin demo medya secildi.");
  }

  function suggestCaption() {
    const resultLine = [distance, pace ? `tempo ${pace}` : "", pr].filter(Boolean).join(" - ");
    setCaption(
      `${sport} kaydi hazir. ${resultLine || duration} tamamlandi; AI plana gore bugun seviye barina net XP yazdik.`
    );
    setStatus("AI aciklama onerisi eklendi.");
  }

  function suggestTags() {
    const sportTag = sport.replace(/\s+/g, "");
    const nextTags = ["SPORLA", sportTag, pr ? "PR" : "Progress", distance ? "Endurance" : "Workout", "LevelUp"];
    setTags(Array.from(new Set(nextTags)).join(","));
    setStatus("AI hashtag paketi hazir.");
  }

  async function handlePublish() {
    if (!currentUser) {
      setStatus("Once profil girisi gerekli.");
      return;
    }

    if (caption.trim().length < 3) {
      setStatus("Paylasim metni en az 3 karakter olmali.");
      return;
    }

    setPublishing(true);
    setStatus("Post yayina aliniyor");

    try {
      await createFeedPost({
        authorId: currentUser.id,
        caption,
        mediaUrl: preview ?? demoMedia[0],
        mediaType,
        workout: {
          type: sport,
          duration,
          distance: distance || undefined,
          pace: pace || undefined,
          calories: Number(calories.replace(/\D/g, "")) || undefined,
          pr: pr || undefined
        },
        tags: postTags.length ? postTags : ["SPORLA"]
      });

      setCaption("");
      setPreview(null);
      setStatus("Yayinda. Akisa eklendi.");
    } catch {
      setStatus("Post yayinlanamadi. Tekrar dene.");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <section className="create-screen">
      <div className="screen-title">
        <span>Olustur</span>
        <h1>Yeni spor hikayeni yayinla</h1>
      </div>

      <input
        ref={cameraInputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(event) => void handleFile(event)}
      />
      <input
        ref={videoInputRef}
        className="sr-only"
        type="file"
        accept="video/*"
        onChange={(event) => void handleFile(event)}
      />

      <label className="upload-drop glass">
        <input type="file" accept="image/*,video/*" onChange={(event) => void handleFile(event)} />
        {preview ? (
          mediaType === "video" ? (
            <video src={preview} muted loop playsInline autoPlay />
          ) : (
            <img src={preview} alt="Yuklenen medya onizleme" />
          )
        ) : (
          <span className="upload-drop__empty">
            <ImagePlus size={42} />
          </span>
        )}
        <span className="upload-drop__hud">
          <strong>{preview ? "Medya secildi" : "Fotograf veya video yukle"}</strong>
          <p>{status}</p>
        </span>
      </label>

      <div className="composer-tools composer-tools--primary">
        <button type="button" onClick={applyDemoMedia}>
          <ImagePlus size={17} />
          Demo medya
        </button>
        <button type="button" onClick={suggestCaption}>
          <Sparkles size={17} />
          AI metin
        </button>
        <button type="button" onClick={suggestTags}>
          <Hash size={17} />
          Hashtag
        </button>
      </div>

      <article className="composer-preview-card glass">
        <header>
          <span>
            {currentUser ? <img src={currentUser.avatar} alt={`${currentUser.name} profil`} /> : null}
          </span>
          <div>
            <strong>{currentUser?.name ?? "SPORLA kullanicisi"}</strong>
            <small>{sport} - taslak post</small>
          </div>
          <b>{mediaType === "video" ? "Video" : "Foto"}</b>
        </header>
        <div className="composer-preview-card__media">
          {preview ? (
            mediaType === "video" ? (
              <video src={preview} muted loop playsInline />
            ) : (
              <img src={preview} alt="Canli post onizleme" />
            )
          ) : (
            <span>Medya bekleniyor</span>
          )}
        </div>
        <p>{caption || "Paylasim metni burada gorunecek."}</p>
        <div className="composer-preview-card__meta">
          <span>{workoutSummary}</span>
          {postTags.slice(0, 4).map((tag) => (
            <b key={tag}>#{tag}</b>
          ))}
        </div>
      </article>

      <div className="composer-card glass">
        <textarea
          value={caption}
          placeholder="Bugunku antrenman nasil gecti?"
          onChange={(event) => setCaption(event.target.value)}
        />
        <div className="composer-meta-grid">
          <label className="composer-field">
            <span>Spor</span>
            <select value={sport} onChange={(event) => setSport(event.target.value as Sport)}>
              {sportOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="composer-field">
            <span>Sure</span>
            <input value={duration} onChange={(event) => setDuration(event.target.value)} />
          </label>
          <label className="composer-field">
            <span>Mesafe</span>
            <input placeholder="5 km" value={distance} onChange={(event) => setDistance(event.target.value)} />
          </label>
          <label className="composer-field">
            <span>Tempo</span>
            <input placeholder="4:30" value={pace} onChange={(event) => setPace(event.target.value)} />
          </label>
          <label className="composer-field">
            <span>Kalori</span>
            <input inputMode="numeric" value={calories} onChange={(event) => setCalories(event.target.value)} />
          </label>
          <label className="composer-field">
            <span>PR</span>
            <input placeholder="Bench 100kg" value={pr} onChange={(event) => setPr(event.target.value)} />
          </label>
          <label className="composer-field composer-field--wide">
            <span>Hashtag</span>
            <input value={tags} onChange={(event) => setTags(event.target.value)} />
          </label>
        </div>
        <div className="composer-tools">
          <button type="button" onClick={() => applyTemplate("workout")}>
            <Dumbbell size={17} />
            Antrenman
          </button>
          <button type="button" onClick={() => applyTemplate("run")}>
            <Cloud size={17} />
            Kosu ozeti
          </button>
          <button type="button" onClick={() => applyTemplate("pr")}>
            <Trophy size={17} />
            PR
          </button>
          <button type="button" onClick={() => applyTemplate("location")}>
            <MapPin size={17} />
            Konum
          </button>
        </div>
      </div>

      <div className="create-actions">
        <GlowButton variant="ghost" icon={<Camera size={18} />} onClick={() => cameraInputRef.current?.click()}>
          Kamera
        </GlowButton>
        <GlowButton variant="ghost" icon={<Clapperboard size={18} />} onClick={() => videoInputRef.current?.click()}>
          Video
        </GlowButton>
        <GlowButton icon={<Upload size={18} />} disabled={isPublishing} onClick={() => void handlePublish()}>
          {isPublishing ? "Yayinda" : "Yayinla"}
        </GlowButton>
      </div>

      <div className="infra-grid">
        <span className="glass">
          <Cloud size={18} />
          Cloud upload hazir
        </span>
        <span className="glass">
          <Camera size={18} />
          Kamera ve video
        </span>
        <span className="glass">
          <Sparkles size={18} />
          AI metin onerisi
        </span>
      </div>
    </section>
  );
}
