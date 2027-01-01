import React, { useState } from "react";
import { RevealSection } from "../../components/animations/RevealSection";
import { Button } from "../../components/common/Button";
import { LutiCharacter } from "../../components/character/LutiCharacter";
import { SpeechBubble } from "../../components/character/SpeechBubble";
import { BEHAVIOURS, PERSONALITIES } from "../../data/behaviours";

export function PersonalityEngineSection() {
  const [personalityId, setPersonalityId] = useState("calm");
  const [behaviourId, setBehaviourId] = useState("idle");

  const activePersonality =
    PERSONALITIES.find((p) => p.id === personalityId) || PERSONALITIES[0];
  const activeBehaviour =
    BEHAVIOURS.find((b) => b.id === behaviourId) || BEHAVIOURS[0];

  const playfulNote =
    personalityId === "curious" && ["idle", "walking", "running", "flying", "sitting"].includes(behaviourId)
      ? " He adds a curious head tilt and tail wag."
      : "";

  return (
    <section id="personality" className="mx-auto max-w-[1100px] px-5 py-20 md:py-24">
      <RevealSection>
        <p className="font-mono-label text-xs uppercase tracking-wider text-[#57ddf2]">
          Personality and behaviour engine
        </p>
        <h2 className="mt-2 text-[clamp(28px,3.6vw,42px)] font-extrabold text-[#f5f7ff]">
          Who he is stays. <em className="not-italic text-[#a9a3ef]">What he does adapts.</em>
        </h2>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <h3 className="text-xl font-bold text-[#f5f7ff]">Personality</h3>
            <p className="text-sm text-[#b2bdd4] mt-1">{activePersonality.shortDesc}</p>

            <div role="group" aria-label="Select personality temperament" className="mt-4 flex flex-wrap gap-2.5">
              {PERSONALITIES.map((person) => (
                <Button
                  key={person.id}
                  size="sm"
                  active={personalityId === person.id}
                  aria-pressed={personalityId === person.id}
                  onClick={() => setPersonalityId(person.id)}
                >
                  {person.label}
                </Button>
              ))}
            </div>

            <h3 className="text-xl font-bold text-[#f5f7ff] mt-8">Behaviours (all 10 states)</h3>
            <p className="text-sm text-[#b2bdd4] mt-1">
              The desktop engine selects one from context. Preview any state directly.
            </p>

            <div role="group" aria-label="Select character behaviour" className="mt-4 flex flex-wrap gap-2">
              {BEHAVIOURS.map((item) => (
                <Button
                  key={item.id}
                  size="sm"
                  active={behaviourId === item.id}
                  aria-pressed={behaviourId === item.id}
                  onClick={() => setBehaviourId(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>

          <div
            data-luti-spot
            className="relative rounded-3xl border border-white/15 bg-[radial-gradient(circle_at_50%_42%,rgba(169,163,239,0.22),rgba(25,35,62,0.95)_70%)] p-7 min-h-[370px] flex flex-col items-center justify-between text-center shadow-xl"
          >
            <div className="min-h-[36px] flex items-center justify-center">
              <SpeechBubble text={activeBehaviour.speech} dark={false} />
            </div>

            <div className="w-56 h-56 my-3">
              <LutiCharacter
                behaviour={activeBehaviour.id}
                personality={personalityId}
                altOverride={activeBehaviour.alt}
              />
            </div>

            <p aria-live="polite" className="font-mono-label text-xs text-[#b2bdd4] max-w-sm">
              <span className="text-[#57ddf2] font-semibold">{activeBehaviour.label}:</span>{" "}
              {activeBehaviour.caption}
              {playfulNote}
            </p>
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
