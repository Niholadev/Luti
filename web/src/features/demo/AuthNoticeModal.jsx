import React from "react";
import { ArrowRight, Info } from "lucide-react";
import { Modal } from "../../components/common/Modal";
import { Button } from "../../components/common/Button";
import { LutiCharacter } from "../../components/character/LutiCharacter";

export function AuthNoticeModal({ open, mode, onClose, onProceedToDemo }) {
  const heading = mode === "up" ? "Get started: coming soon" : "Sign in: coming soon";

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Frontend Preview Notice"
      title={heading}
      maxWidthClass="max-w-lg"
    >
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="w-28 h-28 shrink-0">
          <LutiCharacter behaviour="curious" />
        </div>
        <div className="space-y-2.5">
          <p className="text-sm text-[#f5f7ff]">
            Accounts, cloud sync, and registration are intentionally excluded from this public
            frontend milestone.
          </p>
          <p className="inline-flex items-start gap-2 text-xs text-[#b2bdd4] rounded-2xl bg-[#19233e] border border-white/10 p-3">
            <Info className="w-4 h-4 text-[#57ddf2] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Nothing is submitted or stored on a server. You can preview Luti’s tasks, sample chat,
              and editable memory right in your browser.
            </span>
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
        <Button variant="primary" onClick={onProceedToDemo}>
          <span>Preview the demo app</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Button>
      </div>
    </Modal>
  );
}
