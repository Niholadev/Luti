import React from "react";

const TONE_MAP = {
  demo: "bg-[#a9a3ef]/15 text-[#c7c2fa] border-[#a9a3ef]/35",
  cyan: "bg-[#57ddf2]/12 text-[#85e9f8] border-[#57ddf2]/35",
  warning: "bg-[#ffd166]/12 text-[#ffe08a] border-[#ffd166]/35",
  error: "bg-[#ff7b8a]/15 text-[#ffb3bc] border-[#ff7b8a]/35"
};

export function StatusBadge({ icon: Icon, children, tone = "demo", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-label text-[11px] leading-none ${TONE_MAP[tone] || TONE_MAP.demo} ${className}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
