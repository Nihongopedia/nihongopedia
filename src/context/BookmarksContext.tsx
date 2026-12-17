"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { mirrorWriteToDb, STORAGE_SYNC_EVENT } from "@/lib/localDb";

interface BookmarksContextValue {
  ids: Set<string>;
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  count: number;
}

const STORAGE_KEY = "nihongopedia.bookmarks";
const EMPTY_SET = new Set<string>();
const BookmarksContext = createContext<BookmarksContextValue | null>(null);

let cachedRaw: string | null | undefined = undefined;
let cachedIds: Set<string> = EMPTY_SET;
const bookmarkListeners = new Set<() => void>();

function emitBookmarksChange() {
  bookmarkListeners.forEach((listener) => listener());
}

function subscribeBookmarks(listener: () => void) {
  bookmarkListeners.add(listener);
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
    bookmarkListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(STORAGE_SYNC_EVENT, onSync);
    }
  };
}

function parseBookmarks(raw: string | null): Set<string> {
  if (!raw) return EMPTY_SET;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((x): x is string => typeof x === "string"));
    }
  } catch {
    // ignore corrupted data
  }
  return EMPTY_SET;
}

function getBookmarksSnapshot(): Set<string> {
  if (typeof window === "undefined") return EMPTY_SET;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedIds = parseBookmarks(raw);
    }
    return cachedIds;
  } catch {
    return cachedIds;
  }
}

function getBookmarksServerSnapshot(): Set<string> {
  return EMPTY_SET;
}

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const ids = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getBookmarksServerSnapshot,
  );

  const toggle = useCallback((id: string) => {
    const next = new Set(getBookmarksSnapshot());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    cachedIds = next;
    try {
      const serialized = JSON.stringify([...next]);
      cachedRaw = serialized;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      }
      mirrorWriteToDb(STORAGE_KEY, serialized);
    } catch {
      // ignore storage write error
    }
    emitBookmarksChange();
  }, []);

  const has = useCallback((id: string) => ids.has(id), [ids]);

  const value = useMemo(
    () => ({ ids, has, toggle, count: ids.size }),
    [ids, has, toggle],
  );

  return (
    <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>
  );
}

export function useBookmarks(): BookmarksContextValue {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error("useBookmarks harus dipakai di dalam <BookmarksProvider>");
  }
  return ctx;
}
