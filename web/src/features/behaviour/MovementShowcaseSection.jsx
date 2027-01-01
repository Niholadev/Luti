import React, { useState } from "react";
import { RevealSection } from "../../components/animations/RevealSection";
import { Button } from "../../components/common/Button";
import { MOVEMENTS, SPRITES } from "../../data/behaviours";

const STAGE_POSE_MAP = {
  walk: { sprite: "step", className: "luti-patrol-walk bottom-14", alt: "Luti walking across the desktop stage" },
  run: { sprite: "step", className: "luti-patrol-run bottom-14", alt: "Luti running across the desktop stage" },
  hover: {
    sprite: "fly",
    className: "luti-patrol-hover left-1/2 -translate-x-1/2 bottom-28",
    alt: "Luti hovering above the desktop stage"
  },
  sit: {
    sprite: "sit",
    className: "luti-anim-sitting left-1/2 -translate-x-1/2 bottom-14",
    alt: "Luti sitting calmly on the desktop stage"
  },
  rest: {
    sprite: "sleep",
    className: "luti-anim-resting left-1/2 -translate-x-1/2 bottom-12",
    alt: "Luti curled up resting on the desktop stage"
  }
};

export function MovementShowcaseSection() {
  const [selectedId, setSelectedId] = useState("walk");
  const current = MOVEMENTS.find((m) => m.id === selectedId) || MOVEMENTS[0];
  const visual = STAGE_POSE_MAP[selectedId] || STAGE_POSE_MAP.walk;

  return (
    <section id="move" className="mx-auto max-w-[1100px] px-5 py-20 text-center">
      <RevealSection>
        <h2 className="text-[clamp(28px,3.6vw,42px)] font-extrabold text-[#f5f7ff]">
          A companion that <em className="not-italic text-[#a9a3ef]">moves.</em>
        </h2>
        <p className="mt-2 text-base text-[#b2bdd4] max-w-xl mx-auto">
          Luti lives on your desktop, not locked inside a chat box. Pick a movement state below.
        </p>

        <div
          data-luti-spot
          className="relative mt-10 h-[380px] sm:h-[400px] rounded-3xl border border-white/15 bg-gradient-to-b from-[#1b2142] to-[#2a2d58] overflow-hidden shadow-xl"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-12 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />

          <img
            src={SPRITES[visual.sprite]}
            alt={visual.alt}
            draggable={false}
            className={`absolute w-40 sm:w-48 h-auto select-none drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)] transition-all duration-300 ${visual.className}`}
          />

          <div className="absolute inset-x-4 bottom-4 flex flex-col items-center gap-2.5">
            <div role="group" aria-label="Movement controls" className="flex flex-wrap justify-center gap-2">
              {MOVEMENTS.map((movement) => (
                <Button
                  key={movement.id}
                  size="sm"
                  active={selectedId === movement.id}
                  aria-pressed={selectedId === movement.id}
                  onClick={() => setSelectedId(movement.id)}
                >
                  {movement.label}
                </Button>
              ))}
            </div>
            <p aria-live="polite" className="font-mono-label text-xs text-[#b2bdd4]">
              {current.stageNote}
            </p>
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
