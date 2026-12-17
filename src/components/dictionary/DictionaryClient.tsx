"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import { Mascot } from "@/components/mascot/UsagiMascot";
import { Icon } from "@/components/ui/Icon";
import { KanjiText } from "@/components/ui/KanjiText";
import { Pill } from "@/components/ui/Pill";
import { KanjiWriterPractice } from "@/components/writer/KanjiWriterPractice";
import { KanjiWriterView } from "@/components/writer/KanjiWriterView";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSettings } from "@/context/SettingsContext";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import {
  altReading,
  displayReading,
  JLPT_LEVELS,
  levelLabel,
  loadLevel,
  parseLevelFromId,
} from "@/lib/jlpt";
import { searchWords } from "@/lib/search";
import type { JlptLevel, KanjiWord, ReadingMode } from "@/lib/types";

function WordCard({
  word,
  readingMode,
  onOpen,
  showReading = true,
  showMeaning = true,
}: {
  word: KanjiWord;
  readingMode: ReadingMode;
  onOpen: () => void;
  showReading?: boolean;
  showMeaning?: boolean;
}) {
  const { has, toggle } = useBookmarks();
  const { speak, speaking } = useSpeech();
  const bookmarked = has(word.id);

  return (
    <div
      className={cn(
        "relative w-full rounded-2xl border-2 border-(--color-border) bg-(--color-surface)",
        "transition-all duration-100 hover:border-(--color-primary)",
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full cursor-pointer flex-col items-center gap-1 rounded-2xl p-4 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) active:translate-y-px"
      >
        <KanjiText className="text-3xl font-bold">{word.k}</KanjiText>

        {showReading && (
          <span
            lang={readingMode === "furigana" ? "ja" : undefined}
            className={cn(
              "text-sm font-bold text-(--color-primary-text)",
              readingMode === "furigana" && "font-kanji",
            )}
          >
            {displayReading(word, readingMode)}
          </span>
        )}

        {showMeaning && (
          <span className="line-clamp-1 text-xs font-medium text-(--color-muted)">
            {word.m[0] ?? ""}
          </span>
        )}
      </button>

      <button
        type="button"
        aria-label={`Lafalkan ${word.k}`}
        onClick={() => speak(word.f)}
        className={cn(
          "absolute left-2 top-2 z-10 grid h-7 w-7 cursor-pointer place-items-center rounded-full text-base transition-all",
          speaking
            ? "scale-110 bg-(--color-primary-soft) text-(--color-primary)"
            : "text-(--color-muted) hover:bg-(--color-soft) hover:text-(--color-text) active:scale-95",
        )}
      >
        <Icon name="volume" className={cn(speaking && "animate-pulse")} />
      </button>

      <button
        type="button"
        aria-label={bookmarked ? `Hapus bookmark ${word.k}` : `Tandai bookmark ${word.k}`}
        aria-pressed={bookmarked}
        onClick={() => toggle(word.id)}
        className={cn(
          "absolute right-2 top-2 z-10 grid h-7 w-7 cursor-pointer place-items-center rounded-full text-base transition-colors",
          bookmarked
            ? "text-(--color-gold-edge) dark:text-(--color-gold)"
            : "text-(--color-muted) hover:text-(--color-text)",
        )}
      >
        <Icon name={bookmarked ? "bookmark-filled" : "bookmark"} />
      </button>
    </div>
  );
}

const emptySubscribe = () => () => {};

const flagListeners = new Set<() => void>();
function subscribeFlag(listener: () => void) {
  flagListeners.add(listener);
  const onStorage = () => listener();
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    flagListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}
function setLocalStorageFlag(key: string, value: boolean) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // ignore
  }
  flagListeners.forEach((l) => l());
}
function useLocalStorageFlag(key: string, defaultValue: boolean): [boolean, () => void] {
  const value = useSyncExternalStore(
    subscribeFlag,
    () => {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return defaultValue;
        return raw !== "false";
      } catch {
        return defaultValue;
      }
    },
    () => defaultValue,
  );
  const toggle = () => setLocalStorageFlag(key, !value);
  return [value, toggle];
}

