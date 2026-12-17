"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mascot } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { useAudio } from "@/context/AudioContext";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import {
  getKanaList,
  KANA_ROWS,
  type KanaCategory,
  type KanaEntry,
  type KanaScript,
} from "@/lib/kana";
import { shuffle } from "@/lib/random";

type QuizScope = "basic" | "dakuten" | "yoon" | "rows";
type QuizDirection = "kana-to-romaji" | "romaji-to-kana" | "audio-to-kana";
type QuizCount = 10 | 20 | "all";

interface QuizQuestion {
  target: KanaEntry;
  options: KanaEntry[];
}

interface KanaQuizModeProps {
  initialScript: KanaScript | "both";
  initialCategory: KanaCategory;
  initialRows?: string[];
  onMarkMastered: (id: string) => void;
}

const BASIC_ROWS = KANA_ROWS.filter((r) => r.category === "basic");

function phoneticKey(romaji: string): string {
  return romaji === "wo" ? "o" : romaji;
}

function buildQuestions(
  pool: KanaEntry[],
  fallbackPool: KanaEntry[],
  direction: QuizDirection,
  count: QuizCount,
): QuizQuestion[] {
  const ordered = shuffle(pool);
  const chosen = count === "all" ? ordered : ordered.slice(0, Math.min(count, ordered.length));
  const usePhonetic = direction === "audio-to-kana";

  return chosen.map((target) => {
    const targetKey = usePhonetic ? phoneticKey(target.romaji) : target.romaji;
    const seenKeys = new Set<string>([targetKey]);
    const distractors: KanaEntry[] = [];

    const tryAddFrom = (candidates: KanaEntry[]) => {
      for (const item of shuffle(candidates)) {
        if (distractors.length >= 3) break;
        if (item.id === target.id) continue;
        // For romaji-to-kana / audio-to-kana, keep distractors in same script when possible
        if (direction !== "kana-to-romaji" && item.script !== target.script) continue;
        const key = usePhonetic ? phoneticKey(item.romaji) : item.romaji;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        distractors.push(item);
      }
    };

    tryAddFrom(pool);
    if (distractors.length < 3) {
      tryAddFrom(fallbackPool);
    }

    return {
      target,
      options: shuffle([target, ...distractors]),
    };
  });
}

