import React from "react";

const VARIANT_CLASSES = {
  primary:
    "luti-gradient-bg text-[#101426] font-semibold border border-transparent shadow-lg shadow-[#57ddf2]/15 hover:brightness-105",
  secondary:
    "bg-white/5 text-[#f5f7ff] border border-white/20 hover:bg-white/10 hover:border-white/35",
  activeLight:
    "bg-[#f5f7ff] text-[#101426] font-semibold border border-transparent hover:bg-white",
  ghost:
    "bg-transparent text-[#b2bdd4] border border-white/15 hover:text-[#f5f7ff] hover:border-white/30"
};

export function Button({
  children,
  variant = "secondary",
  size = "md",
  active = false,
  className = "",
  type = "button",
  ...props
}) {
  const sizeClass =
    size === "sm"
      ? "px-3.5 py-1.5 text-xs"
      : size === "lg"
        ? "px-6 py-3 text-sm"
        : "px-5 py-2.5 text-sm";

  const resolvedVariant = active ? VARIANT_CLASSES.activeLight : VARIANT_CLASSES[variant];

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full transition duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:translate-y-0 hover:-translate-y-0.5 ${sizeClass} ${resolvedVariant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
