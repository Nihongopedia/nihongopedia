"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Mascot, MascotTip } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { CountdownStep } from "@/components/ui/CountdownStep";
import { Icon } from "@/components/ui/Icon";
import { KanjiText } from "@/components/ui/KanjiText";
import { Pill } from "@/components/ui/Pill";
import { useAudio } from "@/context/AudioContext";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/cn";
import { displayReading, JLPT_LEVELS, levelLabel, loadLevel } from "@/lib/jlpt";
import { recordWordReview } from "@/lib/learningStore";
import { dedupeByReading, sample, shuffle } from "@/lib/random";
import { computeScore, formatTime } from "@/lib/score";
import { searchWords } from "@/lib/search";
import type { JlptLevel, KanjiWord, ReadingMode } from "@/lib/types";

interface BoardCard {
  key: string;
  wordId: string;
  kind: "kanji" | "reading";
  word: KanjiWord;
}

interface MatchBoardData {
  kanji: BoardCard[];
  reading: BoardCard[];
}

function buildBoard(words: KanjiWord[]): MatchBoardData {
  const kanjiCards: BoardCard[] = words.map((w) => ({
    key: `k-${w.id}`,
    wordId: w.id,
    kind: "kanji",
    word: w,
  }));
  const readingCards: BoardCard[] = words.map((w) => ({
    key: `r-${w.id}`,
    wordId: w.id,
    kind: "reading",
    word: w,
  }));
  return {
    kanji: shuffle(kanjiCards),
    reading: shuffle(readingCards),
  };
}

type CardStatus = "idle" | "selected" | "matched" | "error";

const CARD_STYLES: Record<CardStatus, string> = {
  idle: "border-(--color-border) bg-(--color-surface) text-(--color-text) shadow-[0_4px_0_0_var(--color-border)] hover:bg-(--color-soft) active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--color-border)]",
  selected:
    "border-(--color-blue) bg-(--color-blue-soft) text-(--color-blue-text) shadow-[0_4px_0_0_var(--color-blue)] -translate-y-[1px]",
  matched:
    "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text) shadow-none cursor-default",
  error:
    "border-(--color-danger) bg-(--color-danger-soft) text-(--color-danger-text) shadow-[0_4px_0_0_var(--color-danger)] animate-shake",
};

function MatchTile({
  card,
  readingMode,
  status,
  onClick,
}: {
  card: BoardCard;
  readingMode: ReadingMode;
  status: CardStatus;
  onClick: () => void;
}) {
  const isMatched = status === "matched";
  const label =
    card.kind === "kanji" ? card.word.k : displayReading(card.word, readingMode);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isMatched}
      aria-pressed={status === "selected"}
      className={cn(
        "relative flex min-h-16 w-full cursor-pointer items-center justify-center rounded-2xl border-2 px-2.5 py-3 text-center transition-all duration-100 select-none",
        isMatched && "animate-pop",
        CARD_STYLES[status],
      )}
    >
      {isMatched && (
        <span className="absolute right-2 top-1.5 text-(--color-green-text)">
          <Icon name="check" className="text-base" />
        </span>
      )}
      {card.kind === "kanji" ? (
        <KanjiText
          className={cn(
            "break-words font-bold leading-tight",
            Array.from(label).length >= 4 ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl",
          )}
        >
          {label}
        </KanjiText>
      ) : (
        <span
          lang={readingMode === "furigana" ? "ja" : undefined}
          className={cn(
            "break-words font-bold leading-snug",
            readingMode === "furigana" && "font-kanji",
            label.length >= 10 ? "text-sm sm:text-base" : "text-base sm:text-lg",
          )}
        >
          {label}
        </span>
      )}
    </button>
  );
}

