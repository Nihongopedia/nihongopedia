"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mascot, MascotTip } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { CountdownStep } from "@/components/ui/CountdownStep";
import { Icon, type IconName } from "@/components/ui/Icon";
import { KanjiText } from "@/components/ui/KanjiText";
import { Pill } from "@/components/ui/Pill";
import { KanjiWriterView } from "@/components/writer/KanjiWriterView";
import { useAudio } from "@/context/AudioContext";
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
import { recordWordReview, useLearningProgress } from "@/lib/learningStore";
import { shuffle } from "@/lib/random";
import { formatTime } from "@/lib/score";
import type { JlptLevel, KanjiWord } from "@/lib/types";

type Phase = "setup" | "countdown" | "study" | "result";
type SourceMode = "jlpt" | "srs" | "mistakes" | "bookmark";
type KindFilter = "all" | "kanji" | "word";
type Orientation = "kanji-to-meaning" | "meaning-to-kanji";
type CardCount = 10 | 20 | 50 | "all";
type CardOrder = "random" | "sequential";

interface FlashcardConfig {
  source: SourceMode;
  level: JlptLevel | null;
  kindFilter: KindFilter;
  count: CardCount;
  orientation: Orientation;
  order: CardOrder;
}

interface CardProgress {
  attempts: number;
  failedOnce: boolean;
}

