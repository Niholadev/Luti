import { INITIAL_DEMO_STATE } from "../data/demoSeed";

const STORAGE_KEY = "luti_web_demo_state_v1";

function cloneSeed() {
  return JSON.parse(JSON.stringify(INITIAL_DEMO_STATE));
}

export function loadDemoState() {
  if (typeof window === "undefined") {
    return { state: cloneSeed(), storageError: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: cloneSeed(), storageError: null };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.chat) || !Array.isArray(parsed.memories)) {
      return { state: cloneSeed(), storageError: null };
    }
    return { state: parsed, storageError: null };
  } catch {
    return {
      state: cloneSeed(),
      storageError: "Browser storage is unavailable; demo changes will stay in memory for this session."
    };
  }
}

export function saveDemoState(state) {
  if (typeof window === "undefined") {
    return { ok: true, error: null };
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: "Could not save demo state to browser storage (quota or privacy mode)."
    };
  }
}

export function resetDemoState() {
  const fresh = cloneSeed();
  saveDemoState(fresh);
  return fresh;
}
