"use client";

const DB_NAME = "nihongopedia-db";
const DB_VERSION = 1;
const STORE_NAME = "kv";

export const PERSISTED_KEYS = [
  "nihongopedia.profile.v1",
  "nihongopedia.progress.v1",
  "nihongopedia.kana.mastered",
  "nihongopedia.bookmarks",
  "nihongopedia.settings",
] as const;

const EXTRA_CLEANUP_KEYS = ["jlpt_show_reading", "jlpt_show_meaning"] as const;

export const STORAGE_SYNC_EVENT = "nihongopedia:storage-sync";
export const DB_HYDRATED_EVENT = "nihongopedia:db-hydrated";

let dbPromise: Promise<IDBDatabase | null> | null = null;
let hydratedFlag = false;
let persistedFlag = false;
let idbAvailableFlag = false;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "key" });
        }
      };
      request.onsuccess = () => {
        idbAvailableFlag = true;
        resolve(request.result);
      };
      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
      request.onblocked = () => {
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

export function mirrorWriteToDb(key: string, value: string): void {
  if (typeof window === "undefined") return;
  void (async () => {
    const db = await openDb();
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({
        key,
        value,
        updatedAt: Date.now(),
      });
    } catch {
      // ignore IDB write errors in restricted/private mode
    }
  })();
}

export async function mirrorAllFromLocalStorage(): Promise<void> {
  if (typeof window === "undefined") return;
  const db = await openDb();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    for (const key of PERSISTED_KEYS) {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        store.put({ key, value: raw, updatedAt: Date.now() });
      }
    }
  } catch {
    // ignore
  }
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.storage) return false;
  try {
    if (typeof navigator.storage.persisted === "function") {
      const already = await navigator.storage.persisted();
      if (already) {
        persistedFlag = true;
        return true;
      }
    }
    if (typeof navigator.storage.persist === "function") {
      const granted = await navigator.storage.persist();
      persistedFlag = granted;
      return granted;
    }
  } catch {
    // ignore unsupported permissions
  }
  return false;
}

export function isLocalDbHydrated(): boolean {
  return hydratedFlag;
}

export function getStorageDurabilitySync(): { idbAvailable: boolean; persisted: boolean } {
  return { idbAvailable: idbAvailableFlag, persisted: persistedFlag };
}

/**
 * Bidirectional self-healing hydration between IndexedDB and localStorage.
 * Restores any keys evicted from localStorage back from IndexedDB,
 * backfills IndexedDB from localStorage, and requests persistent storage.
 */
export async function hydrateLocalDb(): Promise<{
  restoredCount: number;
  persisted: boolean;
  idbAvailable: boolean;
}> {
  if (typeof window === "undefined") {
    return { restoredCount: 0, persisted: false, idbAvailable: false };
  }

  let restoredCount = 0;
  const db = await openDb();

  if (db) {
    try {
      const rows = await new Promise<Array<{ key: string; value: string }>>((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => {
          const result = Array.isArray(req.result) ? req.result : [];
          resolve(
            result.filter(
              (r): r is { key: string; value: string } =>
                Boolean(r) && typeof r.key === "string" && typeof r.value === "string",
            ),
          );
        };
        req.onerror = () => resolve([]);
      });

      const idbMap = new Map(rows.map((r) => [r.key, r.value]));
      const toBackfill: Array<{ key: string; value: string }> = [];

      for (const key of PERSISTED_KEYS) {
        let lsVal: string | null = null;
        try {
          lsVal = window.localStorage.getItem(key);
        } catch {
          lsVal = null;
        }
        const idbVal = idbMap.get(key) ?? null;

        if (!lsVal && idbVal) {
          // Recover evicted localStorage entry from IndexedDB
          try {
            window.localStorage.setItem(key, idbVal);
            restoredCount += 1;
          } catch {
            // ignore quota errors
          }
        } else if (lsVal && !idbVal) {
          // Backfill IndexedDB from existing localStorage
          toBackfill.push({ key, value: lsVal });
        }
      }

      if (toBackfill.length > 0) {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        for (const item of toBackfill) {
          store.put({ key: item.key, value: item.value, updatedAt: Date.now() });
        }
      }
    } catch {
      // ignore IDB read failures
    }
  }

  const persisted = await requestPersistentStorage();
  hydratedFlag = true;

  if (restoredCount > 0) {
    window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
  }
  window.dispatchEvent(new Event(DB_HYDRATED_EVENT));

  return { restoredCount, persisted, idbAvailable: Boolean(db) };
}

/**
 * Completely clears all Nihongopedia local user data from both IndexedDB and localStorage
 * so the user can restart their learning session and onboarding cleanly.
 */
export async function wipeAllLocalData(): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    for (const key of [...PERSISTED_KEYS, ...EXTRA_CLEANUP_KEYS]) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }

  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  window.dispatchEvent(new Event(STORAGE_SYNC_EVENT));
}
