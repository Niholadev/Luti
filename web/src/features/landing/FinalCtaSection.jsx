import React from "react";
import { ArrowRight } from "lucide-react";
import { RevealSection } from "../../components/animations/RevealSection";
import { Button } from "../../components/common/Button";
import { LutiCharacter } from "../../components/character/LutiCharacter";

export function FinalCtaSection({ onOpenAuth, onOpenDemo }) {
  return (
    <section className="mx-auto max-w-[1100px] px-5 py-10">
      <RevealSection>
        <div
          data-luti-spot
          className="rounded-3xl luti-gradient-bg text-[#101426] p-8 md:p-14 grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-8 items-center shadow-2xl"
        >
          <div>
            <h2 className="text-[clamp(28px,3.6vw,42px)] font-extrabold text-[#101426]">
              Ready to bring Luti to your desktop?
            </h2>
            <p className="mt-3 text-base text-[#101426]/85 font-medium">
              Accounts open later during public beta. For now, explore the interactive frontend demo
              stored locally in your browser.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="activeLight" size="lg" onClick={onOpenDemo}>
                <span>Preview demo app</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onOpenAuth("in")}
                className="!border-[#101426]/30 !text-[#101426] !bg-white/25 hover:!bg-white/45"
              >
                Sign in (preview)
              </Button>
            </div>
          </div>

          <div className="w-52 h-52 mx-auto">
            <LutiCharacter behaviour="curious" decorative />
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
