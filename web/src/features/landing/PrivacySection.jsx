import React, { useState } from "react";
import { Cpu, GlobeLock, MicOff, MoonStar, ShieldCheck } from "lucide-react";
import { RevealSection } from "../../components/animations/RevealSection";
import { Button } from "../../components/common/Button";
import { LutiCharacter } from "../../components/character/LutiCharacter";

const AI_MODES = {
  local: {
    label: "Local AI",
    icon: Cpu,
    title: "Processed on your device",
    description:
      "Local AI handles requests on your own computer without sending workspace notes to external servers."
  },
  cloud: {
    label: "Cloud AI",
    icon: GlobeLock,
    title: "Only with your permission",
    description:
      "Cloud AI stays switched off by default until you explicitly enable it for a task."
  }
};

export function PrivacySection() {
  const [mode, setMode] = useState("local");
  const current = AI_MODES[mode];

  return (
    <section id="privacy" className="mx-auto max-w-[1100px] px-5 py-20">
      <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div>
          <h2 className="text-[clamp(28px,3.6vw,42px)] font-extrabold text-[#f5f7ff]">
            Your work.
            <br />
            <em className="not-italic text-[#a9a3ef]">Your choice.</em>
          </h2>
          <p className="mt-4 text-base text-[#b2bdd4]">
            Luti is designed local-first, with cloud AI only if you choose it. Memory stays yours to
            inspect, edit, and delete at any point.
          </p>

          <ul className="mt-6 space-y-3 list-none p-0 m-0 text-sm text-[#f5f7ff]">
            <li className="flex items-center gap-3">
              <MicOff className="w-4 h-4 text-[#57ddf2] shrink-0" aria-hidden="true" />
              <span>Microphone off by default</span>
            </li>
            <li className="flex items-center gap-3">
              <MoonStar className="w-4 h-4 text-[#a9a3ef] shrink-0" aria-hidden="true" />
              <span>Quiet mode pauses proactive check-ins</span>
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-[#8bc8f4] shrink-0" aria-hidden="true" />
              <span>You approve what becomes a task or memory</span>
            </li>
          </ul>
        </div>

        <div
          data-luti-spot
          className="relative rounded-3xl bg-[#19233e] border border-white/15 p-8 md:p-9 shadow-xl mt-8 md:mt-0"
        >
          <div className="pointer-events-none absolute -top-14 right-6 w-24 h-24">
            <LutiCharacter
              behaviour="flying"
              altOverride="Luti hovering with his backpack"
            />
          </div>

          <div role="group" aria-label="AI processing mode preview" className="flex flex-wrap gap-2.5">
            {Object.entries(AI_MODES).map(([key, item]) => (
              <Button
                key={key}
                size="sm"
                active={mode === key}
                aria-pressed={mode === key}
                onClick={() => setMode(key)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <div className="mt-7" aria-live="polite">
            <h3 className="text-2xl font-bold text-[#f5f7ff]">{current.title}</h3>
            <p className="mt-2 font-mono-label text-xs text-[#b2bdd4] leading-relaxed">
              {current.description}
            </p>
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
