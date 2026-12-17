"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { JLPT_LEVELS, parseLevelFromId } from "@/lib/jlpt";
import {
  mirrorAllFromLocalStorage,
  mirrorWriteToDb,
  STORAGE_SYNC_EVENT,
} from "@/lib/localDb";
import {
  PROFILE_STORAGE_KEY,
  sanitizeProfile,
  type UserProfile,
} from "@/lib/profileStore";
import type { JlptLevel } from "@/lib/types";

export { STORAGE_SYNC_EVENT };

function subscribeMinuteClock(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const id = window.setInterval(listener, 60_000);
  return () => window.clearInterval(id);
}

function getMinuteClockSnapshot(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function getMinuteClockServerSnapshot(): number {
  return 0;
}

const PROGRESS_STORAGE_KEY = "nihongopedia.progress.v1";
const SETTINGS_STORAGE_KEY = "nihongopedia.settings";
const BOOKMARKS_STORAGE_KEY = "nihongopedia.bookmarks";
const KANA_STORAGE_KEY = "nihongopedia.kana.mastered";

export const LEVEL_TOTALS: Record<JlptLevel, number> = {
  n5: 400,
  n4: 815,
  n3: 1025,
  n2: 1057,
  n1: 3286,
};

const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 21] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface WordSrsRecord {
  id: string;
  level: JlptLevel;
  box: number; // 0 = perlu ulang, 1 = 1h, 2 = 3h, 3 = 7h, 4 = 21h
  correct: number;
  wrong: number;
  streak: number;
  nextReviewAt: number;
  lastReviewedAt: number;
}

export interface LearningProgressState {
  words: Record<string, WordSrsRecord>;
  activityByDate: Record<string, number>;
  bestStreak: number;
}

const EMPTY_STATE: LearningProgressState = {
  words: {},
  activityByDate: {},
  bestStreak: 0,
};

let cachedRaw: string | null | undefined = undefined;
let cachedState: LearningProgressState = EMPTY_STATE;
const listeners = new Set<() => void>();

export function localDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, delta: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + delta);
  return copy;
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

function isValidLevel(v: unknown): v is JlptLevel {
  return v === "n5" || v === "n4" || v === "n3" || v === "n2" || v === "n1";
}

function sanitizeProgress(raw: unknown): LearningProgressState {
  if (!raw || typeof raw !== "object") return EMPTY_STATE;
  const obj = raw as Partial<LearningProgressState>;
  const words: Record<string, WordSrsRecord> = {};
  if (obj.words && typeof obj.words === "object") {
    for (const [id, rec] of Object.entries(obj.words)) {
      if (!rec || typeof rec !== "object") continue;
      const r = rec as Partial<WordSrsRecord>;
      const level = isValidLevel(r.level) ? r.level : parseLevelFromId(id);
      if (!level) continue;
      words[id] = {
        id,
        level,
        box: typeof r.box === "number" ? Math.min(4, Math.max(0, Math.floor(r.box))) : 0,
        correct: typeof r.correct === "number" ? Math.max(0, Math.floor(r.correct)) : 0,
        wrong: typeof r.wrong === "number" ? Math.max(0, Math.floor(r.wrong)) : 0,
        streak: typeof r.streak === "number" ? Math.max(0, Math.floor(r.streak)) : 0,
        nextReviewAt: typeof r.nextReviewAt === "number" ? r.nextReviewAt : 0,
        lastReviewedAt: typeof r.lastReviewedAt === "number" ? r.lastReviewedAt : 0,
      };
    }
  }

  const activityByDate: Record<string, number> = {};
  if (obj.activityByDate && typeof obj.activityByDate === "object") {
    for (const [day, count] of Object.entries(obj.activityByDate)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && typeof count === "number" && count > 0) {
        activityByDate[day] = Math.floor(count);
      }
    }
  }

  const bestStreak =
    typeof obj.bestStreak === "number" && Number.isFinite(obj.bestStreak)
      ? Math.max(0, Math.floor(obj.bestStreak))
      : 0;

  return { words, activityByDate, bestStreak };
}

function parseProgress(raw: string | null): LearningProgressState {
  if (!raw) return EMPTY_STATE;
  try {
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return EMPTY_STATE;
  }
}

function getSnapshot(): LearningProgressState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedState = parseProgress(raw);
    }
    return cachedState;
  } catch {
    return cachedState;
  }
}

function getServerSnapshot(): LearningProgressState {
  return EMPTY_STATE;
}

