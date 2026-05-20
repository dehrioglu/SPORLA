"use client";

/* eslint-disable @next/next/no-img-element */

import { ChangeEvent, useMemo, useRef, useState } from "react";
import {
  Camera,
  Clapperboard,
  Cloud,
  Dumbbell,
  ImagePlus,
  MapPin,
  Trophy,
  Upload
} from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { uploadMedia } from "@/services/upload";
import { useAppStore } from "@/store/useAppStore";
import type { Sport } from "@/types";

export function CreateScreen() {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [caption, setCaption] = useState("Bugunku antrenman net: tempo yuksek, form temiz.");
  const [sport, setSport] = useState<Sport>("Fitness");
  const [duration, setDuration] = useState("45 dk");
  const [distance, setDistance] = useState("");
  const [pace, setPace] = useState("");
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

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setStatus("Yukleme hazirlaniyor");
    setMediaType(file.type.startsWith("video/") ? "video" : "image");
    const url = await uploadMedia(file, "demo-posts");
    setPreview(url);
    setStatus("Bulut yukleme katmani hazir");
  }

  function applyTemplate(type: "workout" | "pr" | "location") {
    if (type === "workout") {
      setCaption("Bugunku antrenman bitti. Form temiz, tempo yuksek, streak devam.");
      setDuration("52 dk");
      setTags("SPORLA,Workout,Progress");
      setStatus("Antrenman sonucu sablonu eklendi.");
      return;
    }

    if (type === "pr") {
      setPr("Yeni PR");
      setCaption("Yeni PR geldi. Bir sonraki hedef icin not dustum.");
      setTags("SPORLA,PR,LevelUp");
      setStatus("PR etiketi posta baglandi.");
      return;
    }

    setTags((current) => (current.includes("Kadikoy") ? current : `${current},Kadikoy`));
    setStatus("Konum etiketi eklendi: Istanbul / Kadikoy.");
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
        mediaUrl:
          preview ??
          "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=82",
        mediaType,
        workout: {
          type: sport,
          duration,
          distance: distance || undefined,
          pace: pace || undefined,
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
        {preview ? <img src={preview} alt="Yuklenen medya onizleme" /> : <ImagePlus size={42} />}
        <strong>{preview ? "Medya secildi" : "Fotoğraf veya video yukle"}</strong>
        <p>{status}</p>
      </label>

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
              <option value="Fitness">Fitness</option>
              <option value="Basketbol">Basketbol</option>
              <option value="Bisiklet">Bisiklet</option>
              <option value="Pilates">Pilates</option>
              <option value="CrossFit">CrossFit</option>
              <option value="Yoga">Yoga</option>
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
          <label className="composer-field composer-field--wide">
            <span>PR / Etiket</span>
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
            Antrenman sonucu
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
          Cloud image upload
        </span>
        <span className="glass">
          <Camera size={18} />
          Kamera izinleri
        </span>
      </div>
    </section>
  );
}
