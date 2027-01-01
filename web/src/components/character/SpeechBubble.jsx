import React from "react";
import { AnimatePresence, motion } from "framer-motion";

export function SpeechBubble({ text, className = "", dark = false }) {
  return (
    <AnimatePresence mode="wait">
      {text && (
        <motion.div
          key={text}
          initial={{ opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.95 }}
          transition={{ duration: 0.22 }}
          className={`rounded-2xl px-3.5 py-2 font-mono-label text-xs shadow-lg ${
            dark
              ? "bg-[#101426] text-[#f5f7ff] border border-white/15"
              : "bg-[#f5f7ff] text-[#101426] font-medium"
          } ${className}`}
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
