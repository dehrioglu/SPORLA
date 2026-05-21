"use client";

import { FormEvent, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrainCircuit,
  CheckCircle2,
  Dumbbell,
  MessageCircle,
  Mic,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  Volume2,
  X
} from "lucide-react";
import { generateCoachReply } from "@/services/aiCoach";
import { useAppStore } from "@/store/useAppStore";
import type { AiMessage } from "@/types";
import { cn } from "@/utils/classNames";
import { GlowButton } from "@/components/ui/GlowButton";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getReadinessScore, resolveAthleteStats } from "@/utils/athleteStats";

export function AiCoachScreen() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("Sesli komut hazir");
  const [chatOpen, setChatOpen] = useState(false);
  const [isThinking, setThinking] = useState(false);
  const currentUser = useAppStore((state) => state.currentUser);
  const quests = useAppStore((state) => state.quests);
  const messages = useAppStore((state) => state.coachMessages);
  const claimQuest = useAppStore((state) => state.claimQuest);
  const addCoachMessage = useAppStore((state) => state.addCoachMessage);
  const stats = resolveAthleteStats(currentUser?.athleteStats);
  const readiness = getReadinessScore(currentUser?.athleteStats);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!value.trim() || !currentUser) {
      return;
    }

    const userMessage: AiMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: value.trim(),
      createdAt: new Intl.DateTimeFormat("tr-TR", {
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date())
    };

    addCoachMessage(userMessage);
    setValue("");
    setThinking(true);

    const reply = await generateCoachReply(userMessage.text, {
      user: currentUser,
      recentSleepScore: 64,
      weeklyLoad: 82,
      streakRisk: false
    });

    setThinking(false);
    addCoachMessage(reply);
  }

  function handleVoiceCommand() {
    setChatOpen(true);
    setValue("Bugun dayaniklilik puanimi artiracak kisa bir plan ver.");
    setVoiceStatus("Sesli komut alindi");
    window.setTimeout(() => inputRef.current?.focus(), 80);
  }

  function handleSpeakLastReply() {
    const lastReply = [...messages].reverse().find((message) => message.role === "assistant");

    if (!lastReply) {
      setVoiceStatus("Okunacak AI mesaji yok");
      return;
    }

    setVoiceStatus("AI yaniti okunuyor");

    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(lastReply.text);
      utterance.lang = "tr-TR";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }

  return (
    <section className="ai-screen">
      <div className="ai-hero glass">
        <div>
          <span className="ai-hero__eyebrow">
            <BrainCircuit size={16} />
            SPORLA AI
          </span>
          <h2>Bugunku planin hazir.</h2>
          <p>Gunluk gorevler sporcu puanlarini, XP ilerlemesini ve seviye barini direkt etkiler.</p>
        </div>
        <div className="ai-hero__score">
          <strong>{readiness}</strong>
          <span>Hazirlik</span>
        </div>
      </div>

      <div className="coach-plan">
        <PlanChip icon={<Dumbbell size={17} />} title="Guc" value={`${stats[0]?.value ?? 0}/100`} />
        <PlanChip icon={<Target size={17} />} title="Dayaniklilik" value={`${stats[1]?.value ?? 0}/100`} />
        <PlanChip icon={<TrendingUp size={17} />} title="Yuk" value="%72" />
      </div>

      <section className="ai-stat-grid glass">
        {stats.map((stat) => (
          <div key={stat.key} className={`ai-stat ai-stat--${stat.tone}`}>
            <div>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </div>
            <ProgressBar value={(stat.value / stat.max) * 100} />
          </div>
        ))}
      </section>

      <section className="ai-quest-board">
        {quests.map((quest) => (
          <motion.button
            key={quest.id}
            type="button"
            className={`ai-quest-card glass${quest.completed ? " ai-quest-card--done" : ""}`}
            onClick={() => claimQuest(quest.id)}
            whileTap={{ scale: 0.98 }}
          >
            <span>
              {quest.completed ? <CheckCircle2 size={17} /> : <Sparkles size={17} />}
              {quest.category} +{quest.statGain}
            </span>
            <strong>{quest.title}</strong>
            <p>{quest.aiReason}</p>
            <small>
              {quest.duration} - {quest.rewardXp} XP
            </small>
          </motion.button>
        ))}
      </section>

      <button
        type="button"
        className="ai-memory glass"
        onClick={() => {
          setChatOpen(true);
          window.setTimeout(() => inputRef.current?.focus(), 80);
        }}
      >
        <Sparkles size={18} />
        AI hafizasi: son 7 gun kosu tempon artti, uyku toparlanmasi takipte. {voiceStatus}.
      </button>

      <button
        type="button"
        className="ai-chat-fab"
        aria-label="AI sohbeti ac"
        onClick={() => {
          setChatOpen(true);
          window.setTimeout(() => inputRef.current?.focus(), 80);
        }}
      >
        <MessageCircle size={22} />
        <span>AI</span>
      </button>

      <AnimatePresence>
        {chatOpen ? (
          <motion.div
            className="ai-chat-popover glass"
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
          >
            <header className="ai-chat-popover__head">
              <div>
                <span>
                  <BrainCircuit size={15} />
                  AI Coach
                </span>
                <strong>Kisa sohbet</strong>
              </div>
              <IconButton label="AI sohbeti kapat" onClick={() => setChatOpen(false)}>
                <X size={18} />
              </IconButton>
            </header>

            <div className="chat-panel__messages ai-chat-popover__messages">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  layout
                  className={cn("chat-bubble", message.role === "user" && "chat-bubble--user")}
                >
                  <p>{message.text}</p>
                  <span>{message.createdAt}</span>
                </motion.div>
              ))}

              {isThinking ? (
                <div className="chat-bubble chat-bubble--thinking">
                  <i />
                  <i />
                  <i />
                </div>
              ) : null}
            </div>

            <form className="coach-input ai-chat-popover__input" onSubmit={handleSubmit}>
              <IconButton label="Sesli konusma" onClick={handleVoiceCommand}>
                <Mic size={18} />
              </IconButton>
              <input
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Bugun ne calisayim?"
              />
              <IconButton label="Sesli oku" onClick={handleSpeakLastReply}>
                <Volume2 size={18} />
              </IconButton>
              <GlowButton aria-label="Gonder" icon={<Send size={16} />} type="submit">
                Gonder
              </GlowButton>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function PlanChip({
  icon,
  title,
  value
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="plan-chip glass">
      {icon}
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}
