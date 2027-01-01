import { useCallback, useEffect, useRef, useState } from "react";

export function useSpeechPreview() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const timerRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stop = useCallback(() => {
    clearTimer();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setStatusMessage("Voice preview stopped.");
  }, []);

  const play = useCallback(
    (phrase = "Hi, I am Luti. Shall we pick one thing to start?") => {
      if (isSpeaking) {
        stop();
        return;
      }

      clearTimer();
      setIsSpeaking(true);

      const hasSpeechApi =
        typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        typeof window.SpeechSynthesisUtterance === "function";

      if (!hasSpeechApi) {
        setStatusMessage("Visual voice wave previewed (Speech Synthesis unavailable in this browser).");
        timerRef.current = window.setTimeout(() => {
          setIsSpeaking(false);
        }, 2800);
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new window.SpeechSynthesisUtterance(phrase);
        utterance.pitch = 1.35;
        utterance.rate = 1.02;
        utterance.onend = () => {
          clearTimer();
          setIsSpeaking(false);
          setStatusMessage("Simulated voice moment complete.");
        };
        utterance.onerror = () => {
          clearTimer();
          setIsSpeaking(false);
          setStatusMessage("Previewed visual voice wave (browser speech output blocked or muted).");
        };

        setStatusMessage(`Playing sample voice line: "${phrase}"`);
        window.speechSynthesis.speak(utterance);

        // Fallback safety timeout in case onend does not fire on some browsers.
        timerRef.current = window.setTimeout(() => {
          setIsSpeaking(false);
        }, 4000);
      } catch {
        setIsSpeaking(false);
        setStatusMessage("Previewed visual voice wave (browser speech output unavailable).");
      }
    },
    [isSpeaking, stop]
  );

  return { isSpeaking, statusMessage, play, stop };
}
