import React, { useEffect, useState } from "react";
import { CheckCircle2, Circle, FolderKanban, Sparkles, Volume2, VolumeX } from "lucide-react";
import { RevealSection } from "../../components/animations/RevealSection";
import { Button } from "../../components/common/Button";
import { SPRITES } from "../../data/behaviours";
import { useReducedMotionPref } from "../../hooks/useReducedMotionPref";
import { useSpeechPreview } from "../../hooks/useSpeechPreview";

const INITIAL_PILLS = [
  { id: "p1", text: "Finish the project outline", done: false },
  { id: "p2", text: "Call the design team · 14:00", done: false },
  { id: "p3", text: "Tidy the inbox", done: false }
];

const SAMPLE_WORKSPACES = [
  { id: "personal", name: "Personal build", summary: "Tasks, notes and context together" },
  { id: "study", name: "Database study", summary: "Schema drafts & reading checkpoints" },
  { id: "design", name: "UI review", summary: "Sprites, accessibility & layout polish" }
];

export function FeaturesSection({ onOpenDemoTab }) {
  const prefersReducedMotion = useReducedMotionPref();
  const [pills, setPills] = useState(INITIAL_PILLS);
  const [workspaceIdx, setWorkspaceIdx] = useState(0);
  const { isSpeaking, statusMessage, play } = useSpeechPreview();

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    let step = 0;
    const timer = window.setInterval(() => {
      const targetIdx = step % INITIAL_PILLS.length;
      setPills((prev) =>
        prev.map((pill, idx) => (idx === targetIdx ? { ...pill, done: !pill.done } : pill))
      );
      step += 1;
    }, 2400);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const togglePill = (id) => {
    setPills((prev) => prev.map((pill) => (pill.id === id ? { ...pill, done: !pill.done } : pill)));
  };

  const activeWorkspace = SAMPLE_WORKSPACES[workspaceIdx];

  return (
    <section
      id="features"
      className="bg-[#f5f7ff] text-[#101426] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1100px] px-5">
        <RevealSection>
          <h2 className="text-[clamp(30px,3.8vw,44px)] font-extrabold text-[#101426] mb-12">
            Small companion. <em className="not-italic text-[#4845a6]">Serious help.</em>
          </h2>
        </RevealSection>

        {/* Row 1: Tasks and reminders */}
        <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 py-12 border-t border-[#d5d8ef] items-center">
          <div>
            <h3 className="text-2xl font-bold text-[#101426]">Tasks and reminders</h3>
            <p className="mt-2.5 text-[#4e557d]">
              Luti keeps your list in order and nudges you gently when the time is right. Click any
              item to toggle its preview state.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenDemoTab("tasks")}
              className="mt-4 !bg-[#19233e] !text-[#f5f7ff] !border-transparent hover:!bg-[#243257]"
            >
              Try interactive task list
            </Button>
          </div>

          <div className="relative pt-10">
            <img
              src={SPRITES.sit}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 right-6 w-24 h-auto luti-anim-sitting"
            />
            <div className="space-y-2.5">
              {pills.map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  data-luti-spot
                  aria-pressed={pill.done}
                  onClick={() => togglePill(pill.id)}
                  className={`w-full flex items-center gap-3 rounded-full px-5 py-3 text-left text-sm font-medium transition cursor-pointer ${
                    pill.done
                      ? "bg-[#19233e]/50 text-[#f5f7ff]/80 line-through"
                      : "bg-[#19233e] text-[#f5f7ff] shadow-md hover:bg-[#233154]"
                  }`}
                >
                  {pill.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#57ddf2] shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#a9a3ef] shrink-0" aria-hidden="true" />
                  )}
                  <span>{pill.text}</span>
                </button>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* Row 2: Projects and workspaces */}
        <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 py-12 border-t border-[#d5d8ef] items-center">
          <div className="order-2 md:order-1 relative pt-6">
            <div
              data-luti-spot
              className="relative rounded-3xl bg-[#19233e] text-[#f5f7ff] p-7 shadow-xl"
            >
              <img
                src={SPRITES.work}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 right-6 w-24 h-auto luti-anim-working"
              />
              <div className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-wider text-[#57ddf2]">
                <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Workspace preview</span>
              </div>
              <h4 className="text-2xl font-bold mt-2">{activeWorkspace.name}</h4>
              <p className="text-sm text-[#b2bdd4] mt-1">{activeWorkspace.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {SAMPLE_WORKSPACES.map((ws, idx) => (
                  <button
                    key={ws.id}
                    type="button"
                    aria-pressed={idx === workspaceIdx}
                    onClick={() => setWorkspaceIdx(idx)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition cursor-pointer ${
                      idx === workspaceIdx
                        ? "bg-[#f5f7ff] text-[#101426] border-transparent"
                        : "bg-white/5 text-[#b2bdd4] border-white/20 hover:text-white"
                    }`}
                  >
                    {ws.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="order-1 md:order-2">
            <h3 className="text-2xl font-bold text-[#101426]">Projects and workspaces</h3>
            <p className="mt-2.5 text-[#4e557d]">
              Move between study, work, and personal projects without losing your thread. Switch
              workspaces on the card to preview context switching.
            </p>
          </div>
        </RevealSection>

        {/* Row 3: Memory that stays useful */}
        <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 py-12 border-t border-[#d5d8ef] items-center">
          <div>
            <h3 className="text-2xl font-bold text-[#101426]">Memory that stays useful</h3>
            <p className="mt-2.5 text-[#4e557d]">
              Tell Luti something once. You can inspect, edit, or delete remembered preferences at any
              time — no opaque black-box tracking.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenDemoTab("memory")}
              className="mt-4 !bg-[#19233e] !text-[#f5f7ff] !border-transparent hover:!bg-[#243257]"
            >
              Inspect & edit demo memory
            </Button>
          </div>
          <blockquote className="m-0 font-display text-2xl md:text-3xl font-bold text-[#4845a6] leading-snug">
            “You said mornings are best for deep work. Shall we start with the hard one?”
          </blockquote>
        </RevealSection>

        {/* Row 4: AI conversations */}
        <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 py-12 border-t border-[#d5d8ef] items-center">
          <div>
            <h3 className="text-2xl font-bold text-[#101426]">AI conversations</h3>
            <p className="mt-2.5 text-[#4e557d]">
              Think out loud and turn an open question into a concrete next step.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenDemoTab("chat")}
              className="mt-4 !bg-[#19233e] !text-[#f5f7ff] !border-transparent hover:!bg-[#243257]"
            >
              Open sample chat
            </Button>
          </div>

          <div className="space-y-2.5">
            <div className="ml-auto max-w-[85%] rounded-2xl bg-[#a9a3ef] text-[#101426] font-medium px-4 py-3 text-sm">
              I’m stuck on my database design.
            </div>
            <div className="max-w-[85%] rounded-2xl bg-[#101426] text-[#f5f7ff] px-4 py-3 text-sm">
              Let’s start small. What should it remember first?
            </div>
            <p className="inline-flex items-center gap-1.5 font-mono-label text-xs text-[#4e557d] pt-1">
              <Sparkles className="w-3.5 h-3.5 text-[#4845a6]" aria-hidden="true" />
              <span>Sample conversation preview</span>
            </p>
          </div>
        </RevealSection>

        {/* Row 5: Voice interaction */}
        <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 py-12 border-t border-[#d5d8ef] items-center">
          <div className="relative pt-10">
            <div
              data-luti-spot
              className={`relative rounded-3xl bg-[#19233e] text-[#f5f7ff] p-7 text-center shadow-xl ${
                isSpeaking ? "luti-wave-active" : ""
              }`}
            >
              <div className="pointer-events-none absolute -top-[74px] left-7 w-28 h-[74px] overflow-hidden">
                <img
                  src={SPRITES.wave}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-auto luti-peek-img"
                />
              </div>

              <div
                aria-hidden="true"
                className="flex items-center justify-center gap-1.5 h-16 my-2"
              >
                {[14, 22, 18, 28, 16, 24, 20, 14].map((h, i) => (
                  <i
                    key={i}
                    style={{
                      height: `${h}px`,
                      animationDelay: `${i * 75}ms`
                    }}
                    className="w-1.5 rounded-full bg-[#a9a3ef] block transition-all"
                  />
                ))}
              </div>

              <Button
                variant="secondary"
                onClick={() => play("Hi, I am Luti. Shall we pick one thing to start?")}
                aria-pressed={isSpeaking}
                className="mt-2"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4 text-[#57ddf2]" aria-hidden="true" />
                    <span>Stop voice preview</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-[#57ddf2]" aria-hidden="true" />
                    <span>Preview a voice moment</span>
                  </>
                )}
              </Button>

              <p aria-live="polite" className="font-mono-label text-[11px] text-[#b2bdd4] mt-3 min-h-[1rem]">
                {statusMessage || "Uses simulated browser speech output only (mic not accessed)."}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-[#101426]">Text or voice</h3>
            <p className="mt-2.5 text-[#4e557d]">
              Type when it’s quiet, speak when your hands are busy. This preview demonstrates browser
              speech playback without recording from your microphone.
            </p>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