function FlashcardSetup({
  config,
  dueCount,
  mistakeCount,
  onChange,
  onStart,
}: {
  config: FlashcardConfig;
  dueCount: number;
  mistakeCount: number;
  onChange: (next: FlashcardConfig) => void;
  onStart: () => void;
}) {
  const { count: bookmarkCount } = useBookmarks();
  const noBookmarks = bookmarkCount === 0;
  const noSrs = dueCount === 0;
  const noMistakes = mistakeCount === 0;

  const activeDeckSize =
    config.source === "bookmark"
      ? bookmarkCount
      : config.source === "srs"
        ? dueCount
        : config.source === "mistakes"
          ? mistakeCount
          : Number.POSITIVE_INFINITY;

  const setSource = (source: SourceMode) => {
    const nextDeckSize =
      source === "bookmark"
        ? bookmarkCount
        : source === "srs"
          ? dueCount
          : source === "mistakes"
            ? mistakeCount
            : Number.POSITIVE_INFINITY;

    onChange({
      ...config,
      source,
      level: source === "jlpt" ? (config.level ?? "n5") : null,
      count:
        source !== "jlpt" && typeof config.count === "number" && config.count > nextDeckSize
          ? "all"
          : config.count,
    });
  };

  return (
    <div className="animate-slide-up space-y-7">
      {noBookmarks && config.source === "bookmark" ? (
        <MascotTip mood="sad">
          Daftar bookmark kamu masih kosong. Tandai beberapa kata di{" "}
          <Link
            href="/dictionary"
            className="font-extrabold text-(--color-primary-text) underline transition-colors hover:text-(--color-primary-edge)"
          >
            Kamus / Galeri
          </Link>{" "}
          terlebih dahulu.
        </MascotTip>
      ) : noSrs && config.source === "srs" ? (
        <MascotTip mood="happy">
          Belum ada kata yang jatuh tempo review SRS hari ini. Mulai latihan di Level JLPT, Kuis, atau Kanji Dojo agar jadwal SRS terisi otomatis.
        </MascotTip>
      ) : noMistakes && config.source === "mistakes" ? (
        <MascotTip mood="happy">
          Belum ada kata di daftar Sering Salah. Setiap kata yang keliru di Kuis, Cocokkan, atau Flashcard otomatis terkumpul di sini.
        </MascotTip>
      ) : (
        <MascotTip mood="happy">
          Latih ingatanmu dengan flashcard interaktif. Penilaian Sudah Hafal atau Belum Hafal otomatis mengatur jadwal review SRS (1, 3, 7, hingga 21 hari).
        </MascotTip>
      )}

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
            1
          </span>
          <h2 className="text-xl font-extrabold">Sumber Kosakata</h2>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Pill
            selected={config.source === "jlpt"}
            onClick={() => setSource("jlpt")}
            className="h-11 px-4 text-sm"
          >
            Level JLPT
          </Pill>
          <Pill
            selected={config.source === "srs"}
            onClick={() => setSource("srs")}
            className="h-11 px-4 text-sm"
          >
            Review SRS ({dueCount})
          </Pill>
          <Pill
            selected={config.source === "mistakes"}
            onClick={() => setSource("mistakes")}
            className="h-11 px-4 text-sm"
          >
            Sering Salah ({mistakeCount})
          </Pill>
          <Pill
            selected={config.source === "bookmark"}
            onClick={() => setSource("bookmark")}
            className="h-11 px-4 text-sm"
          >
            Bookmark ({bookmarkCount})
          </Pill>
        </div>
      </section>

      {config.source === "jlpt" && (
        <section className="animate-slide-up">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
              2
            </span>
            <h2 className="text-xl font-extrabold">Level JLPT &amp; Jenis</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {JLPT_LEVELS.map((lv) => (
              <Pill
                key={lv}
                selected={config.level === lv}
                onClick={() => onChange({ ...config, level: lv })}
              >
                {levelLabel(lv)}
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
                selected={config.kindFilter === opt.id}
                onClick={() => onChange({ ...config, kindFilter: opt.id })}
                className="h-10 px-4 text-sm"
              >
                {opt.label}
              </Pill>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
            {config.source === "jlpt" ? 3 : 2}
          </span>
          <h2 className="text-xl font-extrabold">Arah Belajar</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Pill
            selected={config.orientation === "kanji-to-meaning"}
            onClick={() => onChange({ ...config, orientation: "kanji-to-meaning" })}
            className="h-11 px-4 text-sm"
          >
            Kanji ke Arti &amp; Bacaan
          </Pill>
          <Pill
            selected={config.orientation === "meaning-to-kanji"}
            onClick={() => onChange({ ...config, orientation: "meaning-to-kanji" })}
            className="h-11 px-4 text-sm"
          >
            Arti ke Kanji &amp; Bacaan
          </Pill>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
            {config.source === "jlpt" ? 4 : 3}
          </span>
          <h2 className="text-xl font-extrabold">Jumlah Kartu</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {([10, 20, 50] as const).map((n) =>
            config.source !== "jlpt" && activeDeckSize < n ? null : (
              <Pill
                key={n}
                selected={config.count === n}
                onClick={() => onChange({ ...config, count: n })}
                className="h-11 px-4 text-sm"
              >
                {n} Kartu
              </Pill>
            ),
          )}
          <Pill
            selected={config.count === "all"}
            onClick={() => onChange({ ...config, count: "all" })}
            className="h-11 px-4 text-sm"
          >
            Semua
          </Pill>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
            {config.source === "jlpt" ? 5 : 4}
          </span>
          <h2 className="text-xl font-extrabold">Urutan Kartu</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Pill
            selected={config.order === "random"}
            onClick={() => onChange({ ...config, order: "random" })}
            className="h-11 px-4 text-sm"
          >
            Acak
          </Pill>
          <Pill
            selected={config.order === "sequential"}
            onClick={() => onChange({ ...config, order: "sequential" })}
            className="h-11 px-4 text-sm"
          >
            Berurutan
          </Pill>
        </div>
      </section>

      <Button
        size="lg"
        className="w-full"
        disabled={
          (config.source === "jlpt" && config.level === null) ||
          (config.source === "bookmark" && noBookmarks) ||
          (config.source === "srs" && noSrs) ||
          (config.source === "mistakes" && noMistakes)
        }
        onClick={onStart}
      >
        Mulai Belajar
        <Icon name="arrow-right" className="text-lg" />
      </Button>
    </div>
  );
}

function FlashcardItem({
  word,
  orientation,
  flipped,
  onFlip,
  onGrade,
  autoPlayAudio,
}: {
  word: KanjiWord;
  orientation: Orientation;
  flipped: boolean;
  onFlip: () => void;
  onGrade: (known: boolean) => void;
  autoPlayAudio: boolean;
}) {
  const { speak, speaking } = useSpeech();
  const { readingMode } = useSettings();
  const chars = Array.from(word.k);
  const primaryRead = displayReading(word, readingMode);
  const secondaryRead = altReading(word, readingMode);

  const handleSpeak = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      speak(word.f || word.k);
    },
    [speak, word.f, word.k],
  );

  const speakLatestRef = useRef(handleSpeak);
  useEffect(() => {
    speakLatestRef.current = handleSpeak;
  }, [handleSpeak]);

  useEffect(() => {
    if (autoPlayAudio && flipped) {
      speakLatestRef.current();
    }
  }, [flipped, autoPlayAudio, word.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Do not hijack keys while a modal dialog (e.g. Pengaturan) is open
      if (document.querySelector('[role="dialog"]')) return;

      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const isInteractiveControl =
        (tag === "button" || tag === "a" || active?.getAttribute("role") === "button") &&
        active?.dataset.flashcard !== "true";

      if (e.key === " " || e.key === "Enter") {
        if (isInteractiveControl) return;
        e.preventDefault();
        onFlip();
      } else if (e.key === "ArrowLeft" || e.key === "1") {
        e.preventDefault();
        onGrade(false);
      } else if (e.key === "ArrowRight" || e.key === "2") {
        e.preventDefault();
        onGrade(true);
      } else if (e.key.toLowerCase() === "s" || e.key.toLowerCase() === "v") {
        e.preventDefault();
        speakLatestRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onFlip, onGrade]);

  const strokeSize =
    chars.length === 1 ? 140 : chars.length === 2 ? 110 : chars.length === 3 ? 90 : 72;

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="perspective-1000">
        <div
          role="button"
          tabIndex={0}
          data-flashcard="true"
          aria-pressed={flipped}
          aria-label="Balik kartu flashcard"
          className="relative h-80 w-full cursor-pointer select-none rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary)"
          onClick={onFlip}
        >
          <div
            className={cn(
              "preserve-3d relative h-full w-full transition-transform duration-500",
              flipped && "rotate-y-180",
            )}
          >
            {/* Front Face */}
            <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-xl">
              <div className="flex items-center justify-between text-xs font-bold text-(--color-muted)">
                <span>TAP UNTUK MEMBALIK</span>
                <span className="rounded-full bg-(--color-soft) px-2 py-0.5 uppercase">
                  Depan
                </span>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center text-center">
                {orientation === "kanji-to-meaning" ? (
                  <KanjiWriterView characters={word.k} size={strokeSize} />
                ) : (
                  <div className="space-y-3 px-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-(--color-muted)">
                      ARTI KATA
                    </p>
                    <p className="text-2xl font-extrabold leading-tight text-(--color-text)">
                      {word.m.slice(0, 3).join(", ")}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-center text-xs font-bold text-(--color-muted) opacity-40">
                Klik kartu untuk membalik
              </div>
            </div>

            {/* Back Face */}
            <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-xl">
              <div className="flex items-center justify-between text-xs font-bold text-(--color-muted)">
                <button
                  type="button"
                  onClick={handleSpeak}
                  aria-label="Lafalkan suara"
                  className={cn(
                    "flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-(--color-border) transition-all active:scale-90",
                    speaking
                      ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary)"
                      : "bg-(--color-soft) hover:text-(--color-text)",
                  )}
                >
                  <Icon name="volume" className={cn("text-sm", speaking && "animate-pulse")} />
                </button>
                <span className="rounded-full bg-(--color-primary-soft) px-2.5 py-0.5 uppercase text-(--color-primary-text)">
                  Belakang
                </span>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center text-center">
                {orientation === "kanji-to-meaning" ? (
                  <div className="space-y-3">
                    <KanjiText className="text-3xl font-extrabold text-(--color-text) opacity-65">
                      {word.k}
                    </KanjiText>
                    <div>
                      <p
                        lang={readingMode === "furigana" ? "ja" : undefined}
                        className={cn(
                          "text-3xl font-extrabold tracking-wide text-(--color-primary-text)",
                          readingMode === "furigana" && "font-kanji",
                        )}
                      >
                        {primaryRead}
                      </p>
                      {secondaryRead && secondaryRead !== primaryRead && (
                        <p
                          lang={readingMode === "romaji" ? "ja" : undefined}
                          className={cn(
                            "text-xs font-bold text-(--color-muted)",
                            readingMode === "romaji" && "font-kanji",
                          )}
                        >
                          {secondaryRead}
                        </p>
                      )}
                    </div>
                    <div className="custom-scrollbar max-h-24 overflow-y-auto px-2">
                      <p className="text-lg font-bold leading-snug text-(--color-text)">
                        {word.m.join(", ")}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <KanjiText
                      className={cn(
                        "break-words font-extrabold leading-tight tracking-wide text-(--color-text)",
                        chars.length >= 5
                          ? "text-3xl sm:text-4xl"
                          : chars.length >= 3
                            ? "text-4xl sm:text-5xl"
                            : "text-5xl sm:text-6xl",
                      )}
                    >
                      {word.k}
                    </KanjiText>
                    <div>
                      <p
                        lang={readingMode === "furigana" ? "ja" : undefined}
                        className={cn(
                          "text-2xl font-extrabold text-(--color-primary-text)",
                          readingMode === "furigana" && "font-kanji",
                        )}
                      >
                        {primaryRead}
                      </p>
                      {secondaryRead && secondaryRead !== primaryRead && (
                        <p
                          lang={readingMode === "romaji" ? "ja" : undefined}
                          className={cn(
                            "text-xs font-bold text-(--color-muted)",
                            readingMode === "romaji" && "font-kanji",
                          )}
                        >
                          {secondaryRead}
                        </p>
                      )}
                    </div>
                    <p className="max-h-12 overflow-hidden text-ellipsis text-sm font-semibold text-(--color-muted)">
                      {word.m.slice(0, 2).join(", ")}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-center text-xs font-bold text-(--color-muted) opacity-40">
                Klik kartu untuk membalik kembali
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultStat({
  icon,
  value,
  label,
  color,
}: {
  icon: IconName;
  value: string;
  label: string;
  color: "green" | "blue" | "purple";
}) {
  const styles = {
    green: "bg-(--color-green-soft) text-(--color-green-text)",
    blue: "bg-(--color-blue-soft) text-(--color-blue-text)",
    purple: "bg-(--color-purple-soft) text-(--color-purple-text)",
  }[color];

  return (
    <div
      className={cn(
        "rounded-2xl border border-black/5 p-3 shadow-sm dark:border-white/5",
        styles,
      )}
    >
      <div className="text-xl">
        <Icon name={icon} />
      </div>
      <div className="mt-1 text-lg font-extrabold text-(--color-text)">{value}</div>
      <div className="mt-1 text-[10px] font-bold uppercase leading-none tracking-wider text-(--color-muted)">
        {label}
      </div>
    </div>
  );
}

function FlashcardResult({
  totalWords,
  totalReviews,
  elapsedMs,
  accuracyRate,
  memorizedFirstTime,
  onReplay,
  onNewSetup,
}: {
  totalWords: number;
  totalReviews: number;
  elapsedMs: number;
  accuracyRate: number;
  memorizedFirstTime: number;
  onReplay: () => void;
  onNewSetup: () => void;
}) {
  const perfect = accuracyRate === 100;

  return (
    <div className="animate-bounce-in mx-auto max-w-sm space-y-7 py-6 text-center">
      <div className="flex flex-col items-center">
        <Mascot mood="cheer" className="h-24 w-24" />
        <h2 className="mt-2 text-3xl font-extrabold">
          {perfect ? "Sempurna!" : "Selesai Belajar!"}
        </h2>
        <p className="mt-1 px-2 text-sm font-semibold leading-relaxed text-(--color-muted)">
          {perfect
            ? "Hebat! Kamu berhasil menghafal semua kata langsung pada percobaan pertama."
            : `Kerja bagus! Kamu berhasil menghafal ${memorizedFirstTime} dari ${totalWords} kata pada percobaan pertama.`}
        </p>
      </div>

      <div className="mx-auto grid h-36 w-36 place-items-center rounded-full border-4 border-(--color-gold) bg-(--color-gold)/10 shadow-lg">
        <div>
          <div className="text-4xl font-extrabold text-(--color-text)">{accuracyRate}%</div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-(--color-muted)">
            Hafal Pertama
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <ResultStat icon="layers" value={`${totalWords}`} label="Total Kata" color="blue" />
        <ResultStat icon="restart" value={`${totalReviews}`} label="Total Review" color="purple" />
        <ResultStat icon="trophy" value={formatTime(elapsedMs)} label="Waktu" color="green" />
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <Button variant="green" size="lg" onClick={onReplay}>
          Belajar Lagi
        </Button>
        <Button variant="secondary" onClick={onNewSetup}>
          Kembali ke Pengaturan
        </Button>
      </div>
    </div>
  );
}

export function FlashcardsGame() {
  const searchParams = useSearchParams();
  const { play, startBgm, stopBgm } = useAudio();
  const { ids: bookmarkIds, count: bookmarkCount } = useBookmarks();
  const { dueWordIds, mistakeWordIds } = useLearningProgress();

  const [phase, setPhase] = useState<Phase>("setup");
  const [config, setConfig] = useState<FlashcardConfig>(() => {
    const param = searchParams.get("source") ?? searchParams.get("deck");
    const source: SourceMode =
      param === "bookmark" || param === "srs" || param === "mistakes" ? param : "jlpt";
    return {
      source,
      level: source === "jlpt" ? "n5" : null,
      kindFilter: "all",
      count: source === "bookmark" && bookmarkCount < 10 ? "all" : source !== "jlpt" ? "all" : 10,
      orientation: "kanji-to-meaning",
      order: "random",
    };
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [queue, setQueue] = useState<KanjiWord[]>([]);
  const [deck, setDeck] = useState<KanjiWord[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);
  const [totalReviews, setTotalReviews] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [progressMap, setProgressMap] = useState<Record<string, CardProgress>>({});

  useEffect(() => {
    startBgm();
    return () => {
      stopBgm();
    };
  }, [startBgm, stopBgm]);

  const handleStart = async () => {
    setLoading(true);
    setError(null);
    try {
      let words: KanjiWord[] = [];
      if (config.source === "jlpt") {
        if (!config.level) throw new Error("Level JLPT belum dipilih.");
        const loaded = await loadLevel(config.level);
        words =
          config.kindFilter === "all"
            ? [...loaded]
            : loaded.filter((w) => w.kind === config.kindFilter);
      } else {
        const targetIds =
          config.source === "bookmark"
            ? Array.from(bookmarkIds)
            : config.source === "srs"
              ? dueWordIds
              : mistakeWordIds;
        if (targetIds.length === 0) {
          throw new Error(
            config.source === "bookmark"
              ? "Bookmark kamu kosong."
              : config.source === "srs"
                ? "Belum ada kata yang jatuh tempo review SRS."
                : "Belum ada kata di daftar Sering Salah.",
          );
        }
        const idSet = new Set(targetIds);
        const levels = Array.from(new Set(targetIds.map((id) => parseLevelFromId(id))));
        const loaded = (await Promise.all(levels.map((lv) => loadLevel(lv)))).flat();
        const byId = new Map(loaded.map((w) => [w.id, w]));
        words = targetIds
          .filter((id) => idSet.has(id))
          .map((id) => byId.get(id))
          .filter((w): w is KanjiWord => Boolean(w));
      }

      if (words.length === 0) {
        throw new Error("Tidak ada kosakata yang ditemukan.");
      }

      if (config.order === "random") {
        words = shuffle(words);
      }

      if (config.count !== "all" && words.length > config.count) {
        words = words.slice(0, config.count);
      }

      const initialProgress: Record<string, CardProgress> = {};
      words.forEach((w) => {
        initialProgress[w.id] = { attempts: 0, failedOnce: false };
      });

      setQueue(words);
      setDeck(words);
      setFlipped(false);
      setTotalReviews(0);
      setProgressMap(initialProgress);
      setPhase("countdown");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data kosakata.");
    } finally {
      setLoading(false);
    }
  };

  const handleCountdownDone = useCallback(() => {
    setStartedAt(Date.now());
    setPhase("study");
  }, []);

  const handleGrade = useCallback(
    (known: boolean) => {
      if (queue.length === 0) return;
      const current = queue[0];

      play(known ? "correct" : "wrong");
      recordWordReview(current.id, parseLevelFromId(current.id), known);
      setTotalReviews((n) => n + 1);
      setProgressMap((prev) => {
        const entry = prev[current.id] ?? { attempts: 0, failedOnce: false };
        return {
          ...prev,
          [current.id]: {
            attempts: entry.attempts + 1,
            failedOnce: entry.failedOnce || !known,
          },
        };
      });
      setFlipped(false);

      if (known) {
        const remaining = queue.slice(1);
        setQueue(remaining);
        if (remaining.length === 0) {
          setElapsedMs(Date.now() - startedAt);
          setPhase("result");
          play("win");
        }
      } else {
        setQueue((prev) => (prev.length <= 1 ? prev : [...prev.slice(1), prev[0]]));
      }
    },
    [queue, startedAt, play],
  );

  const handleReset = () => {
    setPhase("setup");
    setQueue([]);
    setDeck([]);
  };

  if (loading) {
    return (
      <div className="grid min-h-60 place-items-center text-center text-(--color-muted)">
        <div className="space-y-3">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-(--color-primary) border-t-transparent" />
          <p className="font-bold">Menyiapkan kartu belajar…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-60 place-items-center text-center">
        <div>
          <p className="mb-4 font-bold text-(--color-danger)">{error}</p>
          <Button variant="secondary" onClick={() => setError(null)}>
            Coba lagi
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "setup") {
    return (
      <FlashcardSetup
        config={config}
        dueCount={dueWordIds.length}
        mistakeCount={mistakeWordIds.length}
        onChange={setConfig}
        onStart={handleStart}
      />
    );
  }

  if (phase === "countdown") {
    return <CountdownStep onDone={handleCountdownDone} />;
  }

  if (phase === "study" && queue.length > 0) {
    const current = queue[0];
    const remainingCount = queue.length;
    const completedCount = deck.length - new Set(queue.map((w) => w.id)).size;
    const pct = deck.length > 0 ? (completedCount / deck.length) * 100 : 0;

    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-extrabold text-(--color-muted)">
            <button
              type="button"
              onClick={handleReset}
              className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-(--color-text)"
            >
              <Icon name="close" className="text-lg" /> Keluar
            </button>
            <span>
              Selesai: {completedCount} / {deck.length} (Sisa {remainingCount})
            </span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full border border-(--color-border) bg-(--color-soft)">
            <div
              className="h-full rounded-full bg-(--color-green) transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <FlashcardItem
          key={current.id}
          word={current}
          orientation={config.orientation}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
          onGrade={handleGrade}
          autoPlayAudio={autoPlayAudio}
        />

        <div className="space-y-4">
          <div className="mx-auto flex max-w-sm gap-4">
            <button
              type="button"
              onClick={() => handleGrade(false)}
              className="flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-(--color-danger-edge) bg-(--color-danger) px-4 py-3 font-extrabold text-white shadow-[0_4px_0_0_var(--color-danger-edge)] transition-all active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--color-danger-edge)]"
            >
              <Icon name="close" className="text-2xl" />
              <span className="text-xs uppercase tracking-wide">Belum Hafal</span>
            </button>
            <button
              type="button"
              onClick={() => handleGrade(true)}
              className="flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-(--color-green-edge) bg-(--color-green) px-4 py-3 font-extrabold text-white shadow-[0_4px_0_0_var(--color-green-edge)] transition-all active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--color-green-edge)]"
            >
              <Icon name="check" className="text-2xl" />
              <span className="text-xs uppercase tracking-wide">Sudah Hafal</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-2 text-xs font-bold text-(--color-muted)">
            <label className="flex cursor-pointer select-none items-center gap-2">
              <input
                type="checkbox"
                checked={autoPlayAudio}
                onChange={(e) => setAutoPlayAudio(e.target.checked)}
                className="h-4 w-4 rounded border-(--color-border) accent-(--color-primary)"
              />
              Suara Otomatis
            </label>
            <span aria-hidden="true">•</span>
            <span className="flex items-center gap-1">
              <span className="rounded border border-(--color-border) bg-(--color-surface) px-1 py-0.5">
                Spasi
              </span>{" "}
              Membalik
            </span>
            <span aria-hidden="true">•</span>
            <span className="flex items-center gap-1">
              <span className="inline-flex items-center rounded border border-(--color-border) bg-(--color-surface) px-1 py-0.5">
                <Icon name="arrow-left" className="text-xs" />
              </span>
              /
              <span className="inline-flex items-center rounded border border-(--color-border) bg-(--color-surface) px-1 py-0.5">
                <Icon name="arrow-right" className="text-xs" />
              </span>{" "}
              Nilai
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "result") {
    const totalWords = deck.length;
    const memorizedFirstTime = deck.filter(
      (w) =>
        progressMap[w.id] &&
        progressMap[w.id].attempts === 1 &&
        !progressMap[w.id].failedOnce,
    ).length;
    const accuracyRate =
      totalWords > 0 ? Math.round((memorizedFirstTime / totalWords) * 100) : 100;

    return (
      <FlashcardResult
        totalWords={totalWords}
        totalReviews={totalReviews}
        elapsedMs={elapsedMs}
        accuracyRate={accuracyRate}
        memorizedFirstTime={memorizedFirstTime}
        onReplay={() => {
          void handleStart();
        }}
        onNewSetup={handleReset}
      />
    );
  }

  return null;
}