function MatchBoard({
  board,
  level,
  totalPairs,
  readingMode,
  onFinish,
  onQuit,
}: {
  board: MatchBoardData;
  level: JlptLevel | null;
  totalPairs: number;
  readingMode: ReadingMode;
  onFinish: (errors: number, elapsedMs: number) => void;
  onQuit: () => void;
}) {
  const { play } = useAudio();
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [errorPair, setErrorPair] = useState<Set<string>>(() => new Set());
  const [selectedKanji, setSelectedKanji] = useState<string | null>(null);
  const [selectedReading, setSelectedReading] = useState<string | null>(null);
  const [errors, setErrors] = useState(0);
  const [locked, setLocked] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const errorTimerRef = useRef<number | null>(null);
  const mismatchedWordsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      if (errorTimerRef.current !== null) {
        window.clearTimeout(errorTimerRef.current);
      }
    };
  }, []);

  const matchedPairs = matched.size / 2;
  const allDone = matchedPairs >= totalPairs;
  const finishedRef = useRef(false);
  const errorsRef = useRef(errors);
  const onFinishRef = useRef(onFinish);
  const playRef = useRef(play);

  useEffect(() => {
    errorsRef.current = errors;
  }, [errors]);
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);
  useEffect(() => {
    playRef.current = play;
  }, [play]);

  useEffect(() => {
    if (!allDone || finishedRef.current) return;
    finishedRef.current = true;
    const elapsed = Date.now() - startedAt;
    playRef.current("win");
    const timer = window.setTimeout(() => {
      onFinishRef.current(errorsRef.current, elapsed);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [allDone, startedAt]);

  const getStatus = useCallback(
    (card: BoardCard): CardStatus => {
      if (matched.has(card.key)) return "matched";
      if (errorPair.has(card.key)) return "error";
      if (card.key === selectedKanji || card.key === selectedReading) return "selected";
      return "idle";
    },
    [matched, errorPair, selectedKanji, selectedReading],
  );

  const checkPair = useCallback(
    (kanjiKey: string, readingKey: string) => {
      const kCard = board.kanji.find((c) => c.key === kanjiKey);
      const rCard = board.reading.find((c) => c.key === readingKey);
      if (!kCard || !rCard) return;

      if (kCard.wordId === rCard.wordId) {
        play("correct");
        if (!mismatchedWordsRef.current.has(kCard.wordId)) {
          recordWordReview(kCard.wordId, level, true);
        }
        setMatched((prev) => new Set(prev).add(kanjiKey).add(readingKey));
        setSelectedKanji(null);
        setSelectedReading(null);
      } else {
        play("wrong");
        mismatchedWordsRef.current.add(kCard.wordId);
        recordWordReview(kCard.wordId, level, false);
        setErrors((e) => e + 1);
        setLocked(true);
        setErrorPair(new Set([kanjiKey, readingKey]));
        if (errorTimerRef.current !== null) {
          window.clearTimeout(errorTimerRef.current);
        }
        errorTimerRef.current = window.setTimeout(() => {
          setErrorPair(new Set());
          setSelectedKanji(null);
          setSelectedReading(null);
          setLocked(false);
        }, 600);
      }
    },
    [board, level, play],
  );

  const handleSelect = useCallback(
    (card: BoardCard, side: "kanji" | "reading") => {
      if (locked || matched.has(card.key)) return;
      if (side === "kanji") {
        const next = card.key === selectedKanji ? null : card.key;
        setSelectedKanji(next);
        if (next && selectedReading) checkPair(next, selectedReading);
      } else {
        const next = card.key === selectedReading ? null : card.key;
        setSelectedReading(next);
        if (next && selectedKanji) checkPair(selectedKanji, next);
      }
    },
    [locked, matched, selectedKanji, selectedReading, checkPair],
  );

  return (
    <div className="animate-slide-up space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onQuit}
          aria-label="Keluar"
          className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
        >
          <Icon name="close" />
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-(--color-soft)">
          <div
            className="h-full rounded-full bg-(--color-green) transition-all duration-300"
            style={{ width: `${totalPairs === 0 ? 0 : (matchedPairs / totalPairs) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-5 text-sm font-bold">
        <span className="inline-flex items-center gap-1 text-(--color-green-text)">
          <Icon name="check" className="text-base" />
          <span>
            {matchedPairs}/{totalPairs}
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-(--color-danger-text)">
          <Icon name="close" className="text-base" />
          <span>{errors}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-(--color-muted)">
          <span>{formatTime(now - startedAt)}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {board.kanji.map((c) => (
            <MatchTile
              key={c.key}
              card={c}
              readingMode={readingMode}
              status={getStatus(c)}
              onClick={() => handleSelect(c, "kanji")}
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {board.reading.map((c) => (
            <MatchTile
              key={c.key}
              card={c}
              readingMode={readingMode}
              status={getStatus(c)}
              onClick={() => handleSelect(c, "reading")}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const TRAY_ID = "selection-tray";

function SelectionTray({
  words,
  readingMode,
  onRemove,
}: {
  words: KanjiWord[];
  readingMode: ReadingMode;
  onRemove: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: TRAY_ID });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-h-28 rounded-3xl border-2 border-dashed p-3 transition-colors",
        isOver
          ? "border-(--color-primary) bg-(--color-primary-soft)"
          : "border-(--color-border) bg-(--color-soft)",
      )}
    >
      {words.length === 0 ? (
        <p className="grid h-20 place-items-center font-semibold text-(--color-muted)">
          Seret / ketuk kata untuk menambah ke sini
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {words.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => onRemove(w.id)}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-(--color-primary) bg-(--color-primary-soft) px-3 py-2 transition-all active:translate-y-px"
            >
              <span className="text-left">
                <KanjiText className="text-base font-bold">{w.k}</KanjiText>
                <span className="ml-1 text-xs font-semibold text-(--color-muted)">
                  {displayReading(w, readingMode)}
                </span>
              </span>
              <Icon
                name="close"
                className="text-base text-(--color-muted) group-hover:text-(--color-danger)"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DraggableWordChip({
  word,
  readingMode,
  picked,
  disabled,
  onClick,
}: {
  word: KanjiWord;
  readingMode: ReadingMode;
  picked: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: word.id,
    disabled: picked || disabled,
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...(picked || disabled ? {} : listeners)}
      {...attributes}
      onClick={onClick}
      aria-pressed={picked}
      aria-disabled={!picked && disabled ? true : undefined}
      className={cn(
        "touch-manipulation rounded-2xl border-2 px-3 py-2 text-left font-bold transition-all active:translate-y-px",
        isDragging && "opacity-30",
        picked
          ? "cursor-pointer border-(--color-primary) bg-(--color-primary-soft) opacity-85 hover:opacity-100"
          : disabled
            ? "cursor-not-allowed border-(--color-border) bg-(--color-soft) opacity-40"
            : "cursor-pointer border-(--color-border) bg-(--color-surface) hover:border-(--color-primary) hover:bg-(--color-soft)",
      )}
    >
      <KanjiText className="text-base font-bold">{word.k}</KanjiText>
      <span
        lang={readingMode === "furigana" ? "ja" : undefined}
        className={cn(
          "ml-1 text-xs font-semibold text-(--color-muted)",
          readingMode === "furigana" && "font-kanji",
        )}
      >
        {displayReading(word, readingMode)}
      </span>
    </button>
  );
}

function WordSelectStep({
  pool,
  pairCount,
  readingMode,
  selectedIds,
  onAdd,
  onRemove,
  onRandom,
  onClear,
  onStart,
  onBack,
}: {
  pool: KanjiWord[];
  pairCount: number;
  readingMode: ReadingMode;
  selectedIds: string[];
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onRandom: () => void;
  onClear: () => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(120);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
  );

  const byId = useMemo(() => {
    const map = new Map<string, KanjiWord>();
    for (const w of pool) map.set(w.id, w);
    return map;
  }, [pool]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedReadings = useMemo(() => {
    const set = new Set<string>();
    for (const id of selectedIds) {
      const w = byId.get(id);
      if (w) set.add(displayReading(w, readingMode).trim().toLowerCase());
    }
    return set;
  }, [selectedIds, byId, readingMode]);

  const full = selectedIds.length >= pairCount;
  const draggingWord = draggingId ? byId.get(draggingId) : undefined;
  const filtered = useMemo(() => searchWords(pool, query), [pool, query]);
  const displayed = filtered.slice(0, visibleLimit);

  const handleDragStart = (e: DragStartEvent) => setDraggingId(String(e.active.id));
  const handleDragEnd = (e: DragEndEvent) => {
    setDraggingId(null);
    const id = String(e.active.id);
    const word = byId.get(id);
    const readingKey = word ? displayReading(word, readingMode).trim().toLowerCase() : "";
    if (
      e.over?.id === TRAY_ID &&
      !selectedSet.has(id) &&
      !full &&
      (!readingKey || !selectedReadings.has(readingKey))
    ) {
      onAdd(id);
    }
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="animate-slide-up space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Pilih kata</h2>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-sm font-extrabold",
              full
                ? "bg-(--color-green-soft) text-(--color-green-text)"
                : "bg-(--color-soft) text-(--color-muted)",
            )}
          >
            {selectedIds.length}/{pairCount}
          </span>
        </div>

        <p className="font-medium text-(--color-muted)">
          Seret kata ke kotak, atau ketuk untuk menambah. Bisa juga pakai tombol Acak.
        </p>

        <SelectionTray
          words={selectedIds
            .map((id) => byId.get(id))
            .filter((w): w is KanjiWord => Boolean(w))}
          readingMode={readingMode}
          onRemove={onRemove}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={onRandom}>
            Acak
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClear}
            disabled={selectedIds.length === 0}
          >
            Kosongkan
          </Button>
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" size="sm" onClick={onBack}>
              <Icon name="arrow-left" className="text-sm" />
              Ubah
            </Button>
            <Button variant="green" size="sm" disabled={!full} onClick={onStart}>
              Mulai
            </Button>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-bold uppercase tracking-wide text-(--color-muted)">
              Kosakata level ini
            </p>
            <span className="text-xs font-semibold text-(--color-muted)">
              Menampilkan {displayed.length.toLocaleString("id-ID")} dari{" "}
              {filtered.length.toLocaleString("id-ID")} kata
            </span>
          </div>

          <div className="relative mb-3">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-(--color-muted)">
              <Icon name="search" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(120);
              }}
              placeholder="Cari kanji, furigana, romaji, atau arti…"
              className="h-11 w-full rounded-2xl border-2 border-(--color-border) bg-(--color-surface) pl-10 pr-10 font-semibold text-(--color-text) outline-none transition-colors placeholder:font-medium placeholder:text-(--color-muted) focus:border-(--color-primary)"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setVisibleLimit(120);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-xl text-(--color-muted) transition-colors hover:text-(--color-text)"
              >
                <Icon name="close" />
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-(--color-soft) py-8">
              <Mascot mood="happy" className="h-16 w-16 opacity-80" />
              <p className="text-center font-semibold text-(--color-muted)">
                Tidak ada kata yang cocok dengan &ldquo;{query}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {displayed.map((w) => {
                  const picked = selectedSet.has(w.id);
                  const readingKey = displayReading(w, readingMode).trim().toLowerCase();
                  const collidesReading = !picked && selectedReadings.has(readingKey);
                  const chipDisabled = !picked && (full || collidesReading);
                  return (
                    <DraggableWordChip
                      key={w.id}
                      word={w}
                      readingMode={readingMode}
                      picked={picked}
                      disabled={chipDisabled}
                      onClick={() => {
                        if (picked) onRemove(w.id);
                        else if (!chipDisabled) onAdd(w.id);
                      }}
                    />
                  );
                })}
              </div>

              {visibleLimit < filtered.length && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 120)}
                    className="cursor-pointer rounded-2xl border-2 border-(--color-border) bg-(--color-surface) px-5 py-2.5 text-sm font-extrabold transition-all hover:bg-(--color-soft) active:translate-y-px"
                  >
                    Muat lebih banyak ({filtered.length - visibleLimit} tersisa)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <DragOverlay>
        {draggingWord ? (
          <div className="rotate-2 scale-105 rounded-2xl border-2 border-(--color-primary) bg-(--color-surface) px-3 py-2 shadow-xl">
            <KanjiText className="text-base font-bold">{draggingWord.k}</KanjiText>
            <span className="ml-1 text-xs font-semibold text-(--color-muted)">
              {displayReading(draggingWord, readingMode)}
            </span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function MatchResult({
  pairs,
  errors,
  elapsedMs,
  onReplay,
  onNewSetup,
}: {
  pairs: number;
  errors: number;
  elapsedMs: number;
  onReplay: () => void;
  onNewSetup: () => void;
}) {
  const score = computeScore(pairs, errors);
  const perfect = errors === 0;

  return (
    <div className="animate-bounce-in mx-auto max-w-sm space-y-7 py-6 text-center">
      <div className="flex flex-col items-center">
        <Mascot mood="cheer" className="h-24 w-24" />
        <h2 className="mt-2 text-3xl font-extrabold">
          {perfect ? "Sempurna!" : "Selesai!"}
        </h2>
        <p className="mt-1 font-semibold text-(--color-muted)">
          {perfect
            ? "Tanpa kesalahan sama sekali. Progres tersimpan ke SRS."
            : "Kerja bagus. Pasangan yang salah masuk ke daftar review."}
        </p>
      </div>

      <div className="mx-auto grid h-36 w-36 place-items-center rounded-full border-4 border-(--color-gold) bg-(--color-gold)/10">
        <div>
          <div className="text-4xl font-extrabold text-(--color-text)">
            {score.accuracy}%
          </div>
          <div className="text-xs font-bold uppercase tracking-wide text-(--color-muted)">
            Akurasi
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-(--color-green-soft) p-3 text-(--color-green-text)">
          <div className="text-xl">
            <Icon name="check" />
          </div>
          <div className="mt-1 text-lg font-extrabold text-(--color-text)">{score.correct}</div>
          <div className="text-xs font-bold uppercase tracking-wide text-(--color-muted)">
            Benar
          </div>
        </div>
        <div className="rounded-2xl bg-(--color-danger-soft) p-3 text-(--color-danger-text)">
          <div className="text-xl">
            <Icon name="close" />
          </div>
          <div className="mt-1 text-lg font-extrabold text-(--color-text)">{score.errors}</div>
          <div className="text-xs font-bold uppercase tracking-wide text-(--color-muted)">
            Salah
          </div>
        </div>
        <div className="rounded-2xl bg-(--color-primary-soft) p-3 text-(--color-primary-text)">
          <div className="text-xl">
            <Icon name="trophy" />
          </div>
          <div className="mt-1 text-lg font-extrabold text-(--color-text)">
            {formatTime(elapsedMs)}
          </div>
          <div className="text-xs font-bold uppercase tracking-wide text-(--color-muted)">
            Waktu
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <Button variant="green" size="lg" onClick={onReplay}>
          Main lagi
        </Button>
        <Button variant="secondary" onClick={onNewSetup}>
          Atur ulang
        </Button>
      </div>
    </div>
  );
}

const CARD_COUNTS = [8, 16, 24, 32] as const;

function CenterBox({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-60 place-items-center text-center text-(--color-muted)">
      <div>{children}</div>
    </div>
  );
}

export function MatchGame() {
  const { readingMode } = useSettings();
  const { startBgm, stopBgm } = useAudio();

  const [phase, setPhase] = useState<"setup" | "select" | "countdown" | "board" | "result">("setup");
  const [cardCount, setCardCount] = useState<number | null>(16);
  const [level, setLevel] = useState<JlptLevel | null>("n5");
  const [kindFilter, setKindFilter] = useState<"all" | "kanji" | "word">("all");
  const [pool, setPool] = useState<KanjiWord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [board, setBoard] = useState<MatchBoardData | null>(null);
  const [result, setResult] = useState<{ errors: number; elapsedMs: number } | null>(null);

  const pairCount = cardCount ? cardCount / 2 : 0;

  useEffect(() => {
    startBgm();
    return () => stopBgm();
  }, [startBgm, stopBgm]);

  const getSelectedWords = useCallback(
    () =>
      selectedIds
        .map((id) => pool.find((w) => w.id === id))
        .filter((w): w is KanjiWord => Boolean(w)),
    [selectedIds, pool],
  );

  const handleLoadLevel = async () => {
    if (!level || !cardCount) return;
    setLoading(true);
    setError(null);
    try {
      const data = await loadLevel(level);
      const filtered =
        kindFilter === "all" ? data : data.filter((w) => w.kind === kindFilter);
      setPool(filtered.length >= cardCount / 2 ? filtered : data);
      setSelectedIds([]);
      setPhase("select");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = useCallback(
    (id: string) =>
      setSelectedIds((prev) =>
        prev.includes(id) || prev.length >= pairCount ? prev : [...prev, id],
      ),
    [pairCount],
  );
  const handleRemove = useCallback(
    (id: string) => setSelectedIds((prev) => prev.filter((x) => x !== id)),
    [],
  );
  const handleRandom = useCallback(() => {
    const unique = dedupeByReading(shuffle(pool), readingMode);
    setSelectedIds(sample(unique, pairCount).map((w) => w.id));
  }, [pool, pairCount, readingMode]);
  const handleClear = useCallback(() => setSelectedIds([]), []);

  const handleStart = useCallback(() => {
    const words = getSelectedWords();
    if (words.length < pairCount) return;
    setBoard(buildBoard(words));
    setResult(null);
    setPhase("countdown");
  }, [getSelectedWords, pairCount]);

  const handleFinish = useCallback((errs: number, elapsedMs: number) => {
    setResult({ errors: errs, elapsedMs });
    setPhase("result");
  }, []);

  const handleReplay = useCallback(() => {
    setBoard(buildBoard(getSelectedWords()));
    setResult(null);
    setPhase("countdown");
  }, [getSelectedWords]);

  const handleReset = useCallback(() => {
    setPhase("setup");
    setBoard(null);
    setResult(null);
  }, []);

  if (loading) return <CenterBox>Memuat kosakata…</CenterBox>;
  if (error) {
    return (
      <CenterBox>
        <p className="mb-3 text-(--color-danger)">{error}</p>
        <Button variant="secondary" onClick={() => setError(null)}>
          Coba lagi
        </Button>
      </CenterBox>
    );
  }

  if (phase === "setup") {
    return (
      <div className="animate-slide-up space-y-7">
        <MascotTip mood="happy">
          Siapkan permainanmu dengan memilih jumlah kartu, level JLPT, dan jenis materi di bawah ini.
        </MascotTip>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
              1
            </span>
            <h2 className="text-xl font-extrabold">Berapa kartu?</h2>
          </div>
          <p className="mb-4 font-medium text-(--color-muted)">
            Separuh kartu berisi Kanji dan separuhnya lagi berisi{" "}
            {readingMode === "romaji" ? "Romaji" : "Furigana"}.
          </p>
          <div className="flex flex-wrap gap-3">
            {CARD_COUNTS.map((n) => (
              <Pill key={n} selected={cardCount === n} onClick={() => setCardCount(n)}>
                {n}
              </Pill>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
              2
            </span>
            <h2 className="text-xl font-extrabold">Level JLPT &amp; Jenis</h2>
          </div>
          <p className="mb-4 font-medium text-(--color-muted)">
            Pilih tingkat kesulitan serta kategori materi.
          </p>
          <div className="flex flex-wrap gap-3">
            {JLPT_LEVELS.map((lvl) => (
              <Pill key={lvl} selected={level === lvl} onClick={() => setLevel(lvl)}>
                {levelLabel(lvl)}
              </Pill>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "kanji", label: "Kanji Saja" },
                { id: "word", label: "Kosakata Saja" },
              ] as const
            ).map((opt) => (
              <Pill
                key={opt.id}
                selected={kindFilter === opt.id}
                onClick={() => setKindFilter(opt.id)}
                className="h-10 px-4 text-sm"
              >
                {opt.label}
              </Pill>
            ))}
          </div>
        </section>

        <Button
          size="lg"
          className="w-full"
          disabled={cardCount === null || level === null}
          onClick={handleLoadLevel}
        >
          Lanjut
          <Icon name="arrow-right" className="text-lg" />
        </Button>
      </div>
    );
  }

  if (phase === "select") {
    return (
      <WordSelectStep
        pool={pool}
        pairCount={pairCount}
        readingMode={readingMode}
        selectedIds={selectedIds}
        onAdd={handleAdd}
        onRemove={handleRemove}
        onRandom={handleRandom}
        onClear={handleClear}
        onStart={handleStart}
        onBack={handleReset}
      />
    );
  }

  if (phase === "countdown" && board) {
    return <CountdownStep onDone={() => setPhase("board")} />;
  }

  if (phase === "board" && board) {
    return (
      <MatchBoard
        board={board}
        level={level}
        totalPairs={pairCount}
        readingMode={readingMode}
        onFinish={handleFinish}
        onQuit={handleReset}
      />
    );
  }

  if (phase === "result" && result) {
    return (
      <MatchResult
        pairs={pairCount}
        errors={result.errors}
        elapsedMs={result.elapsedMs}
        onReplay={handleReplay}
        onNewSetup={handleReset}
      />
    );
  }

  return null;
}
