import React, { useEffect, useState } from "react";
import { RevealSection } from "../../components/animations/RevealSection";
import { LutiCharacter } from "../../components/character/LutiCharacter";
import { SPRITES } from "../../data/behaviours";
import { useReducedMotionPref } from "../../hooks/useReducedMotionPref";

const WORK_STATUS_LINES = [
  "Sorting your tasks…",
  "Drafting your plan…",
  "Saving a note…",
  "Checking reminders…"
];

export function BentoPersonalityShowcase() {
  const prefersReducedMotion = useReducedMotionPref();
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % WORK_STATUS_LINES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  return (
    <section id="product" className="mx-auto max-w-[1100px] px-5 py-20 md:py-24">
      <RevealSection>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-end">
          <h2 className="text-[clamp(28px,3.6vw,42px)] font-extrabold text-[#f5f7ff]">
            More than an assistant.
            <br />
            <em className="not-italic text-[#a9a3ef]">A companion with purpose.</em>
          </h2>
          <p className="text-base text-[#b2bdd4]">
            Luti notices the moment you’re in, then responds with a tilt of the head, a happy wag,
            or calm, quiet company while you work.
          </p>
        </div>
      </RevealSection>

      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
        <RevealSection className="md:row-span-2">
          <article
            data-luti-spot
            className="relative h-full rounded-3xl bg-[#a9a3ef] text-[#101426] p-7 flex flex-col justify-between shadow-xl"
          >
            <div className="pointer-events-none absolute -top-[78px] left-7 w-28 h-[78px] overflow-hidden">
              <img
                src={SPRITES.sit}
                alt=""
                aria-hidden="true"
                className="w-full h-auto luti-peek-img"
              />
            </div>

            <div>
              <h3 className="text-2xl font-bold text-[#101426]">Curious</h3>
              <p className="font-mono-label text-xs text-[#101426]/85 mt-1">
                A head tilt when you share something new.
              </p>
            </div>

            <div className="h-64 md:h-80 w-full mt-6 flex items-end justify-center">
              <LutiCharacter behaviour="sitting" imgClassName="max-h-full" />
            </div>
          </article>
        </RevealSection>

        <RevealSection delay={0.05} className="md:col-span-2">
          <article
            data-luti-spot
            className="rounded-3xl bg-[#8bc8f4] text-[#101426] p-7 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl"
          >
            <div>
              <h3 className="text-2xl font-bold text-[#101426]">Happy!</h3>
              <p className="font-mono-label text-xs text-[#101426]/85 mt-1">
                A little celebration when you finish a task.
              </p>
            </div>
            <div className="w-48 h-44 shrink-0">
              <LutiCharacter behaviour="happy" />
            </div>
          </article>
        </RevealSection>

        <RevealSection delay={0.1}>
          <article
            data-luti-spot
            className="h-full rounded-3xl bg-[#19233e] border border-white/12 p-7 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-xl font-bold text-[#f5f7ff]">Focused</h3>
              <p
                className="font-mono-label text-xs text-[#57ddf2] mt-2"
                aria-live="polite"
              >
                {WORK_STATUS_LINES[statusIndex]}
              </p>
            </div>
            <div className="h-44 mt-4">
              <LutiCharacter behaviour="working" />
            </div>
          </article>
        </RevealSection>

        <RevealSection delay={0.15}>
          <article
            data-luti-spot
            className="h-full rounded-3xl bg-[#19233e] border border-white/12 p-7 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-xl font-bold text-[#a9a3ef]">Resting…</h3>
              <p className="font-mono-label text-xs text-[#b2bdd4] mt-2">
                Curled up until you call.
              </p>
            </div>
            <div className="h-44 mt-4">
              <LutiCharacter behaviour="sleeping" />
            </div>
          </article>
        </RevealSection>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        <RevealSection delay={0.05}>
          <article
            data-luti-spot
            className="rounded-3xl bg-[#19233e] border border-white/12 p-6 flex items-center gap-5"
          >
            <div className="w-28 h-28 shrink-0">
              <LutiCharacter behaviour="walking" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#f5f7ff]">Playful</h3>
              <p className="font-mono-label text-xs text-[#b2bdd4] mt-1">
                Up for a stretch between tasks.
              </p>
            </div>
          </article>
        </RevealSection>

        <RevealSection delay={0.1}>
          <article
            data-luti-spot
            className="rounded-3xl bg-[#19233e] border border-white/12 p-6 flex items-center gap-5"
          >
            <div className="w-28 h-28 shrink-0">
              <LutiCharacter behaviour="idle" animate={false} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#f5f7ff]">Calm</h3>
              <p className="font-mono-label text-xs text-[#b2bdd4] mt-1">
                Steady company, out of your way.
              </p>
            </div>
          </article>
        </RevealSection>
      </div>
    </section>
  );
}