function persistState(next: LearningProgressState) {
  cachedState = next;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
    }
    mirrorWriteToDb(PROGRESS_STORAGE_KEY, serialized);
  } catch {
    // ignore storage quota errors
  }
  emitChange();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PROGRESS_STORAGE_KEY) {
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

export interface StreakStats {
  currentStreak: number;
  bestStreak: number;
  todayCount: number;
  activeToday: boolean;
  totalDays: number;
}

export function computeStreakStats(
  state: LearningProgressState,
  now: Date = new Date(),
): StreakStats {
  const todayKey = localDateKey(now);
  const todayCount = state.activityByDate[todayKey] ?? 0;
  const activeToday = todayCount > 0;

  let cursor = activeToday ? now : addDays(now, -1);
  let streak = 0;
  while ((state.activityByDate[localDateKey(cursor)] ?? 0) > 0) {
    streak += 1;
    cursor = addDays(cursor, -1);
    if (streak > 3650) break;
  }

  return {
    currentStreak: streak,
    bestStreak: Math.max(state.bestStreak, streak),
    todayCount,
    activeToday,
    totalDays: Object.keys(state.activityByDate).length,
  };
}

export function recordDailyActivity(amount = 1) {
  if (typeof window === "undefined" || amount <= 0) return;
  const prev = getSnapshot();
  const todayKey = localDateKey();
  const nextActivity = {
    ...prev.activityByDate,
    [todayKey]: (prev.activityByDate[todayKey] ?? 0) + amount,
  };
  const temp: LearningProgressState = {
    ...prev,
    activityByDate: nextActivity,
  };
  const stats = computeStreakStats(temp);
  persistState({
    ...temp,
    bestStreak: stats.bestStreak,
  });
}

export function recordWordReview(
  wordId: string,
  level: JlptLevel | null,
  isCorrect: boolean,
) {
  if (typeof window === "undefined") return;
  const resolvedLevel = level ?? parseLevelFromId(wordId);
  if (!resolvedLevel) {
    recordDailyActivity(1);
    return;
  }

  const prev = getSnapshot();
  const existing = prev.words[wordId];
  const now = Date.now();

  let nextBox: number;
  let nextReviewAt: number;
  if (isCorrect) {
    nextBox = Math.min(4, (existing?.box ?? 0) + 1);
    const intervalDays = SRS_INTERVAL_DAYS[nextBox] ?? 1;
    nextReviewAt = now + intervalDays * DAY_MS;
  } else {
    nextBox = 0;
    nextReviewAt = now;
  }

  const updatedRecord: WordSrsRecord = {
    id: wordId,
    level: resolvedLevel,
    box: nextBox,
    correct: (existing?.correct ?? 0) + (isCorrect ? 1 : 0),
    wrong: (existing?.wrong ?? 0) + (isCorrect ? 0 : 1),
    streak: isCorrect ? (existing?.streak ?? 0) + 1 : 0,
    nextReviewAt,
    lastReviewedAt: now,
  };

  const todayKey = localDateKey();
  const nextActivity = {
    ...prev.activityByDate,
    [todayKey]: (prev.activityByDate[todayKey] ?? 0) + 1,
  };

  const nextState: LearningProgressState = {
    words: {
      ...prev.words,
      [wordId]: updatedRecord,
    },
    activityByDate: nextActivity,
    bestStreak: prev.bestStreak,
  };
  const stats = computeStreakStats(nextState);
  persistState({
    ...nextState,
    bestStreak: stats.bestStreak,
  });
}

export function resetLearningProgress() {
  persistState(EMPTY_STATE);
}

export interface NihongopediaBackup {
  app: "Nihongopedia";
  version: 1;
  exportedAt: string;
  profile?: UserProfile;
  settings: unknown;
  bookmarks: string[];
  kanaMastered: string[];
  progress: LearningProgressState;
}

export function exportAllUserData(): string {
  if (typeof window === "undefined") {
    return JSON.stringify({
      app: "Nihongopedia",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: null,
      bookmarks: [],
      kanaMastered: [],
      progress: EMPTY_STATE,
    });
  }

  let profile: UserProfile | undefined = undefined;
  let settings: unknown = null;
  let bookmarks: string[] = [];
  let kanaMastered: string[] = [];

  try {
    const rawProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (rawProfile) profile = sanitizeProfile(JSON.parse(rawProfile));
  } catch {
    profile = undefined;
  }
  try {
    const rawSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (rawSettings) settings = JSON.parse(rawSettings);
  } catch {
    settings = null;
  }
  try {
    const rawBookmarks = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (rawBookmarks) {
      const parsed = JSON.parse(rawBookmarks);
      if (Array.isArray(parsed)) {
        bookmarks = parsed.filter((x): x is string => typeof x === "string");
      }
    }
  } catch {
    bookmarks = [];
  }
  try {
    const rawKana = window.localStorage.getItem(KANA_STORAGE_KEY);
    if (rawKana) {
      const parsed = JSON.parse(rawKana);
      if (Array.isArray(parsed)) {
        kanaMastered = parsed.filter((x): x is string => typeof x === "string");
      }
    }
  } catch {
    kanaMastered = [];
  }

  const backup: NihongopediaBackup = {
    app: "Nihongopedia",
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    settings,
    bookmarks,
    kanaMastered,
    progress: getSnapshot(),
  };

  return JSON.stringify(backup, null, 2);
}

export function importAllUserData(rawText: string): { ok: true; summary: string } | { ok: false; error: string } {
  if (typeof window === "undefined") {
    return { ok: false, error: "Penyimpanan lokal tidak tersedia." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: "File bukan format JSON yang valid." };
  }

  if (!parsed || typeof parsed !== "object") {
    return { ok: false, error: "Struktur file cadangan tidak dikenali." };
  }

  const obj = parsed as Partial<NihongopediaBackup>;
  if (obj.app !== "Nihongopedia" || obj.version !== 1) {
    return { ok: false, error: "File ini bukan cadangan resmi dari Nihongopedia." };
  }

  const bookmarks = Array.isArray(obj.bookmarks)
    ? Array.from(new Set(obj.bookmarks.filter((x): x is string => typeof x === "string")))
    : [];
  const kanaMastered = Array.isArray(obj.kanaMastered)
    ? Array.from(new Set(obj.kanaMastered.filter((x): x is string => typeof x === "string")))
    : [];
  const progress = sanitizeProgress(obj.progress);

  try {
    if (obj.profile && typeof obj.profile === "object") {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(sanitizeProfile(obj.profile)),
      );
    }
    if (obj.settings && typeof obj.settings === "object") {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(obj.settings));
    }
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    window.localStorage.setItem(KANA_STORAGE_KEY, JSON.stringify(kanaMastered));
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    return { ok: false, error: "Gagal menyimpan data ke penyimpanan lokal browser." };
  }

  cachedRaw = undefined;
  void mirrorAllFromLocalStorage();
  window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
  emitChange();

  const totalWords = Object.keys(progress.words).length;
  return {
    ok: true,
    summary: `Berhasil dipulihkan: ${kanaMastered.length} kana, ${totalWords} progres kata, dan ${bookmarks.length} bookmark.`,
  };
}

