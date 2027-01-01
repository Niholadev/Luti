import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BEHAVIOURS, SPRITES } from "../../data/behaviours";

const BEHAVIOUR_BY_ID = Object.fromEntries(BEHAVIOURS.map((item) => [item.id, item]));

export function LutiCharacter({
  behaviour = "idle",
  personality = "calm",
  className = "",
  imgClassName = "",
  animate = true,
  decorative = false,
  altOverride
}) {
  const [status, setStatus] = useState("loading");
  const config = BEHAVIOUR_BY_ID[behaviour] || BEHAVIOUR_BY_ID.idle;
  const src = SPRITES[config.sprite] || SPRITES.sit;
  const animClass = animate ? `luti-anim-${config.id}` : "";
  const playfulAccent =
    animate && personality === "curious" && ["idle", "walking", "sitting", "curious"].includes(config.id)
      ? "drop-shadow-[0_10px_22px_rgba(169,163,239,0.28)]"
      : "drop-shadow-[0_10px_22px_rgba(6,8,18,0.45)]";

  if (status === "error") {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl bg-[#19233e] border border-white/15 text-xs font-mono-label text-[#b2bdd4] p-4 ${className}`}
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : altOverride || config.alt}
      >
        Luti sprite unavailable
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      {status === "loading" && (
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-full bg-[#a9a3ef]/15 animate-pulse"
        />
      )}
      <AnimatePresence mode="wait">
        <motion.img
          key={src + config.id}
          src={src}
          alt={decorative ? "" : altOverride || config.alt}
          aria-hidden={decorative ? "true" : undefined}
          draggable={false}
          loading="eager"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          initial={{ opacity: 0.35, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.35, scale: 0.97 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className={`w-full h-full object-contain ${animClass} ${playfulAccent} ${imgClassName}`}
        />
      </AnimatePresence>
    </div>
  );
}
