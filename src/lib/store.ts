"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed store for demo state that must survive
 * route changes (profile from onboarding, whether bookings are set up).
 */

export type Profile = {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar: string | null; // data URL
};

export type AppState = {
  profile: Profile;
  bookingsSetUp: boolean;
  theme: { color: string; font: string };
};

const KEY = "creators-app-state-v1";

const DEFAULT_STATE: AppState = {
  profile: {
    email: "aanya@example.com",
    firstName: "Aanya",
    lastName: "Kapoor",
    username: "aanya",
    avatar: null,
  },
  bookingsSetUp: false,
  theme: { color: "purple", font: "Geist" },
};

let state: AppState = DEFAULT_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
}

export function getState(): AppState {
  load();
  return state;
}

export function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  load();
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* quota (large avatar) – keep in memory only */
  }
  listeners.forEach((l) => l());
}

export function updateProfile(patch: Partial<Profile>) {
  setState((s) => ({ profile: { ...s.profile, ...patch } }));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useAppState<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(getState()),
    () => selector(DEFAULT_STATE),
  );
}
