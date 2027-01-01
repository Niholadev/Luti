import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { SPRITES } from "../../data/behaviours";
import { useReducedMotionPref } from "../../hooks/useReducedMotionPref";

const ROAM_SPEECH = {
  sit: "Nice spot.",
  work: "Busy working…",
  wave: "Hello there!",
  happy: "Yay!"
};

const POSES = ["sit", "work", "wave", "happy"];
const SIDES = ["left", "top", "right", "bottom"];

export function RoamingCompanion() {
  const prefersReducedMotion = useReducedMotionPref();
  const [paused, setPaused] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const [pose, setPose] = useState("wave");
  const [speech, setSpeech] = useState("Hi! Follow me.");
  const [coords, setCoords] = useState({ x: 24, y: 24, rotate: 0 });
  const containerRef = useRef(null);
  const stepRef = useRef(0);
  const anchorRef = useRef(null);
  const sideRef = useRef("");

  const computePlacement = useCallback(() => {
    if (typeof window === "undefined") return;
    const size = containerRef.current?.offsetWidth || 112;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;

    let x = vw - size - 14;
    let y = vh - size - 14;
    let rotate = 0;

    if (sideRef.current === "left") {
      x = -size * 0.25;
      y = vh * 0.5;
      rotate = 55;
    } else if (sideRef.current === "right") {
      x = vw - size * 0.75;
      y = vh * 0.4;
      rotate = -55;
    } else if (sideRef.current === "top") {
      x = vw * 0.58;
      y = 74;
      rotate = 180;
    } else if (sideRef.current === "bottom") {
      x = vw * 0.08;
      y = vh - size * 0.7;
    } else if (anchorRef.current) {
      const box = anchorRef.current.getBoundingClientRect();
      if (box.top > size + 40 && box.top < vh - 40) {
        x = box.left + box.width * 0.65 - size / 2;
        y = box.top - size * 0.88;
      }
    }

    const clampedX = Math.max(-size * 0.25, Math.min(x, vw - size * 0.75));
    setCoords({ x: clampedX, y, rotate });
  }, []);

  const hopToNextSpot = useCallback(() => {
    stepRef.current += 1;
    const step = stepRef.current;

    const candidates = Array.from(document.querySelectorAll("[data-luti-spot]")).filter((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top > 180 && rect.top < window.innerHeight - 30;
    });

    sideRef.current = step % 3 === 0 ? SIDES[(step / 3) % SIDES.length] : "";
    anchorRef.current = candidates.length > 0 ? candidates[step % candidates.length] : null;

    setIsFlying(true);
    setPose("fly");
    setSpeech("");
    computePlacement();

    window.setTimeout(() => {
      setIsFlying(false);
      const nextPose = sideRef.current ? "wave" : POSES[step % POSES.length];
      setPose(nextPose);
      setSpeech(sideRef.current ? "Peekaboo!" : ROAM_SPEECH[nextPose]);
      computePlacement();
    }, 1250);
  }, [computePlacement]);

  useEffect(() => {
    computePlacement();
    window.addEventListener("scroll", computePlacement, { passive: true });
    window.addEventListener("resize", computePlacement);
    return () => {
      window.removeEventListener("scroll", computePlacement);
      window.removeEventListener("resize", computePlacement);
    };
  }, [computePlacement]);

  useEffect(() => {
    if (prefersReducedMotion || paused) return undefined;
    const id = window.setInterval(hopToNextSpot, 7500);
    return () => window.clearInterval(id);
  }, [hopToNextSpot, paused, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      style={{
        transform: `translate(${coords.x}px, ${coords.y}px) rotate(${coords.rotate}deg)`
      }}
      className={`fixed left-0 top-0 z-20 w-24 md:w-28 transition-transform duration-[1250ms] ease-[cubic-bezier(.5,-.2,.3,1.2)] drop-shadow-[0_12px_16px_rgba(0,0,0,0.55)] ${
        isFlying ? "luti-roam-fly" : ""
      }`}
    >
      {speech && (
        <span className="pointer-events-none absolute -top-6 right-4 whitespace-nowrap rounded-xl bg-[#f5f7ff] px-2.5 py-0.5 font-mono-label text-[11px] font-medium text-[#101426] shadow-md">
          {speech}
        </span>
      )}

      <button
        type="button"
        onClick={hopToNextSpot}
        aria-label="Luti roaming companion — click to move him to a new spot"
        className="block w-full bg-transparent border-0 p-0 cursor-pointer rounded-2xl focus-visible:outline-cyan-400"
      >
        <img
          src={SPRITES[pose] || SPRITES.wave}
          alt="Luti desktop buddy"
          className="w-full h-auto block select-none"
          draggable={false}
        />
      </button>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Resume roaming companion" : "Pause roaming companion"}
        title={paused ? "Resume roaming" : "Pause roaming"}
        className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#19233e]/95 border border-white/25 text-[#f5f7ff] flex items-center justify-center hover:border-[#57ddf2] transition cursor-pointer shadow"
      >
        {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
      </button>
    </div>
  );
}
