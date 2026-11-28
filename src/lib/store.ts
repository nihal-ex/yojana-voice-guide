import { useSyncExternalStore } from "react";
import { EMPTY_PROFILE, type Profile } from "./schemes";

export type ChatMsg = { role: "user" | "assistant"; text: string };
export type AppState = {
  lang: string;
  profile: Profile;
  saved: string[];
  recent: string[];
  checked: string[];
  chat: ChatMsg[];
  demo: boolean;
};

const KEY = "yojanavaani-v1";
const DEFAULT: AppState = { lang: "hi", profile: EMPTY_PROFILE, saved: [], recent: [], checked: [], chat: [], demo: false };
let state: AppState = DEFAULT;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT, ...(JSON.parse(raw) as Partial<AppState>) };
  } catch { /* ignore */ }
}

export function setApp(fn: (s: AppState) => AppState) {
  load();
  state = fn(state);
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  subs.forEach((f) => f());
}

export function resetApp() { setApp(() => DEFAULT); }

export function useApp(): AppState {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => subs.delete(cb); },
    () => { load(); return state; },
    () => DEFAULT,
  );
}

export const toggleSaved = (id: string) =>
  setApp((s) => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] }));
export const markRecent = (id: string) =>
  setApp((s) => ({ ...s, recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 6) }));
