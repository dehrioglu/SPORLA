"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Apple,
  ArrowRight,
  Dumbbell,
  Flame,
  Goal,
  Mail,
  MapPin,
  ShieldCheck
} from "lucide-react";
import { cardPop, fadeInUp } from "@/animations/motion";
import { currentUser } from "@/constants/mockData";
import { emailAuth, loginWithProvider } from "@/services/auth";
import { persistOnboarding } from "@/services/onboardingService";
import { useAppStore } from "@/store/useAppStore";
import type { AuthMode, Sport, SportRank } from "@/types";
import { cn } from "@/utils/classNames";
import { GlowButton } from "@/components/ui/GlowButton";

const sports: Sport[] = ["Koşu", "Fitness", "Basketbol", "Bisiklet", "Pilates", "Halı Saha"];
const goals = ["Kas kazan", "Yag yak", "5K hazirlan", "Partner bul", "Streak kur"];
const levels: SportRank[] = ["Rookie", "Active", "Athlete", "Warrior"];

export function AuthFlow() {
  const completeAuth = useAppStore((state) => state.completeAuth);
  const [mode, setMode] = useState<AuthMode>(() =>
    typeof window !== "undefined" && window.localStorage.getItem("sporla-pending-auth-user-id")
      ? "onboarding"
      : "login"
  );
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("demo@sporla.app");
  const [password, setPassword] = useState("SporlaDemo1");
  const [pendingAuthUserId, setPendingAuthUserId] = useState(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem("sporla-pending-auth-user-id") ?? currentUser.id
      : currentUser.id
  );
  const [authNotice, setAuthNotice] = useState("");
  const [selectedSports, setSelectedSports] = useState<Sport[]>(["Koşu", "Fitness"]);
  const [selectedGoal, setSelectedGoal] = useState(goals[0]);
  const [selectedLevel, setSelectedLevel] = useState<SportRank>(levels[1]);
  const [city, setCity] = useState("Istanbul");

  const progress = useMemo(() => (mode === "onboarding" ? ((step + 1) / 4) * 100 : 18), [mode, step]);

  async function handleAuth(provider: "email" | "google" | "apple" = "email") {
    setBusy(true);
    setAuthNotice("");

    try {
      const result =
        provider === "email"
          ? await emailAuth(mode === "register" || mode === "reset" ? mode : "login", email, password)
          : await loginWithProvider(provider);

      if (mode === "reset") {
        setAuthNotice("Sifirlama baglantisi hazirsa mailine gonderildi.");
        return;
      }

      if (result.user && !result.needsOnboarding) {
        completeAuth(result.user);
        return;
      }

      setPendingAuthUserId(result.authUserId || currentUser.id);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("sporla-pending-auth-user-id", result.authUserId || currentUser.id);
      }
      setMode("onboarding");
    } catch (error) {
      setAuthNotice(error instanceof Error ? error.message : "Giris akisi tamamlanamadi.");
    } finally {
      setBusy(false);
    }
  }

  function toggleSport(sport: Sport) {
    setSelectedSports((items) =>
      items.includes(sport) ? items.filter((item) => item !== sport) : [...items, sport]
    );
  }

  async function finishOnboarding() {
    setBusy(true);

    try {
      const response = await persistOnboarding({
        userId: pendingAuthUserId,
        sports: selectedSports.length ? selectedSports : currentUser.sports,
        goal: selectedGoal,
        city,
        level: selectedLevel
      });

      completeAuth(response.user);
    } catch {
      completeAuth({
        ...currentUser,
        id: pendingAuthUserId,
        city,
        sports: selectedSports.length ? selectedSports : currentUser.sports,
        aura: `${selectedGoal} hedefinde ${selectedLevel} profil`
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <motion.section className="auth-hero" initial="hidden" animate="visible" variants={fadeInUp}>
        <div className="brand-mark">
          <Activity size={32} />
        </div>
        <p>Sporcularin dijital dunyasi</p>
        <h1>SPORLA</h1>
        <div className="auth-hero__stats">
          <span>AI koc</span>
          <span>Partner bul</span>
          <span>XP rank</span>
        </div>
      </motion.section>

      <section className="auth-card glass">
        <div className="auth-progress" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>

        <AnimatePresence mode="wait">
          {mode !== "onboarding" ? (
            <motion.div
              key={mode}
              variants={cardPop}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="auth-panel"
            >
              <div className="auth-panel__head">
                <h2>
                  {mode === "login" && "Giris yap"}
                  {mode === "register" && "Hesap olustur"}
                  {mode === "reset" && "Sifre sifirla"}
                </h2>
                <p>
                  {mode === "reset"
                    ? "Mail adresini gir, guvenli sifirlama akisi hazir."
                    : "Profilin, gorevlerin ve AI baslangic planin tek yerde."}
                </p>
              </div>

              <div className="auth-socials">
                <button type="button" onClick={() => void handleAuth("google")}>
                  <ShieldCheck size={18} />
                  Google
                </button>
                <button type="button" onClick={() => void handleAuth("apple")}>
                  <Apple size={18} />
                  Apple
                </button>
              </div>

              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  placeholder="demo@sporla.app"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              {mode !== "reset" ? (
                <label className="field">
                  <span>Sifre</span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </label>
              ) : null}

              {authNotice ? <p className="auth-notice">{authNotice}</p> : null}

              <GlowButton
                className="auth-submit"
                icon={mode === "reset" ? <Mail size={18} /> : <ArrowRight size={18} />}
                disabled={busy}
                onClick={() => void handleAuth("email")}
              >
                {busy ? "Hazirlaniyor" : mode === "reset" ? "Sifirlama gonder" : "Devam et"}
              </GlowButton>

              <div className="auth-switches">
                <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")}>
                  {mode === "login" ? "Yeni hesap ac" : "Zaten hesabim var"}
                </button>
                <button type="button" onClick={() => setMode("reset")}>
                  Sifremi unuttum
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`onboarding-${step}`}
              variants={cardPop}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="auth-panel"
            >
              <div className="auth-panel__head">
                <h2>AI baslangic profili</h2>
                <p>SPORLA ilk programini, partner eslesmesini ve gorevlerini buna gore kuracak.</p>
              </div>

              {step === 0 ? (
                <ChoiceGrid
                  icon={<Dumbbell size={18} />}
                  title="Spor dallarin"
                  options={sports}
                  activeItems={selectedSports}
                  onToggle={(value) => toggleSport(value as Sport)}
                />
              ) : null}

              {step === 1 ? (
                <ChoiceGrid
                  icon={<Goal size={18} />}
                  title="Ana hedefin"
                  options={goals}
                  activeItems={[selectedGoal]}
                  onToggle={setSelectedGoal}
                  single
                />
              ) : null}

              {step === 2 ? (
                <div className="onboarding-form">
                  <label className="field">
                    <span>Sehir</span>
                    <input value={city} onChange={(event) => setCity(event.target.value)} />
                  </label>
                  <label className="field">
                    <span>Boy / kilo</span>
                    <input placeholder="178 cm / 74 kg" />
                  </label>
                  <div className="onboarding-note">
                    <MapPin size={18} />
                    Yakindaki sporcular ve etkinlikler icin konum izni daha sonra istenir.
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <ChoiceGrid
                  icon={<Flame size={18} />}
                  title="Aktivite seviyen"
                  options={levels}
                  activeItems={[selectedLevel]}
                  onToggle={(value) => setSelectedLevel(value as SportRank)}
                  single
                />
              ) : null}

              <div className="auth-actions-row">
                <button type="button" onClick={() => setStep(Math.max(0, step - 1))}>
                  Geri
                </button>
                <GlowButton
                  icon={<ArrowRight size={18} />}
                  disabled={busy}
                  onClick={() => (step === 3 ? void finishOnboarding() : setStep(step + 1))}
                >
                  {busy ? "Kaydediliyor" : step === 3 ? "Profili kur" : "Devam"}
                </GlowButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}

type ChoiceGridProps = {
  icon: React.ReactNode;
  title: string;
  options: string[];
  activeItems: string[];
  onToggle: (value: string) => void;
  single?: boolean;
};

function ChoiceGrid({ icon, title, options, activeItems, onToggle, single }: ChoiceGridProps) {
  return (
    <div className="choice-block">
      <h3>
        {icon}
        {title}
      </h3>
      <div className="choice-grid">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={cn(activeItems.includes(option) && "is-selected")}
            onClick={() => {
              if (single && activeItems.includes(option)) {
                return;
              }

              onToggle(option);
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
