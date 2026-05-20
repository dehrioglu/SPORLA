"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, BrainCircuit, Crown, Flame, Sparkles, Trophy, Users, X, Zap } from "lucide-react";
import { cardPop } from "@/animations/motion";
import { GlowButton } from "@/components/ui/GlowButton";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAppStore } from "@/store/useAppStore";

const premiumFeatures = [
  {
    icon: <Sparkles size={18} />,
    title: "Ozel aura",
    body: "Profil border, glow ve premium rozetler."
  },
  {
    icon: <BrainCircuit size={18} />,
    title: "Gelismis AI",
    body: "Daha detayli antrenman, diyet ve toparlanma analizi."
  },
  {
    icon: <Users size={18} />,
    title: "Partner boost",
    body: "Uyumlu sporcular ve etkinliklerde onde gorunme."
  },
  {
    icon: <Trophy size={18} />,
    title: "Ozel istatistik",
    body: "Guc, dayaniklilik, disiplin ve streak icin premium metrik."
  }
];

export function PremiumPanel() {
  const isOpen = useAppStore((state) => state.isPremiumPanelOpen);
  const user = useAppStore((state) => state.currentUser);
  const closePremiumPanel = useAppStore((state) => state.closePremiumPanel);
  const activatePremium = useAppStore((state) => state.activatePremium);
  const activatePresentationMode = useAppStore((state) => state.activatePresentationMode);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="premium-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closePremiumPanel}
        >
          <motion.article
            className="premium-panel glass"
            variants={cardPop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="premium-panel__hero">
              <div>
                <span>
                  <Crown size={17} />
                  SPORLA Premium
                </span>
                <h2>Atlet kimligini parlat.</h2>
                <p>Ozel aura, gelismis AI, partner eslesme boost ve premium istatistikler tek yerde.</p>
              </div>
              <IconButton label="Premium panelini kapat" onClick={closePremiumPanel}>
                <X size={19} />
              </IconButton>
            </header>

            <section className="premium-aura-card">
              <div>
                <strong>{user?.premium ? "Premium aktif" : "Premium demo"}</strong>
                <span>{user?.aura ?? "Ozel aura hazir"}</span>
              </div>
              <Flame size={30} />
            </section>

            <section className="premium-meter">
              <div>
                <span>Eslesme boost</span>
                <strong>%98</strong>
              </div>
              <ProgressBar value={98} />
            </section>

            <section className="premium-feature-grid">
              {premiumFeatures.map((feature) => (
                <article key={feature.title} className="premium-feature">
                  <span>{feature.icon}</span>
                  <strong>{feature.title}</strong>
                  <p>{feature.body}</p>
                </article>
              ))}
            </section>

            <section className="premium-price-card">
              <div>
                <span>Sunum paketi</span>
                <strong>Premium Plus</strong>
                <p>Demo icin tek tikla aktif edilir. Odeme sistemi daha sonra baglanir.</p>
              </div>
              <BadgeCheck size={28} />
            </section>

            <footer className="premium-actions">
              <GlowButton icon={<Crown size={18} />} onClick={activatePremium}>
                Premium aktif et
              </GlowButton>
              <GlowButton variant="ghost" icon={<Zap size={18} />} onClick={activatePresentationMode}>
                Sunum modu
              </GlowButton>
            </footer>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
