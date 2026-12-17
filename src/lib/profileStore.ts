"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  DB_HYDRATED_EVENT,
  isLocalDbHydrated,
  mirrorWriteToDb,
  requestPersistentStorage,
  STORAGE_SYNC_EVENT,
} from "./localDb";

export type LearnerTrack = "beginner" | "intermediate";

export interface UserProfile {
  onboardingDone: boolean;
  name: string;
  track: LearnerTrack;
  updatedAt: number;
}

export const PROFILE_STORAGE_KEY = "nihongopedia.profile.v1";

const DEFAULT_PROFILE: UserProfile = {
  onboardingDone: false,
  name: "",
  track: "beginner",
  updatedAt: 0,
};

let cachedRaw: string | null | undefined = undefined;
let cachedProfile: UserProfile = DEFAULT_PROFILE;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function sanitizeProfile(raw: unknown): UserProfile {
  if (!raw || typeof raw !== "object") return DEFAULT_PROFILE;
  const obj = raw as Partial<UserProfile>;
  const name =
    typeof obj.name === "string" ? obj.name.trim().slice(0, 24) : "";
  const track: LearnerTrack =
    obj.track === "intermediate" ? "intermediate" : "beginner";
  const onboardingDone = obj.onboardingDone === true;
  const updatedAt =
    typeof obj.updatedAt === "number" && Number.isFinite(obj.updatedAt)
      ? obj.updatedAt
      : 0;
  return { onboardingDone, name, track, updatedAt };
}

function parseProfile(raw: string | null): UserProfile {
  if (!raw) return DEFAULT_PROFILE;
  try {
    return sanitizeProfile(JSON.parse(raw));
  } catch {
    return DEFAULT_PROFILE;
  }
}

function getSnapshot(): UserProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedProfile = parseProfile(raw);
    }
    return cachedProfile;
  } catch {
    return cachedProfile;
  }
}

function getServerSnapshot(): UserProfile {
  return DEFAULT_PROFILE;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PROFILE_STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  const onSync = () => {
    cachedRaw = undefined;
    listener();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
    window.addEventListener(STORAGE_SYNC_EVENT, onSync);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(STORAGE_SYNC_EVENT, onSync);
    }
  };
}

function persistProfile(next: UserProfile) {
  cachedProfile = next;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, serialized);
    }
    mirrorWriteToDb(PROFILE_STORAGE_KEY, serialized);
  } catch {
    // ignore write errors
  }
  emitChange();
}

export function completeOnboarding(track: LearnerTrack, name: string) {
  const cleanName = name.trim().slice(0, 24);
  persistProfile({
    onboardingDone: true,
    name: cleanName,
    track,
    updatedAt: Date.now(),
  });
  void requestPersistentStorage();
}

export function updateUserProfile(patch: Partial<Pick<UserProfile, "name" | "track">>) {
  const current = getSnapshot();
  persistProfile({
    ...current,
    name: patch.name !== undefined ? patch.name.trim().slice(0, 24) : current.name,
    track: patch.track ?? current.track,
    onboardingDone: true,
    updatedAt: Date.now(),
  });
}

function subscribeHydrated(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(DB_HYDRATED_EVENT, listener);
  return () => window.removeEventListener(DB_HYDRATED_EVENT, listener);
}

function getHydratedServerSnapshot(): boolean {
  return false;
}

export function useUserProfile() {
  const profile = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const dbReady = useSyncExternalStore(
    subscribeHydrated,
    isLocalDbHydrated,
    getHydratedServerSnapshot,
  );

  const saveOnboarding = useCallback((track: LearnerTrack, name: string) => {
    completeOnboarding(track, name);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, "name" | "track">>) => {
      updateUserProfile(patch);
    },
    [],
  );

  return { profile, dbReady, saveOnboarding, updateProfile };
}