function WordDetailModal({
  word,
  readingMode,
  level,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  word: KanjiWord;
  readingMode: ReadingMode;
  level: JlptLevel;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const { has, toggle } = useBookmarks();
  const { speak, speaking } = useSpeech();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [writingMode, setWritingMode] = useState(false);
  const [charIdx, setCharIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }
      if (!writingMode) {
        if (e.key === "ArrowLeft") onPrev();
        else if (e.key === "ArrowRight") onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      prevFocused?.focus?.();
    };
  }, [onClose, onPrev, onNext, writingMode]);

  const handleCopy = async () => {
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(word.k);
        success = true;
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = word.k;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand("copy");
        document.body.removeChild(textarea);
      }
    } catch {
      success = false;
    }
    if (!success) return;
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  if (!mounted) return null;

  const bookmarked = has(word.id);
  const chars = Array.from(word.k);
  const mainReading = displayReading(word, readingMode);
  const secondaryReading = altReading(word, readingMode);

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Detail kata"
    >
      <button
        type="button"
        aria-label="Tutup"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="custom-scrollbar animate-slide-up relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-2xl outline-none sm:rounded-3xl"
      >
        {writingMode ? (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setWritingMode(false)}
                aria-label="Kembali ke detail kata"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
              >
                <Icon name="back" />
              </button>
              <span className="font-extrabold text-(--color-text)">Latihan Menulis</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
              >
                <Icon name="close" />
              </button>
            </div>

            {chars.length > 1 && (
              <div className="mb-4 flex flex-wrap justify-center gap-2">
                {chars.map((ch, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCharIdx(i)}
                    className={cn(
                      "font-kanji h-10 w-10 cursor-pointer rounded-xl border-2 text-lg font-extrabold transition-all active:translate-y-px",
                      charIdx === i
                        ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary)"
                        : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft)",
                    )}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-center py-2">
              <KanjiWriterPractice key={`${word.id}-${charIdx}`} character={chars[charIdx]} />
            </div>

            <div className="mt-4 text-center">
              <p className="text-xl font-extrabold text-(--color-primary-text)">{mainReading}</p>
              <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-(--color-muted)">
                {word.m.join(", ")}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-(--color-primary-soft) px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-(--color-primary-text)">
                  JLPT {levelLabel(level)}
                </span>
                <span className="rounded-full bg-(--color-soft) px-2.5 py-1 text-xs font-bold text-(--color-muted)">
                  {word.kind === "kanji" ? "Kanji" : "Kosakata"}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
              >
                <Icon name="close" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-1 py-2 text-center">
              <div className="relative flex min-h-[130px] items-center justify-center py-1">
                <KanjiWriterView
                  characters={word.k}
                  size={
                    chars.length === 1
                      ? 120
                      : chars.length === 2
                        ? 96
                        : chars.length === 3
                          ? 80
                          : 64
                  }
                />
              </div>

              <p
                lang={readingMode === "furigana" ? "ja" : undefined}
                className={cn(
                  "mt-1 text-2xl font-extrabold text-(--color-primary-text)",
                  readingMode === "furigana" && "font-kanji",
                )}
              >
                {mainReading}
              </p>
              <p className="text-sm font-semibold text-(--color-muted)">
                {readingMode === "furigana" ? "Romaji" : "Furigana"}:{" "}
                <span
                  lang={readingMode === "romaji" ? "ja" : undefined}
                  className={cn(readingMode === "romaji" && "font-kanji")}
                >
                  {secondaryReading}
                </span>
              </p>

              {/* Action buttons */}
              <div className="mt-3 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => speak(word.f)}
                  aria-label="Lafalkan kanji"
                  className={cn(
                    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-2 transition-all active:translate-y-px",
                    speaking
                      ? "scale-105 border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary)"
                      : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft) hover:text-(--color-text) active:scale-95",
                  )}
                >
                  <Icon name="volume" className={cn("text-lg", speaking && "animate-pulse")} />
                </button>

                <button
                  type="button"
                  onClick={() => toggle(word.id)}
                  aria-label={bookmarked ? "Hapus bookmark" : "Tandai bookmark"}
                  className={cn(
                    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-2 transition-all active:scale-95 active:translate-y-px",
                    bookmarked
                      ? "border-(--color-gold) bg-(--color-gold)/15 text-(--color-gold-edge)"
                      : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft)",
                  )}
                >
                  <Icon name={bookmarked ? "bookmark-filled" : "bookmark"} className="text-lg" />
                </button>

                <button
                  type="button"
                  onClick={() => setWritingMode(true)}
                  aria-label="Latihan menulis kanji"
                  title="Latihan menulis urutan goresan"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-2 border-(--color-border) bg-(--color-surface) text-(--color-muted) transition-all hover:bg-(--color-soft) hover:text-(--color-text) active:scale-95 active:translate-y-px"
                >
                  <Icon name="pencil" className="text-lg" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void handleCopy();
                  }}
                  aria-label="Salin kanji"
                  title="Salin kanji ke papan klip"
                  className={cn(
                    "relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-2 transition-all active:scale-95 active:translate-y-px",
                    copied
                      ? "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text)"
                      : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft) hover:text-(--color-text)",
                  )}
                >
                  <Icon name={copied ? "check" : "copy"} className="text-lg" />
                  {copied && (
                    <span className="animate-pop absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-(--color-green) bg-(--color-green-soft) px-1.5 py-0.5 text-[10px] font-bold text-(--color-green-text) shadow-sm">
                      Disalin!
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* On'yomi & Kun'yomi for Kanji */}
            {((word.on && word.on.length > 0) || (word.kun && word.kun.length > 0)) && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-(--color-soft) p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-(--color-muted)">
                    On&apos;yomi (音読み)
                  </p>
                  <p className="font-kanji mt-1 text-sm font-bold text-(--color-text)">
                    {word.on && word.on.length > 0 ? word.on.join("、") : "-"}
                  </p>
                </div>
                <div className="rounded-2xl bg-(--color-soft) p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-(--color-muted)">
                    Kun&apos;yomi (訓読み)
                  </p>
                  <p className="font-kanji mt-1 text-sm font-bold text-(--color-text)">
                    {word.kun && word.kun.length > 0 ? word.kun.join("、") : "-"}
                  </p>
                </div>
              </div>
            )}

            {/* Meanings */}
            <div className="custom-scrollbar mt-3 max-h-48 overflow-y-auto rounded-2xl bg-(--color-soft) p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-(--color-muted)">
                Arti
              </p>
              <ul className="space-y-1.5">
                {word.m.map((meaning, i) => (
                  <li key={i} className="flex gap-2 font-semibold">
                    <span className="text-(--color-primary)">•</span>
                    <span>{meaning}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Example compound words */}
            {word.examples && word.examples.length > 0 && (
              <div className="custom-scrollbar mt-3 max-h-44 overflow-y-auto rounded-2xl bg-(--color-soft) p-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-(--color-muted)">
                  Contoh Kata
                </p>
                <div className="space-y-2">
                  {word.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-xl border border-(--color-border)/70 bg-(--color-surface) px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <KanjiText className="text-base font-bold text-(--color-text)">
                            {ex.w}
                          </KanjiText>
                          <span className="text-xs font-bold text-(--color-primary-text)">
                            {readingMode === "romaji" ? ex.r : ex.f}
                          </span>
                        </div>
                        <p className="truncate text-xs text-(--color-muted)">{ex.m}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(ex.f)}
                        aria-label={`Lafalkan ${ex.w}`}
                        className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg border border-(--color-border) bg-(--color-soft) text-xs text-(--color-muted) hover:text-(--color-text)"
                      >
                        <Icon name="volume" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prev / Next Navigation */}
            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={onPrev}
                disabled={index <= 0}
                className="grid h-11 w-11 cursor-pointer place-items-center rounded-2xl border-2 border-(--color-border) bg-(--color-surface) text-2xl text-(--color-text) transition-all hover:bg-(--color-soft) active:translate-y-px disabled:opacity-40"
                aria-label="Sebelumnya"
              >
                <Icon name="arrow-left" />
              </button>
              <span className="text-sm font-bold text-(--color-muted)">
                {index + 1} / {total}
              </span>
              <button
                type="button"
                onClick={onNext}
                disabled={index >= total - 1}
                className="grid h-11 w-11 cursor-pointer place-items-center rounded-2xl border-2 border-(--color-border) bg-(--color-surface) text-2xl text-(--color-text) transition-all hover:bg-(--color-soft) active:translate-y-px disabled:opacity-40"
                aria-label="Berikutnya"
              >
                <Icon name="arrow-right" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function StatusBox({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-40 place-items-center text-center font-semibold text-(--color-muted)">
      <div>{children}</div>
    </div>
  );
}

export function DictionaryClient() {
  const searchParams = useSearchParams();
  const { readingMode } = useSettings();
  const { ids: bookmarkIds } = useBookmarks();

  const paramLevel = searchParams.get("level")?.toLowerCase() ?? null;
  const paramQuery = searchParams.get("q") ?? "";

  const parsedParamLevel: "all" | JlptLevel =
    paramLevel && (JLPT_LEVELS as string[]).includes(paramLevel)
      ? (paramLevel as JlptLevel)
      : "all";

  const [selectedLevel, setSelectedLevel] = useState<"all" | JlptLevel>(parsedParamLevel);
  const [loadState, setLoadState] = useState<{
    level: "all" | JlptLevel | null;
    words: KanjiWord[];
    error: string | null;
  }>({ level: null, words: [], error: null });
  const [query, setQuery] = useState(paramQuery);
  const [kindFilter, setKindFilter] = useState<"all" | "kanji" | "word">("all");
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [visibleCount, setVisibleCount] = useState(60);
  const [modalSession, setModalSession] = useState<{
    list: KanjiWord[];
    index: number;
  } | null>(null);
  const [showReading, toggleShowReading] = useLocalStorageFlag("jlpt_show_reading", true);
  const [showMeaning, toggleShowMeaning] = useLocalStorageFlag("jlpt_show_meaning", true);

  // Sync URL query params if user navigates via client back/forward or header links
  const lastParamsRef = useRef(`${paramLevel ?? ""}|${paramQuery}`);
  useEffect(() => {
    const key = `${paramLevel ?? ""}|${paramQuery}`;
    if (key === lastParamsRef.current) return;
    lastParamsRef.current = key;
    setSelectedLevel(parsedParamLevel);
    setQuery(paramQuery);
    setVisibleCount(60);
    setModalSession(null);
  }, [paramLevel, paramQuery, parsedParamLevel]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list =
          selectedLevel === "all"
            ? (await Promise.all(JLPT_LEVELS.map((lvl) => loadLevel(lvl)))).flat()
            : await loadLevel(selectedLevel);
        if (!cancelled) {
          setLoadState({ level: selectedLevel, words: list, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setLoadState({
            level: selectedLevel,
            words: [],
            error: err instanceof Error ? err.message : "Gagal memuat data.",
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedLevel]);

  const loading = loadState.level !== selectedLevel;
  const error = loadState.level === selectedLevel ? loadState.error : null;

  const levelBookmarkCount = useMemo(
    () => loadState.words.filter((w) => bookmarkIds.has(w.id)).length,
    [loadState.words, bookmarkIds],
  );

  const filtered = useMemo(() => {
    let list = searchWords(loadState.words, query);
    if (kindFilter !== "all") {
      list = list.filter((w) => w.kind === kindFilter);
    }
    if (onlyBookmarks) {
      list = list.filter((w) => bookmarkIds.has(w.id));
    }
    return list;
  }, [loadState.words, query, kindFilter, onlyBookmarks, bookmarkIds]);

  const visible = filtered.slice(0, visibleCount);
  const activeWord = modalSession ? modalSession.list[modalSession.index] ?? null : null;

  return (
    <div className="space-y-4">
      {/* Level Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <Pill
          selected={selectedLevel === "all"}
          onClick={() => {
            setSelectedLevel("all");
            setVisibleCount(60);
          }}
        >
          Semua JLPT
        </Pill>
        {JLPT_LEVELS.map((lvl) => (
          <Pill
            key={lvl}
            selected={selectedLevel === lvl}
            onClick={() => {
              setSelectedLevel(lvl);
              setVisibleCount(60);
            }}
          >
            {levelLabel(lvl)}
          </Pill>
        ))}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-(--color-muted)">
          <Icon name="search" />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(60);
          }}
          placeholder="Cari kanji, furigana, romaji, atau arti…"
          className="h-12 w-full rounded-2xl border-2 border-(--color-border) bg-(--color-surface) pl-10 pr-10 font-semibold text-(--color-text) outline-none transition-colors placeholder:font-medium placeholder:text-(--color-muted) focus:border-(--color-primary)"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setVisibleCount(60);
            }}
            aria-label="Hapus pencarian"
            className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-xl text-(--color-muted) transition-colors hover:text-(--color-text)"
          >
            <Icon name="close" />
          </button>
        )}
      </div>

      {/* Counter & Visibility Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-(--color-muted)">
          {filtered.length.toLocaleString("id-ID")} kata
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border-2 border-(--color-border) bg-(--color-surface) p-0.5">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "kanji", label: "Kanji" },
                { id: "word", label: "Kosakata" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={kindFilter === opt.id}
                onClick={() => {
                  setKindFilter(opt.id);
                  setVisibleCount(60);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1 text-xs font-extrabold transition-colors",
                  kindFilter === opt.id
                    ? "bg-(--color-primary) text-white"
                    : "text-(--color-muted) hover:text-(--color-text)",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleShowReading}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-(--color-border) bg-(--color-surface) px-3 py-1.5 text-sm font-bold transition-all hover:bg-(--color-soft) active:translate-y-px",
              showReading ? "text-(--color-text)" : "text-(--color-muted) opacity-60",
            )}
          >
            <Icon name={showReading ? "eye" : "eye-closed"} />
            {readingMode === "romaji" ? "Romaji" : "Furigana"}
          </button>

          <button
            type="button"
            onClick={toggleShowMeaning}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-(--color-border) bg-(--color-surface) px-3 py-1.5 text-sm font-bold transition-all hover:bg-(--color-soft) active:translate-y-px",
              showMeaning ? "text-(--color-text)" : "text-(--color-muted) opacity-60",
            )}
          >
            <Icon name={showMeaning ? "eye" : "eye-closed"} />
            Arti
          </button>

          <button
            type="button"
            onClick={() => {
              setOnlyBookmarks((prev) => !prev);
              setVisibleCount(60);
            }}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition-all active:translate-y-px",
              onlyBookmarks
                ? "border-(--color-gold-edge) bg-(--color-gold)/15 text-(--color-gold-edge) dark:border-(--color-gold) dark:text-(--color-gold)"
                : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft)",
            )}
          >
            <Icon name={onlyBookmarks ? "bookmark-filled" : "bookmark"} />
            Bookmark{levelBookmarkCount > 0 ? ` (${levelBookmarkCount})` : ""}
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <StatusBox>Memuat kosakata…</StatusBox>
      ) : error ? (
        <StatusBox>
          <p className="text-(--color-danger)">{error}</p>
        </StatusBox>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <Mascot mood="happy" className="h-20 w-20 opacity-80" />
          <p className="text-center font-semibold text-(--color-muted)">
            {onlyBookmarks
              ? query.trim()
                ? `Tidak ada kata bookmark yang cocok dengan “${query}”.`
                : selectedLevel === "all"
                  ? "Belum ada kata yang kamu bookmark."
                  : `Belum ada kata yang kamu bookmark di JLPT ${levelLabel(selectedLevel)}.`
              : `Tidak ada kata yang cocok dengan “${query}”.`}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((word, idx) => (
              <WordCard
                key={word.id}
                word={word}
                readingMode={readingMode}
                showReading={showReading}
                showMeaning={showMeaning}
                onOpen={() => setModalSession({ list: filtered, index: idx })}
              />
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 60)}
                className="cursor-pointer rounded-2xl border-2 border-(--color-border) bg-(--color-surface) px-6 py-3 font-extrabold transition-all hover:bg-(--color-soft) active:translate-y-px"
              >
                Muat lebih banyak
              </button>
            </div>
          )}
        </>
      )}

      {activeWord && modalSession && (
        <WordDetailModal
          key={activeWord.id}
          word={activeWord}
          readingMode={readingMode}
          level={selectedLevel === "all" ? parseLevelFromId(activeWord.id) : selectedLevel}
          index={modalSession.index}
          total={modalSession.list.length}
          onClose={() => setModalSession(null)}
          onPrev={() =>
            setModalSession((s) =>
              s && s.index > 0 ? { ...s, index: s.index - 1 } : s,
            )
          }
          onNext={() =>
            setModalSession((s) =>
              s && s.index < s.list.length - 1 ? { ...s, index: s.index + 1 } : s,
            )
          }
        />
      )}
    </div>
  );
}
