"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getKanaList, type KanaScript } from "@/lib/kana";
import { recordDailyActivity } from "@/lib/learningStore";
import { mirrorWriteToDb, STORAGE_SYNC_EVENT } from "@/lib/localDb";

const STORAGE_KEY = "nihongopedia.kana.mastered";
const EMPTY_SET = new Set<string>();

let cachedRaw: string | null | undefined = undefined;
let cachedIds: Set<string> = EMPTY_SET;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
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
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(STORAGE_SYNC_EVENT, onSync);
    }
  };
}

function parseIds(raw: string | null): Set<string> {
  if (!raw) return EMPTY_SET;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === "string"));
    }
  } catch {
    // ignore malformed storage value
  }
  return EMPTY_SET;
}

function getSnapshot(): Set<string> {
  if (typeof window === "undefined") return EMPTY_SET;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedIds = parseIds(raw);
    }
    return cachedIds;
  } catch {
    return cachedIds;
  }
}

function getServerSnapshot(): Set<string> {
  return EMPTY_SET;
}

function persistIds(next: Set<string>) {
  cachedIds = next;
  try {
    const serialized = JSON.stringify([...next]);
    cachedRaw = serialized;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
    mirrorWriteToDb(STORAGE_KEY, serialized);
  } catch {
    // ignore storage quota/write errors
  }
  emitChange();
}

export function useKanaProgress() {
  const masteredIds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const has = useCallback((id: string) => masteredIds.has(id), [masteredIds]);

  const toggle = useCallback((id: string) => {
    const next = new Set(getSnapshot());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    persistIds(next);
  }, []);

  const markMastered = useCallback((id: string) => {
    recordDailyActivity(1);
    const current = getSnapshot();
    if (current.has(id)) return;
    const next = new Set(current);
    next.add(id);
    persistIds(next);
  }, []);

  const resetScript = useCallback((script: KanaScript | "both") => {
    const removeIds = new Set(getKanaList(script, "all").map((entry) => entry.id));
    const next = new Set([...getSnapshot()].filter((id) => !removeIds.has(id)));
    persistIds(next);
  }, []);

  return { masteredIds, has, toggle, markMastered, resetScript };
}
