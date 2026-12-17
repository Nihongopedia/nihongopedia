"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { mirrorWriteToDb, STORAGE_SYNC_EVENT } from "@/lib/localDb";
import type { ReadingMode, SpeechGender, ThemeMode } from "@/lib/types";

interface SettingsState {
  readingMode: ReadingMode;
  theme: ThemeMode;
  speakerOn: boolean;
  speakerVolume: number;
  musicOn: boolean;
  musicVolume: number;
  sfxOn: boolean;
  speechRate: number;
  speechGender: SpeechGender;
}

interface SettingsContextValue extends SettingsState {
  setReadingMode: (mode: ReadingMode) => void;
  toggleReadingMode: () => void;
  setTheme: (theme: ThemeMode) => void;
  setSpeakerOn: (on: boolean) => void;
  toggleSpeaker: () => void;
  setSpeakerVolume: (vol: number) => void;
  setMusicOn: (on: boolean) => void;
  toggleMusic: () => void;
  setMusicVolume: (vol: number) => void;
  setSfxOn: (on: boolean) => void;
  toggleSfx: () => void;
  setSpeechRate: (rate: number) => void;
  setSpeechGender: (gender: SpeechGender) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: SettingsState = {
  readingMode: "furigana",
  theme: "system",
  speakerOn: true,
  speakerVolume: 0.85,
  musicOn: true,
  musicVolume: 0.35,
  sfxOn: true,
  speechRate: 0.85,
  speechGender: "female",
};

const STORAGE_KEY = "nihongopedia.settings";

const SettingsContext = createContext<SettingsContextValue | null>(null);

function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle(
    "dark",
    theme === "dark" || (theme === "system" && prefersDark),
  );
}

function parseSettings(raw: string | null): SettingsState {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<SettingsState> & {
      soundOn?: boolean;
      volume?: number;
    };
    const fallbackSound = typeof parsed.soundOn === "boolean" ? parsed.soundOn : true;
    const fallbackVol =
      typeof parsed.volume === "number" ? Math.min(1, Math.max(0, parsed.volume)) : 0.4;

    return {
      readingMode: parsed.readingMode === "romaji" ? "romaji" : "furigana",
      theme:
        parsed.theme === "light" || parsed.theme === "dark" ? parsed.theme : "system",
      speakerOn: typeof parsed.speakerOn === "boolean" ? parsed.speakerOn : fallbackSound,
      speakerVolume:
        typeof parsed.speakerVolume === "number"
          ? Math.min(1, Math.max(0, parsed.speakerVolume))
          : DEFAULT_SETTINGS.speakerVolume,
      musicOn: typeof parsed.musicOn === "boolean" ? parsed.musicOn : fallbackSound,
      musicVolume:
        typeof parsed.musicVolume === "number"
          ? Math.min(1, Math.max(0, parsed.musicVolume))
          : typeof parsed.volume === "number"
            ? fallbackVol
            : DEFAULT_SETTINGS.musicVolume,
      sfxOn: typeof parsed.sfxOn === "boolean" ? parsed.sfxOn : fallbackSound,
      speechRate:
        typeof parsed.speechRate === "number"
          ? Math.min(1.5, Math.max(0.5, parsed.speechRate))
          : DEFAULT_SETTINGS.speechRate,
      speechGender: parsed.speechGender === "male" ? "male" : "female",
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

let cachedRaw: string | null | undefined = undefined;
let cachedSettings: SettingsState = DEFAULT_SETTINGS;
const settingsListeners = new Set<() => void>();

function emitSettingsChange() {
  settingsListeners.forEach((listener) => listener());
}

function subscribeSettings(listener: () => void) {
  settingsListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) {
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
    settingsListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(STORAGE_SYNC_EVENT, onSync);
    }
  };
}

function getSettingsSnapshot(): SettingsState {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSettings = parseSettings(raw);
    }
    return cachedSettings;
  } catch {
    return cachedSettings;
  }
}

function getSettingsServerSnapshot(): SettingsState {
  return DEFAULT_SETTINGS;
}

function updateStoredSettings(updater: (prev: SettingsState) => SettingsState) {
  const prev = getSettingsSnapshot();
  const next = updater(prev);
  cachedSettings = next;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
    mirrorWriteToDb(STORAGE_KEY, serialized);
  } catch {
    // ignore quota/private mode errors
  }
  emitSettingsChange();
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot,
  );

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    if (settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [settings.theme]);

  const setReadingMode = useCallback(
    (readingMode: ReadingMode) => updateStoredSettings((s) => ({ ...s, readingMode })),
    [],
  );
  const toggleReadingMode = useCallback(
    () =>
      updateStoredSettings((s) => ({
        ...s,
        readingMode: s.readingMode === "furigana" ? "romaji" : "furigana",
      })),
    [],
  );
  const setTheme = useCallback(
    (theme: ThemeMode) => updateStoredSettings((s) => ({ ...s, theme })),
    [],
  );
  const setSpeakerOn = useCallback(
    (speakerOn: boolean) => updateStoredSettings((s) => ({ ...s, speakerOn })),
    [],
  );
  const toggleSpeaker = useCallback(
    () => updateStoredSettings((s) => ({ ...s, speakerOn: !s.speakerOn })),
    [],
  );
  const setSpeakerVolume = useCallback(
    (v: number) =>
      updateStoredSettings((s) => ({ ...s, speakerVolume: Math.min(1, Math.max(0, v)) })),
    [],
  );
  const setMusicOn = useCallback(
    (musicOn: boolean) => updateStoredSettings((s) => ({ ...s, musicOn })),
    [],
  );
  const toggleMusic = useCallback(
    () => updateStoredSettings((s) => ({ ...s, musicOn: !s.musicOn })),
    [],
  );
  const setMusicVolume = useCallback(
    (v: number) =>
      updateStoredSettings((s) => ({ ...s, musicVolume: Math.min(1, Math.max(0, v)) })),
    [],
  );
  const setSfxOn = useCallback(
    (sfxOn: boolean) => updateStoredSettings((s) => ({ ...s, sfxOn })),
    [],
  );
  const toggleSfx = useCallback(
    () => updateStoredSettings((s) => ({ ...s, sfxOn: !s.sfxOn })),
    [],
  );
  const setSpeechRate = useCallback(
    (r: number) =>
      updateStoredSettings((s) => ({ ...s, speechRate: Math.min(1.5, Math.max(0.5, r)) })),
    [],
  );
  const setSpeechGender = useCallback(
    (speechGender: SpeechGender) => updateStoredSettings((s) => ({ ...s, speechGender })),
    [],
  );
  const resetSettings = useCallback(() => {
    updateStoredSettings(() => ({ ...DEFAULT_SETTINGS }));
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      ...settings,
      setReadingMode,
      toggleReadingMode,
      setTheme,
      setSpeakerOn,
      toggleSpeaker,
      setSpeakerVolume,
      setMusicOn,
      toggleMusic,
      setMusicVolume,
      setSfxOn,
      toggleSfx,
      setSpeechRate,
      setSpeechGender,
      resetSettings,
    }),
    [
      settings,
      setReadingMode,
      toggleReadingMode,
      setTheme,
      setSpeakerOn,
      toggleSpeaker,
      setSpeakerVolume,
      setMusicOn,
      toggleMusic,
      setMusicVolume,
      setSfxOn,
      toggleSfx,
      setSpeechRate,
      setSpeechGender,
      resetSettings,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings harus dipakai di dalam <SettingsProvider>");
  }
  return ctx;
}