export function useLearningProgress() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const nowMinuteMs = useSyncExternalStore(
    subscribeMinuteClock,
    getMinuteClockSnapshot,
    getMinuteClockServerSnapshot,
  );

  const streakStats = useMemo(
    () => computeStreakStats(state, nowMinuteMs > 0 ? new Date(nowMinuteMs) : new Date(0)),
    [state, nowMinuteMs],
  );

  const levelMastered = useMemo(() => {
    const counts: Record<JlptLevel, number> = { n5: 0, n4: 0, n3: 0, n2: 0, n1: 0 };
    for (const rec of Object.values(state.words)) {
      if (rec.box >= 1 && JLPT_LEVELS.includes(rec.level)) {
        counts[rec.level] += 1;
      }
    }
    return counts;
  }, [state.words]);

  const dueWordIds = useMemo(() => {
    if (nowMinuteMs === 0) return [];
    const cutoff = nowMinuteMs + 60_000;
    return Object.values(state.words)
      .filter((rec) => rec.nextReviewAt <= cutoff)
      .sort((a, b) => a.box - b.box || a.nextReviewAt - b.nextReviewAt)
      .map((rec) => rec.id);
  }, [state.words, nowMinuteMs]);

  const mistakeWordIds = useMemo(() => {
    return Object.values(state.words)
      .filter((rec) => rec.wrong > 0 && (rec.box === 0 || rec.wrong >= rec.correct))
      .sort((a, b) => b.wrong - a.wrong || a.lastReviewedAt - b.lastReviewedAt)
      .map((rec) => rec.id);
  }, [state.words]);

  const totalMasteredWords = useMemo(
    () => Object.values(levelMastered).reduce((sum, n) => sum + n, 0),
    [levelMastered],
  );

  const recordReview = useCallback(
    (wordId: string, level: JlptLevel | null, isCorrect: boolean) => {
      recordWordReview(wordId, level, isCorrect);
    },
    [],
  );

  const logActivity = useCallback((amount = 1) => {
    recordDailyActivity(amount);
  }, []);

  return {
    state,
    streakStats,
    levelMastered,
    totalMasteredWords,
    dueWordIds,
    mistakeWordIds,
    recordReview,
    logActivity,
    resetProgress: resetLearningProgress,
  };
}
