"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ImagePlus, Mic, Send, Smile, X } from "lucide-react";
import { cardPop } from "@/animations/motion";
import { GlowButton } from "@/components/ui/GlowButton";
import { IconButton } from "@/components/ui/IconButton";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/utils/classNames";
import { getRankGradient } from "@/utils/ranks";

export function DirectMessageDrawer() {
  const [message, setMessage] = useState("");
  const thread = useAppStore((state) => state.activeThread);
  const closeDirectMessage = useAppStore((state) => state.closeDirectMessage);
  const sendDirectMessage = useAppStore((state) => state.sendDirectMessage);
  const openMiniProfile = useAppStore((state) => state.openMiniProfile);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!message.trim()) {
      return;
    }

    sendDirectMessage(message);
    setMessage("");
  }

  return (
    <AnimatePresence>
      {thread ? (
        <motion.div
          className="dm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDirectMessage}
        >
          <motion.article
            className="dm-drawer glass"
            variants={cardPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="dm-header">
              <button type="button" onClick={() => openMiniProfile(thread.recipient)}>
                <span style={{ background: getRankGradient(thread.recipient.rank) }}>
                  <Image
                    src={thread.recipient.avatar}
                    alt={`${thread.recipient.name} profil`}
                    width={46}
                    height={46}
                  />
                </span>
                <div>
                  <strong>{thread.recipient.name}</strong>
                  <small>{thread.context ?? "Spor partneri sohbeti"}</small>
                </div>
              </button>
              <IconButton label="Mesaji kapat" onClick={closeDirectMessage}>
                <X size={19} />
              </IconButton>
            </header>

            <section className="dm-messages">
              {thread.messages.map((item) => (
                <div key={item.id} className={cn("dm-bubble", `dm-bubble--${item.role}`)}>
                  <p>{item.text}</p>
                  <span>{item.createdAt}</span>
                </div>
              ))}
            </section>

            <form className="dm-input" onSubmit={handleSubmit}>
              <IconButton label="Emoji">
                <Smile size={18} />
              </IconButton>
              <IconButton label="Fotograf">
                <ImagePlus size={18} />
              </IconButton>
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Mesaj yaz..."
              />
              <IconButton label="Ses">
                <Mic size={18} />
              </IconButton>
              <GlowButton icon={<Send size={16} />} type="submit" disabled={!message.trim()}>
                Gonder
              </GlowButton>
            </form>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