export function KanaQuizMode({
  initialScript,
  initialCategory,
  initialRows,
  onMarkMastered,
}: KanaQuizModeProps) {
  const { speak, speaking } = useSpeech();
  const { play } = useAudio();

  const [script, setScript] = useState<KanaScript | "both">(initialScript);
  const [scope, setScope] = useState<QuizScope>(
    initialRows && initialRows.length > 0 ? "rows" : initialCategory,
  );
  const [selectedRows, setSelectedRows] = useState<string[]>(
    initialRows && initialRows.length > 0 ? initialRows : ["a", "ka"],
  );
  const [direction, setDirection] = useState<QuizDirection>("kana-to-romaji");
  const [count, setCount] = useState<QuizCount>(10);

  const [phase, setPhase] = useState<"setup" | "playing" | "result">("setup");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<KanaEntry[]>([]);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const advanceTimerRef = useRef<number | null>(null);

  const pool = useMemo(() => {
    if (scope === "rows") {
      if (selectedRows.length === 0) return [];
      const rowSet = new Set(selectedRows);
      return getKanaList(script, "basic").filter((item) => rowSet.has(item.row));
    }
    return getKanaList(script, scope);
  }, [script, scope, selectedRows]);

  const fallbackPool = useMemo(() => {
    const cat: KanaCategory = scope === "rows" ? "basic" : scope;
    return getKanaList(script, cat);
  }, [script, scope]);

  const clearTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const startQuiz = useCallback(() => {
    if (pool.length === 0) return;
    clearTimer();
    const qs = buildQuestions(pool, fallbackPool, direction, count);
    setQuestions(qs);
    setQIdx(0);
    setPickedId(null);
    setCorrectCount(0);
    setMistakes([]);
    setStartedAt(Date.now());
    setElapsedSec(0);
    setPhase("playing");
  }, [pool, fallbackPool, direction, count, clearTimer]);

  const currentQuestion = questions[qIdx];

  // Auto-speak target kana in audio-to-kana mode when question changes
  useEffect(() => {
    if (phase === "playing" && direction === "audio-to-kana" && currentQuestion) {
      speak(currentQuestion.target.kana);
    }
  }, [phase, direction, currentQuestion, speak]);

  const goNext = useCallback(() => {
    clearTimer();
    if (qIdx + 1 >= questions.length) {
      setElapsedSec(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
      play("win");
      setPhase("result");
      return;
    }
    setQIdx((prev) => prev + 1);
    setPickedId(null);
  }, [clearTimer, qIdx, questions.length, startedAt, play]);

  const handleAnswer = useCallback(
    (opt: KanaEntry) => {
      if (!currentQuestion || pickedId !== null) return;
      setPickedId(opt.id);
      const isRight = opt.id === currentQuestion.target.id;

      if (isRight) {
        play("correct");
        setCorrectCount((c) => c + 1);
        onMarkMastered(currentQuestion.target.id);
        if (direction !== "audio-to-kana") {
          speak(currentQuestion.target.kana);
        }
      } else {
        play("wrong");
        setMistakes((prev) =>
          prev.some((m) => m.id === currentQuestion.target.id)
            ? prev
            : [...prev, currentQuestion.target],
        );
      }

      clearTimer();
      advanceTimerRef.current = window.setTimeout(goNext, isRight ? 900 : 1800);
    },
    [currentQuestion, pickedId, play, onMarkMastered, direction, speak, clearTimer, goNext],
  );

  // Keyboard shortcuts 1-4 during quiz
  useEffect(() => {
    if (phase !== "playing" || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (pickedId !== null) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goNext();
        }
        return;
      }
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < currentQuestion.options.length) {
        e.preventDefault();
        handleAnswer(currentQuestion.options[idx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, currentQuestion, pickedId, goNext, handleAnswer]);

  const toggleRow = (rowKey: string) => {
    setSelectedRows((prev) =>
      prev.includes(rowKey) ? prev.filter((k) => k !== rowKey) : [...prev, rowKey],
    );
  };

  if (phase === "result") {
    const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    const mood = accuracy >= 75 ? "cheer" : accuracy >= 45 ? "happy" : "sad";
    const headline =
      accuracy === 100
        ? "Sempurna 100%!"
        : accuracy >= 75
          ? "Mantap, makin lancar baca Kana!"
          : accuracy >= 45
            ? "Cukup bagus, terus ulangi biar makin ingat."
            : "Pelan-pelan saja, semua mulai dari nol. Coba lagi!";

    return (
      <div className="space-y-5 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 text-center shadow-[0_6px_0_0_var(--color-border)] sm:p-8">
        <div className="flex justify-center">
          <Mascot mood={mood} className="h-24 w-24" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-(--color-text)">{headline}</h2>
          <p className="mt-1 text-sm font-semibold text-(--color-muted)">
            Huruf yang dijawab benar otomatis ditandai hafal di tabel progresmu.
          </p>
        </div>

        <div className="mx-auto grid max-w-md grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-(--color-green-soft) p-3">
            <p className="text-[11px] font-extrabold uppercase text-(--color-green-text)">Benar</p>
            <p className="mt-0.5 text-2xl font-extrabold text-(--color-green-text)">
              {correctCount}/{questions.length}
            </p>
          </div>
          <div className="rounded-2xl bg-(--color-blue-soft) p-3">
            <p className="text-[11px] font-extrabold uppercase text-(--color-blue-text)">Akurasi</p>
            <p className="mt-0.5 text-2xl font-extrabold text-(--color-blue-text)">{accuracy}%</p>
          </div>
          <div className="rounded-2xl bg-(--color-soft) p-3">
            <p className="text-[11px] font-extrabold uppercase text-(--color-muted)">Waktu</p>
            <p className="mt-0.5 text-2xl font-extrabold text-(--color-text)">{elapsedSec}d</p>
          </div>
        </div>

        {mistakes.length > 0 && (
          <div className="rounded-2xl border-2 border-(--color-border) bg-(--color-soft) p-4 text-left">
            <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
              Perlu diulang ({mistakes.length} huruf), klik untuk dengar
            </p>
            <div className="flex flex-wrap gap-2">
              {mistakes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => speak(m.kana)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 py-1.5 transition-colors hover:border-(--color-primary)"
                >
                  <span lang="ja" className="font-kanji text-xl font-extrabold text-(--color-text)">
                    {m.kana}
                  </span>
                  <span className="text-sm font-extrabold text-(--color-primary-text)">
                    {m.romaji}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Button variant="primary" onClick={startQuiz}>
            <Icon name="restart" className="text-lg" />
            Main Lagi
          </Button>
          <Button variant="secondary" onClick={() => setPhase("setup")}>
            Ubah Pengaturan
          </Button>
          {accuracy >= 70 && (
            <Link
              href="/dictionary"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border-2 border-(--color-green) bg-(--color-green-soft) px-5 text-sm font-extrabold uppercase tracking-wide text-(--color-green-text) transition-all hover:brightness-95"
            >
              <span>Lanjut ke JLPT N5</span>
              <Icon name="arrow-right" className="text-base" />
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (phase === "playing" && currentQuestion) {
    const { target, options } = currentQuestion;
    const isHira = target.script === "hiragana";
    const progressPct = Math.round(((qIdx + (pickedId ? 1 : 0)) / questions.length) * 100);
    const isRightPicked = pickedId === target.id;

    return (
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              clearTimer();
              setPhase("setup");
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-sm font-extrabold text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
          >
            <Icon name="back" className="text-lg" />
            Pengaturan
          </button>
          <div className="flex items-center gap-3 text-sm font-extrabold">
            <span className="inline-flex items-center gap-1 text-(--color-green-text)">
              <Icon name="check" className="text-base" />
              {correctCount}
            </span>
            <span className="text-(--color-muted)">
              {qIdx + 1} / {questions.length}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-3 overflow-hidden rounded-full bg-(--color-soft)">
          <div
            className="h-full rounded-full bg-(--color-primary) transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Prompt Card */}
        <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 text-center shadow-[0_6px_0_0_var(--color-border)]">
          <div className="mb-2 flex items-center justify-center gap-2">
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide",
                isHira
                  ? "bg-(--color-primary-soft) text-(--color-primary-text)"
                  : "bg-(--color-blue-soft) text-(--color-blue-text)",
              )}
            >
              {isHira ? "Hiragana" : "Katakana"}
            </span>
            <span className="text-xs font-bold text-(--color-muted)">
              {direction === "kana-to-romaji"
                ? "Apa cara baca huruf ini?"
                : direction === "romaji-to-kana"
                  ? `Pilih huruf ${isHira ? "Hiragana" : "Katakana"} yang tepat`
                  : `Dengarkan lalu pilih huruf ${isHira ? "Hiragana" : "Katakana"}`}
            </span>
          </div>

          {direction === "kana-to-romaji" && (
            <div className="my-4">
              <p lang="ja" className="font-kanji text-7xl font-extrabold leading-none text-(--color-text)">
                {target.kana}
              </p>
            </div>
          )}

          {direction === "romaji-to-kana" && (
            <div className="my-5">
              <p className="text-5xl font-extrabold tracking-wide text-(--color-primary-text)">
                {target.romaji}
              </p>
            </div>
          )}

          {direction === "audio-to-kana" && (
            <div className="my-4 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => speak(target.kana)}
                aria-label="Putar ulang suara huruf"
                className={cn(
                  "grid h-20 w-20 cursor-pointer place-items-center rounded-3xl border-2 transition-all active:scale-95",
                  speaking
                    ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                    : "border-(--color-primary) bg-(--color-primary) text-white shadow-[0_5px_0_0_var(--color-primary-edge)]",
                )}
              >
                <Icon name="volume" className={cn("text-4xl", speaking && "animate-pulse")} />
              </button>
              <span className="text-xs font-bold text-(--color-muted)">
                Klik tombol speaker untuk dengar ulang
              </span>
            </div>
          )}

          {/* Answer Options */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {options.map((opt, idx) => {
              const isSelected = pickedId === opt.id;
              const isCorrect = opt.id === target.id;
              const showCorrect = pickedId !== null && isCorrect;
              const showWrong = pickedId !== null && isSelected && !isCorrect;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={pickedId !== null}
                  onClick={() => handleAnswer(opt)}
                  className={cn(
                    "relative flex min-h-18 cursor-pointer items-center justify-center rounded-2xl border-2 px-4 py-3 font-extrabold transition-all active:translate-y-px disabled:cursor-default",
                    showCorrect
                      ? "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text) shadow-[0_4px_0_0_var(--color-green)]"
                      : showWrong
                        ? "border-(--color-danger) bg-(--color-danger-soft) text-(--color-danger-text) shadow-[0_4px_0_0_var(--color-danger)]"
                        : "border-(--color-border) bg-(--color-surface) text-(--color-text) shadow-[0_4px_0_0_var(--color-border)] hover:border-(--color-primary) hover:bg-(--color-soft)",
                  )}
                >
                  <span className="absolute left-3 top-2 text-[11px] font-extrabold text-(--color-muted)">
                    {idx + 1}
                  </span>
                  {direction === "kana-to-romaji" ? (
                    <span className="text-2xl tracking-wide">{opt.romaji}</span>
                  ) : (
                    <span lang="ja" className="font-kanji text-4xl leading-none">
                      {opt.kana}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback banner */}
          {pickedId !== null && (
            <div
              className={cn(
                "mt-5 flex flex-col items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left sm:flex-row",
                isRightPicked
                  ? "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text)"
                  : "border-(--color-danger) bg-(--color-danger-soft) text-(--color-danger-text)",
              )}
            >
              <div className="text-sm font-bold">
                {isRightPicked ? (
                  <span>
                    Benar!{" "}
                    <span lang="ja" className="font-kanji text-base font-extrabold">
                      {target.kana}
                    </span>{" "}
                    dibaca <span className="font-extrabold">{target.romaji}</span>
                  </span>
                ) : (
                  <span>
                    Jawaban tepat:{" "}
                    <span lang="ja" className="font-kanji text-base font-extrabold">
                      {target.kana}
                    </span>{" "}
                    = <span className="font-extrabold">{target.romaji}</span>
                    {target.mnemonicId ? ` · ${target.mnemonicId}` : ""}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-(--color-surface) px-3.5 py-1.5 text-xs font-extrabold text-(--color-text) shadow-sm hover:brightness-95"
              >
                Lanjut
                <Icon name="arrow-right" className="text-sm" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_6px_0_0_var(--color-border)] sm:p-6">
      <div>
        <h2 className="text-lg font-extrabold text-(--color-text)">
          Kuis Uji Ingatan Kana
        </h2>
        <p className="mt-1 text-sm font-semibold text-(--color-muted)">
          Uji hafalan Hiragana, Katakana, atau campur keduanya. Pemula bisa pilih 1 sampai 2 baris dulu agar lebih ringan.
        </p>
      </div>

      {/* 1. Script */}
      <div className="space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
          1. Pilih Aksara
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "hiragana", label: "あ Hiragana" },
              { id: "katakana", label: "ア Katakana" },
              { id: "both", label: "あ+ア Campur" },
            ] as const
          ).map((opt) => (
            <Pill
              key={opt.id}
              selected={script === opt.id}
              onClick={() => setScript(opt.id)}
              className="h-11 px-3 text-sm"
            >
              {opt.label}
            </Pill>
          ))}
        </div>
      </div>

      {/* 2. Scope */}
      <div className="space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
          2. Cakupan Huruf
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "rows", label: "Pilih Baris (Pemula)" },
              { id: "basic", label: "Semua Dasar (46)" },
              { id: "dakuten", label: "Dakuten (25)" },
              { id: "yoon", label: "Yōon (33)" },
            ] as const
          ).map((opt) => (
            <Pill
              key={opt.id}
              selected={scope === opt.id}
              onClick={() => setScope(opt.id)}
              className="h-10 px-4 text-sm"
            >
              {opt.label}
            </Pill>
          ))}
        </div>

        {scope === "rows" && (
          <div className="mt-2 rounded-2xl border-2 border-(--color-border) bg-(--color-soft) p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-(--color-muted)">
                Pilih baris yang ingin diuji:
              </span>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedRows(["a", "ka", "sa"])}
                  className="cursor-pointer text-xs font-extrabold text-(--color-blue-text) hover:underline"
                >
                  3 Baris Awal
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRows(BASIC_ROWS.map((r) => r.key))}
                  className="cursor-pointer text-xs font-extrabold text-(--color-primary-text) hover:underline"
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRows([])}
                  className="cursor-pointer text-xs font-extrabold text-(--color-muted) hover:underline"
                >
                  Kosongkan
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BASIC_ROWS.map((row) => {
                const active = selectedRows.includes(row.key);
                const label =
                  script === "katakana"
                    ? row.labelKata
                    : script === "hiragana"
                      ? row.labelHira
                      : `${row.labelHira}/${row.labelKata}`;
                return (
                  <button
                    key={row.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleRow(row.key)}
                    lang="ja"
                    className={cn(
                      "font-kanji cursor-pointer rounded-xl border-2 px-3 py-1.5 text-sm font-extrabold transition-all",
                      active
                        ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                        : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:border-(--color-primary)/50",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. Question Direction */}
      <div className="space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
          3. Mode Soal
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              { id: "kana-to-romaji", label: "Kana ke Romaji", desc: "Tebak cara baca" },
              { id: "romaji-to-kana", label: "Romaji ke Kana", desc: "Tebak bentuk huruf" },
              { id: "audio-to-kana", label: "Audio ke Kana", desc: "Dengar pelafalan" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={direction === opt.id}
              onClick={() => setDirection(opt.id)}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 text-center transition-all",
                direction === opt.id
                  ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text) shadow-[0_3px_0_0_var(--color-primary)]"
                  : "border-(--color-border) bg-(--color-surface) text-(--color-text) shadow-[0_3px_0_0_var(--color-border)] hover:bg-(--color-soft)",
              )}
            >
              <span className="text-sm font-extrabold">{opt.label}</span>
              <span className="text-[11px] font-bold opacity-80">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Count */}
      <div className="space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
          4. Jumlah Soal
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 10, label: "10 Soal" },
              { id: 20, label: "20 Soal" },
              { id: "all", label: `Semua (${pool.length})` },
            ] as const
          ).map((opt) => (
            <Pill
              key={String(opt.id)}
              selected={count === opt.id}
              onClick={() => setCount(opt.id)}
              className="h-10 px-4 text-sm"
            >
              {opt.label}
            </Pill>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-stretch justify-between gap-3 border-t-2 border-(--color-border) pt-4 sm:flex-row sm:items-center">
        <p className="text-xs font-bold text-(--color-muted)">
          {pool.length === 0
            ? "Pilih minimal 1 baris huruf terlebih dahulu."
            : `Siap menguji ${count === "all" ? pool.length : Math.min(count, pool.length)} soal dari ${pool.length} huruf.`}
        </p>
        <Button variant="primary" onClick={startQuiz} disabled={pool.length === 0}>
          Mulai Kuis Kana
          <Icon name="arrow-right" className="text-base" />
        </Button>
      </div>
    </div>
  );
}
