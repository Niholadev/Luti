import React from "react";
import { Button } from "./Button";

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-white/20 bg-[#19233e]/60 px-6 py-8">
      {Icon && (
        <div className="w-10 h-10 rounded-full bg-[#a9a3ef]/15 text-[#a9a3ef] flex items-center justify-center mb-3">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      )}
      <p className="font-semibold text-sm text-[#f5f7ff]">{title}</p>
      <p className="text-xs text-[#b2bdd4] mt-1 max-w-xs">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
