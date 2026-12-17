"use client";

import { useCallback, useRef, useState } from "react";
import { Mascot, MascotTip } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { CountdownStep } from "@/components/ui/CountdownStep";
import { Icon } from "@/components/ui/Icon";
import { KanjiText } from "@/components/ui/KanjiText";
import { Pill } from "@/components/ui/Pill";
import { KanjiWriterPractice } from "@/components/writer/KanjiWriterPractice";
import { useAudio } from "@/context/AudioContext";
import { useSettings } from "@/context/SettingsContext";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import { displayReading, JLPT_LEVELS, levelLabel, loadLevel } from "@/lib/jlpt";
import { recordWordReview } from "@/lib/learningStore";
import { shuffle } from "@/lib/random";
import { formatTime } from "@/lib/score";
import type { JlptLevel, KanjiWord } from "@/lib/types";

type Phase = "setup" | "countdown" | "play" | "result";
type KindFilter = "kanji" | "all" | "word";
type GuideMode = "guided" | "blind";
type SessionCount = 5 | 10 | 20;

interface DojoResultItem {
  word: KanjiWord;
  mistakes: number;
  skipped: boolean;
}

const COUNT_OPTIONS: SessionCount[] = [5, 10, 20];

export function KanjiDojoGame() {
  const { readingMode } = useSettings();
  const { play } = useAudio();
  const { speak, speaking } = useSpeech();

  const [level, setLevel] = useState<JlptLevel>("n5");
  const [kindFilter, setKindFilter] = useState<KindFilter>("kanji");
  const [guideMode, setGuideMode] = useState<GuideMode>("guided");
  const [count, setCount] = useState<SessionCount>(10);

  const [phase, setPhase] = useState<Phase>("setup");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [queue, setQueue] = useState<KanjiWord[]>([]);
  const [index, setIndex] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [wordMistakes, setWordMistakes] = useState(0);
  const [completedCurrent, setCompletedCurrent] = useState(false);
  const [results, setResults] = useState<DojoResultItem[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  const wordMistakesRef = useRef(0);

  const startSession = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const all = await loadLevel(level);
      const filtered =
        kindFilter === "all" ? all : all.filter((w) => w.kind === kindFilter);
      const pool = filtered.length > 0 ? filtered : all;
      const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
      setQueue(picked);
      setIndex(0);
      setCharIdx(0);
      setWordMistakes(0);
      wordMistakesRef.current = 0;
      setCompletedCurrent(false);
      setResults([]);
      setPhase("countdown");
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Gagal memuat data JLPT.");
    } finally {
      setLoading(false);
    }
  }, [level, kindFilter, count]);

  const current = queue[index];
  const currentChars = current ? Array.from(current.k) : [];
  const safeCharIdx = Math.min(charIdx, Math.max(0, currentChars.length - 1));

  const advanceWord = useCallback(
    (skipped: boolean) => {
      if (!current) return;
      const itemResult: DojoResultItem = {
        word: current,
        mistakes: wordMistakesRef.current,
        skipped,
      };
      if (skipped) {
        recordWordReview(current.id, level, false);
      }
      const nextResults = [...results, itemResult];
      setResults(nextResults);

      if (index + 1 >= queue.length) {
        setElapsedMs(Date.now() - startedAt);
        play("win");
        setPhase("result");
        return;
      }

      setIndex((i) => i + 1);
      setCharIdx(0);
      setWordMistakes(0);
      wordMistakesRef.current = 0;
      setCompletedCurrent(false);
    },
    [current, level, results, index, queue.length, startedAt, play],
  );

  if (phase === "countdown") {
    return (
      <CountdownStep
        onDone={() => {
          setStartedAt(Date.now());
          setPhase("play");
        }}
      />
    );
  }

  if (phase === "result") {
    const cleanCount = results.filter((r) => !r.skipped && r.mistakes === 0).length;
    const finishedCount = results.filter((r) => !r.skipped).length;
    const totalMistakes = results.reduce((sum, r) => sum + r.mistakes, 0);
    const accuracy =
      results.length > 0 ? Math.round((cleanCount / results.length) * 100) : 0;
    const reviewItems = results.filter((r) => r.skipped || r.mistakes > 0);
    const mood = accuracy >= 75 ? "cheer" : accuracy >= 45 ? "happy" : "sad";

    return (
      <div className="animate-slide-up space-y-6 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 text-center shadow-[0_6px_0_0_var(--color-border)] sm:p-8">
        <div className="flex justify-center">
          <Mascot mood={mood} className="h-24 w-24" />
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-primary-soft) px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-(--color-primary-text)">
            JLPT {levelLabel(level)} · {guideMode === "blind" ? "Blind Test" : "Dengan Panduan"}
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-(--color-text)">
            Sesi Kanji Dojo Selesai!
          </h2>
          <p className="mt-1 text-sm font-semibold text-(--color-muted)">
            Hasil latihan otomatis tersimpan ke progres dan jadwal review SRS.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-(--color-green-soft) p-3">
            <p className="text-[11px] font-extrabold uppercase text-(--color-green-text)">
              Sempurna
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-(--color-green-text)">
              {cleanCount}/{results.length}
            </p>
          </div>
          <div className="rounded-2xl bg-(--color-blue-soft) p-3">
            <p className="text-[11px] font-extrabold uppercase text-(--color-blue-text)">
              Selesai
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-(--color-blue-text)">
              {finishedCount} ({totalMistakes} salah)
            </p>
          </div>
          <div className="rounded-2xl bg-(--color-soft) p-3">
            <p className="text-[11px] font-extrabold uppercase text-(--color-muted)">
              Waktu
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-(--color-text)">
              {formatTime(elapsedMs)}
            </p>
          </div>
        </div>

        {reviewItems.length > 0 && (
          <div className="rounded-2xl border-2 border-(--color-border) bg-(--color-soft) p-4 text-left">
            <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
              Perlu dilatih lagi ({reviewItems.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {reviewItems.map((item) => (
                <button
                  key={item.word.id}
                  type="button"
                  onClick={() => speak(item.word.f)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 py-1.5 text-left transition-colors hover:border-(--color-primary)"
                >
                  <KanjiText className="text-xl font-extrabold text-(--color-text)">
                    {item.word.k}
                  </KanjiText>
                  <span className="text-xs font-bold text-(--color-primary-text)">
                    {displayReading(item.word, readingMode)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={() => void startSession()}>
            <Icon name="restart" className="text-lg" />
            Latihan Lagi
          </Button>
          <Button variant="secondary" onClick={() => setPhase("setup")}>
            Ubah Pengaturan
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "play" && current) {
    const progressPct = Math.round(
      ((index + (completedCurrent ? 1 : 0)) / queue.length) * 100,
    );
    const reading = displayReading(current, readingMode);

    return (
      <div className="animate-slide-up space-y-4">
        {/* Top Bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPhase("setup")}
            aria-label="Keluar dari sesi"
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
          >
            <Icon name="close" />
          </button>

          <div className="h-4 flex-1 overflow-hidden rounded-full bg-(--color-soft)">
            <div
              className="h-full rounded-full bg-(--color-primary) transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <span className="shrink-0 text-sm font-extrabold text-(--color-muted)">
            {index + 1} / {queue.length}
          </span>
        </div>

        {/* Prompt + Canvas Card */}
        <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_6px_0_0_var(--color-border)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-(--color-primary-soft) px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-(--color-primary-text)">
                  JLPT {levelLabel(level)}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase",
                    guideMode === "blind"
                      ? "bg-(--color-purple-soft) text-(--color-purple-text)"
                      : "bg-(--color-soft) text-(--color-muted)",
                  )}
                >
                  {guideMode === "blind" ? "Blind Test" : "Panduan Aktif"}
                </span>
              </div>

              <p
                lang={readingMode === "furigana" ? "ja" : undefined}
                className={cn(
                  "mt-2 text-2xl font-extrabold text-(--color-primary-text)",
                  readingMode === "furigana" && "font-kanji",
                )}
              >
                {reading}
              </p>
              <p className="mt-0.5 text-sm font-bold text-(--color-text)">
                {current.m.slice(0, 3).join(", ")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => speak(current.f)}
              aria-label="Dengarkan pelafalan"
              className={cn(
                "inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-extrabold transition-all",
                speaking
                  ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                  : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-soft)",
              )}
            >
              <Icon name="volume" className={cn("text-base", speaking && "animate-pulse")} />
              Dengar
            </button>
          </div>

          {currentChars.length > 1 && (
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold text-(--color-muted)">Karakter:</span>
              {currentChars.map((ch, i) => {
                const isDone = i < safeCharIdx || completedCurrent;
                const isActive = i === safeCharIdx && !completedCurrent;
                return (
                  <span
                    key={`${current.id}-c-${i}`}
                    lang={guideMode === "blind" && !isDone ? undefined : "ja"}
                    className={cn(
                      "grid h-10 w-10 place-items-center rounded-xl border-2 text-lg font-extrabold",
                      guideMode !== "blind" || isDone ? "font-kanji" : "",
                      isDone
                        ? "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text)"
                        : isActive
                          ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                          : "border-(--color-border) bg-(--color-soft) text-(--color-muted)",
                    )}
                  >
                    {guideMode === "blind" && !isDone ? i + 1 : ch}
                  </span>
                );
              })}
            </div>
          )}

          <div className="flex justify-center py-2">
            <KanjiWriterPractice
              key={`${current.id}-${safeCharIdx}-${guideMode}`}
              character={currentChars[safeCharIdx]}
              defaultShowOutline={guideMode === "guided"}
              size={240}
              onMistake={() => {
                wordMistakesRef.current += 1;
                setWordMistakes(wordMistakesRef.current);
              }}
              onComplete={() => {
                if (safeCharIdx + 1 < currentChars.length) {
                  setCharIdx(safeCharIdx + 1);
                } else {
                  setCompletedCurrent(true);
                  recordWordReview(current.id, level, wordMistakesRef.current === 0);
                }
              }}
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-(--color-border) pt-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => advanceWord(true)}
                className="inline-flex h-11 cursor-pointer items-center rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-4 text-sm font-extrabold text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
              >
                Lewati
              </button>
              {wordMistakes > 0 && (
                <span className="text-xs font-extrabold text-(--color-danger-text)">
                  {wordMistakes} salah goresan
                </span>
              )}
            </div>

            <Button
              variant={completedCurrent ? "green" : "primary"}
              size="sm"
              disabled={!completedCurrent}
              onClick={() => advanceWord(false)}
            >
              {index + 1 >= queue.length ? "Lihat Hasil" : "Berikutnya"}
              <Icon name="arrow-right" className="text-base" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slide-up space-y-6">
      <MascotTip mood="happy">
        Latih urutan goresan Kanji secara beruntun. Coba mode <strong>Blind Test</strong> tanpa garis panduan untuk menguji hafalan murni.
      </MascotTip>

      <div className="space-y-6 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_6px_0_0_var(--color-border)] sm:p-6">
        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-(--color-primary) text-xs font-extrabold text-white">
              1
            </span>
            <h2 className="text-lg font-extrabold">Pilih Level JLPT</h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {JLPT_LEVELS.map((lv) => (
              <Pill key={lv} selected={level === lv} onClick={() => setLevel(lv)}>
                {levelLabel(lv)}
              </Pill>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-(--color-primary) text-xs font-extrabold text-white">
              2
            </span>
            <h2 className="text-lg font-extrabold">Jenis Materi</h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {(
              [
                { id: "kanji", label: "Kanji Tunggal" },
                { id: "all", label: "Semua" },
                { id: "word", label: "Kosakata" },
              ] as const
            ).map((opt) => (
              <Pill
                key={opt.id}
                selected={kindFilter === opt.id}
                onClick={() => setKindFilter(opt.id)}
                className="h-11 px-4 text-sm"
              >
                {opt.label}
              </Pill>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-(--color-primary) text-xs font-extrabold text-white">
              3
            </span>
            <h2 className="text-lg font-extrabold">Mode Bantuan</h2>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={guideMode === "guided"}
              onClick={() => setGuideMode("guided")}
              className={cn(
                "flex cursor-pointer flex-col items-start rounded-2xl border-2 p-3.5 text-left transition-all",
                guideMode === "guided"
                  ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text) shadow-[0_3px_0_0_var(--color-primary)]"
                  : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-soft)",
              )}
            >
              <span className="text-sm font-extrabold">Dengan Panduan</span>
              <span className="mt-0.5 text-xs font-semibold opacity-80">
                Garis bentuk kanji terlihat tipis sebagai acuan.
              </span>
            </button>
            <button
              type="button"
              aria-pressed={guideMode === "blind"}
              onClick={() => setGuideMode("blind")}
              className={cn(
                "flex cursor-pointer flex-col items-start rounded-2xl border-2 p-3.5 text-left transition-all",
                guideMode === "blind"
                  ? "border-(--color-purple) bg-(--color-purple-soft) text-(--color-purple-text) shadow-[0_3px_0_0_var(--color-purple)]"
                  : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-soft)",
              )}
            >
              <span className="text-sm font-extrabold">Blind Test</span>
              <span className="mt-0.5 text-xs font-semibold opacity-80">
                Tanpa garis panduan, tulis langsung dari bacaan dan artinya.
              </span>
            </button>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-(--color-primary) text-xs font-extrabold text-white">
              4
            </span>
            <h2 className="text-lg font-extrabold">Jumlah Soal</h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {COUNT_OPTIONS.map((n) => (
              <Pill
                key={n}
                selected={count === n}
                onClick={() => setCount(n)}
                className="h-11 px-5 text-sm"
              >
                {n} Kanji
              </Pill>
            ))}
          </div>
        </section>

        {loadError && (
          <p className="rounded-xl bg-(--color-danger-soft) px-4 py-2.5 text-sm font-bold text-(--color-danger-text)">
            {loadError}
          </p>
        )}

        <Button
          size="lg"
          className="w-full"
          disabled={loading}
          onClick={() => void startSession()}
        >
          <Icon name="pencil" className="text-lg" />
          {loading ? "Menyiapkan Dojo..." : "Mulai Latihan Menulis"}
        </Button>
      </div>
    </div>
  );
}
