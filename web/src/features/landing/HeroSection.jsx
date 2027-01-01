import React, { useEffect, useState } from "react";
import { ArrowRight, Bell, Sparkles } from "lucide-react";
import { Button } from "../../components/common/Button";
import { StatusBadge } from "../../components/common/StatusBadge";
import { LutiCharacter } from "../../components/character/LutiCharacter";
import { SpeechBubble } from "../../components/character/SpeechBubble";
import { SPRITES } from "../../data/behaviours";
import { useReducedMotionPref } from "../../hooks/useReducedMotionPref";

const HERO_LINES = [
  "Morning! Shall we pick one thing to start?",
  "I’ll keep that in mind.",
  "Time for a small stretch?"
];

export function HeroSection({ onOpenAuth, onOpenDemo }) {
  const prefersReducedMotion = useReducedMotionPref();
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % HERO_LINES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const scrollToFeatures = () => {
    const el = document.getElementById("features");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="top"
      className="mx-auto max-w-[1100px] px-5 pt-10 pb-16 md:pt-14 md:pb-20 min-h-[calc(100vh-76px)] grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2.5 mb-5">
          <StatusBadge icon={Sparkles} tone="cyan">
            Desktop companion for Windows · Early access
          </StatusBadge>
        </div>

        <h1 className="text-[clamp(38px,5vw,58px)] font-extrabold text-[#f5f7ff] leading-[1.08]">
          Meet Luti.
          <br />
          Your desktop, with a <em className="not-italic text-[#a9a3ef]">little more life.</em>
        </h1>

        <p className="mt-5 text-base md:text-[17px] text-[#b2bdd4] max-w-xl leading-relaxed">
          An intelligent robotic husky companion that helps you organise tasks, remember what
          matters, and stay calm and productive right from your desktop.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button variant="primary" size="lg" onClick={() => onOpenAuth("up")}>
            <span>Meet Luti</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
          <Button variant="secondary" size="lg" onClick={scrollToFeatures}>
            Explore features
          </Button>
          <Button variant="ghost" size="lg" onClick={onOpenDemo}>
            Try demo app
          </Button>
        </div>

        <div className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-white/12 bg-[#19233e]/80 px-3.5 py-2.5">
          <img
            src={SPRITES.mascot}
            alt="Luti character artwork wearing translucent blue glasses"
            className="w-11 h-11 rounded-xl object-cover shrink-0 border border-white/15"
          />
          <div>
            <p className="font-mono-label text-[11px] uppercase tracking-wider text-[#57ddf2]">
              Character first design
            </p>
            <p className="text-xs text-[#b2bdd4]">
              2D interactive showcase · Local frontend demo (no backend required)
            </p>
          </div>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[440px] aspect-square rounded-full border border-[#a9a3ef]/35 bg-[radial-gradient(circle,rgba(75,85,160,0.42),transparent_70%)] flex items-center justify-center">
        <div className="w-[82%] h-[82%]">
          <LutiCharacter
            behaviour="curious"
            personality="curious"
            altOverride="Luti waving cheerfully"
          />
        </div>

        <div className="absolute right-0 top-[6%] max-w-[230px]">
          <SpeechBubble text={HERO_LINES[lineIndex]} />
        </div>

        <div
          data-luti-spot
          className="absolute left-0 bottom-[10%] inline-flex items-center gap-2 rounded-2xl bg-[#f5f7ff] text-[#101426] px-3.5 py-2 font-mono-label text-[11px] font-medium shadow-lg"
        >
          <Bell className="w-3.5 h-3.5 text-[#4845a6]" aria-hidden="true" />
          <span>Reminder · Stretch break 11:30</span>
        </div>
      </div>
    </section>
  );
}
