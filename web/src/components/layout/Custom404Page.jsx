import React from "react";
import { ArrowLeft, Compass, Sparkles } from "lucide-react";
import { Button } from "../common/Button";
import { LutiCharacter } from "../character/LutiCharacter";

export function Custom404Page({ path, onGoHome, onOpenDemo }) {
  return (
    <main className="min-h-screen bg-[#101426] text-[#f5f7ff] flex items-center justify-center px-5 py-16">
      <div className="max-w-xl w-full rounded-3xl bg-[#19233e] border border-white/15 p-8 md:p-10 text-center shadow-2xl">
        <p className="font-mono-label text-xs uppercase tracking-widest text-[#57ddf2]">
          Error 404 · Page not found
        </p>

        <div className="w-44 h-44 mx-auto my-5">
          <LutiCharacter behaviour="curious" personality="curious" />
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#f5f7ff]">
          Luti sniffed everywhere, but this spot is empty.
        </h1>

        <p className="text-sm md:text-base text-[#b2bdd4] mt-3">
          No route matches{" "}
          <code className="font-mono-label text-xs px-2 py-0.5 rounded bg-[#101426] text-[#a9a3ef]">
            {path || "/unknown"}
          </code>
          . Head back to the main companion page or test the local demo directly.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" onClick={onGoHome}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Luti home</span>
          </Button>
          <Button variant="secondary" onClick={onOpenDemo}>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Open demo app</span>
          </Button>
        </div>

        <p className="mt-6 inline-flex items-center gap-1.5 font-mono-label text-[11px] text-[#b2bdd4]">
          <Compass className="w-3.5 h-3.5 text-[#a9a3ef]" aria-hidden="true" />
          <span>Public frontend preview</span>
        </p>
      </div>
    </main>
  );
}
