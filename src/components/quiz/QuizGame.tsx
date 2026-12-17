"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Mascot, MascotTip } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { CountdownStep } from "@/components/ui/CountdownStep";
import { Icon, type IconName } from "@/components/ui/Icon";
import { KanjiText } from "@/components/ui/KanjiText";
import { Pill } from "@/components/ui/Pill";
import { useAudio } from "@/context/AudioContext";
import { useSettings } from "@/context/SettingsContext";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import { displayReading, JLPT_LEVELS, levelLabel, loadLevel } from "@/lib/jlpt";
import { recordWordReview } from "@/lib/learningStore";
import { dedupeByReading, shuffle } from "@/lib/random";
import { computeScore, formatTime } from "@/lib/score";
import type { JlptLevel, KanjiWord, ReadingMode } from "@/lib/types";

type Phase = "setup" | "countdown" | "quiz" | "result";
type QuestionCount = 10 | 20 | "unlimited";
type KindFilter = "all" | "kanji" | "word";
type QuizDirection =
  | "kanji-to-reading"
  | "kanji-to-meaning"
  | "meaning-to-kanji"
  | "audio-to-kanji";

interface QuizOption {
  id: string;
  word: KanjiWord;
  correct: boolean;
}

interface QuizQuestion {
  word: KanjiWord;
  options: QuizOption[];
}

const QUESTION_COUNTS: (10 | 20)[] = [10, 20];

function primaryMeaning(word: KanjiWord): string {
  return (word.m[0] ?? "").trim();
}

function buildQuestions(
  words: KanjiWord[],
  count: number,
  readingMode: ReadingMode,
  direction: QuizDirection,
  excludeIds: ReadonlySet<string> = new Set(),
): QuizQuestion[] {
  const base =
    direction === "kanji-to-meaning" || direction === "meaning-to-kanji"
      ? shuffle(words).filter((w) => primaryMeaning(w).length > 0)
      : dedupeByReading(shuffle(words), readingMode);

  // Dedupe by meaning when meaning is either the prompt or the options
  const unique: KanjiWord[] = [];
  const seenMeaning = new Set<string>();
  const seenKanji = new Set<string>();
  for (const w of base) {
    const mKey = primaryMeaning(w).toLowerCase();
    const kKey = w.k.trim();
    if (!kKey || seenKanji.has(kKey)) continue;
    if (
      (direction === "kanji-to-meaning" || direction === "meaning-to-kanji") &&
      (!mKey || seenMeaning.has(mKey))
    ) {
      continue;
    }
    seenKanji.add(kKey);
    if (mKey) seenMeaning.add(mKey);
    unique.push(w);
  }

  const candidates = unique.filter((w) => !excludeIds.has(w.id));
  const source = candidates.length >= count ? candidates : unique;
  const picked = source.slice(0, Math.min(count, source.length));

  return picked.map((word) => {
    const targetReading = displayReading(word, readingMode);
    const targetMeaning = primaryMeaning(word).toLowerCase();
    const targetFuri = word.f.trim();

    const distractors = shuffle(
      unique.filter((w) => {
        if (w.id === word.id || w.k === word.k) return false;
        if (direction === "kanji-to-reading") {
          return displayReading(w, readingMode) !== targetReading;
        }
        if (direction === "audio-to-kanji") {
          return w.f.trim() !== targetFuri;
        }
        return primaryMeaning(w).toLowerCase() !== targetMeaning;
      }),
    ).slice(0, 3);

    const options: QuizOption[] = shuffle([
      { id: word.id, word, correct: true },
      ...distractors.map((d) => ({ id: d.id, word: d, correct: false })),
    ]);

    return { word, options };
  });
}

type OptionVisualState = "idle" | "correct" | "wrong" | "missed";

const OPTION_STYLES: Record<OptionVisualState, string> = {
  idle: "border-(--color-border) bg-(--color-surface) text-(--color-text) shadow-[0_4px_0_0_var(--color-border)] hover:bg-(--color-soft) active:translate-y-[3px] active:shadow-[0_1px_0_0_var(--color-border)]",
  correct:
    "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text) shadow-[0_4px_0_0_var(--color-green)] animate-pop",
  wrong:
    "border-(--color-danger) bg-(--color-danger-soft) text-(--color-danger-text) shadow-[0_4px_0_0_var(--color-danger)] animate-shake",
  missed:
    "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text) shadow-[0_4px_0_0_var(--color-green)]",
};

function OptionButton({
  hotkey,
  label,
  isJapanese,
  state,
  disabled,
  onClick,
}: {
  hotkey: number;
  label: string;
  isJapanese: boolean;
  state: OptionVisualState;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold transition-all duration-100 select-none disabled:cursor-default",
        OPTION_STYLES[state],
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-current/25 text-xs font-extrabold opacity-75">
          {hotkey}
        </span>
        <span
          lang={isJapanese ? "ja" : undefined}
          className={cn("break-words", isJapanese && "font-kanji")}
        >
          {label}
        </span>
      </span>
      {state === "correct" || state === "missed" ? (
        <Icon name="check" className="shrink-0 text-xl text-(--color-green-text)" />
      ) : state === "wrong" ? (
        <Icon name="close" className="shrink-0 text-xl text-(--color-danger-text)" />
      ) : null}
    </button>
  );
}

function QuizQuestionView({
  question,
  direction,
  number,
  total,
  correctSoFar,
  wrongSoFar,
  onAnswer,
  onNext,
  onQuit,
  onFinish,
}: {
  question: QuizQuestion;
  direction: QuizDirection;
  number: number;
  total: number | "unlimited";
  correctSoFar: number;
  wrongSoFar: number;
  onAnswer: (word: KanjiWord, isCorrect: boolean) => void;
  onNext: () => void;
  onQuit: () => void;
  onFinish?: () => void;
}) {
  const { readingMode } = useSettings();
  const { play } = useAudio();
  const { speak, speaking } = useSpeech();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  // Auto-play audio on Audio-to-Kanji questions
  useEffect(() => {
    if (direction === "audio-to-kanji") {
      speak(question.word.f);
    }
  }, [direction, question.word.f, speak]);

  const handleContinue = useCallback(() => {
    clearTimer();
    onNext();
  }, [clearTimer, onNext]);

  const handleChoose = useCallback(
    (id: string) => {
      if (selectedId !== null) return;
      const option = question.options.find((opt) => opt.id === id);
      if (!option) return;

      setSelectedId(id);
      play(option.correct ? "correct" : "wrong");
      onAnswer(question.word, option.correct);
      if (direction !== "audio-to-kanji" && option.correct) {
        speak(question.word.f);
      }
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        onNext();
      }, option.correct ? 1200 : 1800);
    },
    [selectedId, question.options, question.word, play, onAnswer, direction, speak, clearTimer, onNext],
  );

  // Keyboard shortcuts 1-4 and Enter/Space to advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      if (selectedId !== null) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleContinue();
        }
        return;
      }

      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < question.options.length) {
        e.preventDefault();
        handleChoose(question.options[idx].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, question.options, handleChoose, handleContinue]);

  const locked = selectedId !== null;
  const readingLabel = readingMode === "romaji" ? "romaji" : "furigana";
  const promptCaption =
    direction === "kanji-to-reading"
      ? `Apa ${readingLabel} dari`
      : direction === "kanji-to-meaning"
        ? "Apa arti bahasa Indonesia dari"
        : direction === "meaning-to-kanji"
          ? "Pilih Kanji atau kata untuk arti"
          : "Dengarkan lalu pilih Kanji yang sesuai";

  const optionLabelFor = (word: KanjiWord) => {
    if (direction === "kanji-to-reading") return displayReading(word, readingMode);
    if (direction === "kanji-to-meaning") return word.m.slice(0, 2).join(", ");
    return word.k;
  };

  const optionIsJapanese =
    direction === "meaning-to-kanji" ||
    direction === "audio-to-kanji" ||
    (direction === "kanji-to-reading" && readingMode === "furigana");

  const chosenOption = question.options.find((o) => o.id === selectedId);

  return (
    <div className="animate-slide-up space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onQuit}
          aria-label="Keluar"
          className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
        >
          <Icon name="close" />
        </button>

        {total === "unlimited" ? (
          <div className="flex h-9 flex-1 items-center justify-between">
            <span className="flex items-center gap-1.5 rounded-full bg-(--color-primary-soft) px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-(--color-primary-text)">
              Tanpa Batas <Icon name="infinity" className="text-sm" />
            </span>
            {onFinish && (
              <Button
                variant="green"
                size="sm"
                onClick={onFinish}
                disabled={correctSoFar === 0 && wrongSoFar === 0}
                className="h-8 rounded-xl text-xs"
              >
                Akhiri
              </Button>
            )}
          </div>
        ) : (
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-(--color-soft)">
            <div
              className="h-full rounded-full bg-(--color-green) transition-all duration-300"
              style={{ width: `${((number - 1 + (locked ? 1 : 0)) / total) * 100}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-5 text-sm font-bold">
        <span>{total === "unlimited" ? `Soal ${number}` : `Soal ${number}/${total}`}</span>
        <span className="inline-flex items-center gap-1 text-(--color-green-text)">
          <Icon name="check" className="text-base" />
          {correctSoFar}
        </span>
        <span className="inline-flex items-center gap-1 text-(--color-danger-text)">
          <Icon name="close" className="text-base" />
          {wrongSoFar}
        </span>
      </div>

      <div className="flex flex-col items-center gap-2 py-3 text-center">
        <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
          {promptCaption}
        </p>

        {(direction === "kanji-to-reading" || direction === "kanji-to-meaning") && (
          <div className="flex flex-col items-center gap-2">
            <KanjiText
              className={cn(
                "break-words text-center font-bold leading-tight",
                Array.from(question.word.k).length >= 5
                  ? "text-4xl sm:text-5xl"
                  : Array.from(question.word.k).length >= 3
                    ? "text-5xl sm:text-6xl"
                    : "text-6xl sm:text-7xl",
              )}
            >
              {question.word.k}
            </KanjiText>
            {direction === "kanji-to-meaning" && (
              <button
                type="button"
                onClick={() => speak(question.word.f)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-xs font-extrabold text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
              >
                <Icon name="volume" className={cn("text-base", speaking && "animate-pulse")} />
                Dengar Pelafalan
              </button>
            )}
          </div>
        )}

        {direction === "meaning-to-kanji" && (
          <p className="max-w-md py-2 text-2xl font-extrabold leading-snug text-(--color-text) sm:text-3xl">
            {question.word.m.slice(0, 3).join(", ")}
          </p>
        )}

        {direction === "audio-to-kanji" && (
          <div className="flex flex-col items-center gap-2 py-2">
            <button
              type="button"
              onClick={() => speak(question.word.f)}
              aria-label="Putar ulang suara"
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
              Klik untuk memutar ulang audio
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-3">
        {question.options.map((option, idx) => {
          const state: OptionVisualState = locked
            ? option.id === selectedId
              ? option.correct
                ? "correct"
                : "wrong"
              : option.correct
                ? "missed"
                : "idle"
            : "idle";

          return (
            <OptionButton
              key={option.id}
              hotkey={idx + 1}
              label={optionLabelFor(option.word)}
              isJapanese={optionIsJapanese}
              state={state}
              disabled={locked}
              onClick={() => handleChoose(option.id)}
            />
          );
        })}
      </div>

      {/* Post-answer info card: always reveal Kanji + Reading + Meaning + Audio */}
      {locked && (
        <div
          className={cn(
            "animate-slide-up flex flex-col justify-between gap-3 rounded-2xl border-2 p-4 sm:flex-row sm:items-center",
            chosenOption?.correct
              ? "border-(--color-green) bg-(--color-green-soft)/75"
              : "border-(--color-danger) bg-(--color-danger-soft)/75",
          )}
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <KanjiText className="text-xl font-extrabold text-(--color-text)">
                {question.word.k}
              </KanjiText>
              <span
                lang={readingMode === "furigana" ? "ja" : undefined}
                className={cn(
                  "text-sm font-extrabold text-(--color-primary-text)",
                  readingMode === "furigana" && "font-kanji",
                )}
              >
                {displayReading(question.word, readingMode)}
              </span>
            </div>
            <p className="text-xs font-bold text-(--color-text)">
              {question.word.m.join(", ")}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => speak(question.word.f)}
              aria-label="Putar pelafalan kata"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-(--color-border) bg-(--color-surface) text-base text-(--color-text) hover:bg-(--color-soft)"
            >
              <Icon name="volume" />
            </button>
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl bg-(--color-surface) px-3.5 text-xs font-extrabold text-(--color-text) shadow-sm hover:brightness-95"
            >
              Lanjut
              <Icon name="arrow-right" className="text-sm" />
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-xs font-semibold text-(--color-muted)">
        Pintasan keyboard: tombol 1 sampai 4 untuk menjawab.
      </p>
    </div>
  );
}

function StatBox({
  icon,
  value,
  label,
  color,
}: {
  icon: IconName;
  value: string;
  label: string;
  color: "green" | "danger" | "blue";
}) {
  const styles = {
    green: "bg-(--color-green-soft) text-(--color-green-text)",
    danger: "bg-(--color-danger-soft) text-(--color-danger-text)",
    blue: "bg-(--color-primary-soft) text-(--color-primary-text)",
  }[color];

  return (
    <div className={cn("rounded-2xl p-3", styles)}>
      <div className="text-xl">
        <Icon name={icon} />
      </div>
      <div className="mt-1 text-lg font-extrabold text-(--color-text)">{value}</div>
      <div className="text-xs font-bold uppercase tracking-wide text-(--color-muted)">
        {label}
      </div>
    </div>
  );
}

function QuizResult({
  correct,
  total,
  elapsedMs,
  onReplay,
  onNewSetup,
}: {
  correct: number;
  total: number;
  elapsedMs: number;
  onReplay: () => void;
  onNewSetup: () => void;
}) {
  const wrong = Math.max(0, total - correct);
  const score = computeScore(correct, wrong);
  const perfect = wrong === 0 && total > 0;

  return (
    <div className="animate-bounce-in mx-auto max-w-sm space-y-7 py-6 text-center">
      <div className="flex flex-col items-center">
        <Mascot mood="cheer" className="h-24 w-24" />
        <h2 className="mt-2 text-3xl font-extrabold">
          {perfect ? "Sempurna!" : "Selesai!"}
        </h2>
        <p className="mt-1 font-semibold text-(--color-muted)">
          {perfect
            ? "Semua jawaban benar. Progresmu tersimpan ke jadwal SRS."
            : "Kerja bagus. Kata yang salah otomatis masuk ke daftar review."}
        </p>
      </div>

      <div className="mx-auto grid h-36 w-36 place-items-center rounded-full border-4 border-(--color-gold) bg-(--color-gold)/10">
        <div>
          <div className="text-4xl font-extrabold text-(--color-text)">{score.accuracy}%</div>
          <div className="text-xs font-bold uppercase tracking-wide text-(--color-muted)">
            Akurasi
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatBox icon="check" value={`${correct}`} label="Benar" color="green" />
        <StatBox icon="close" value={`${wrong}`} label="Salah" color="danger" />
        <StatBox icon="trophy" value={formatTime(elapsedMs)} label="Waktu" color="blue" />
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <Button variant="green" size="lg" onClick={onReplay}>
          Main Lagi
        </Button>
        <Button variant="secondary" onClick={onNewSetup}>
          Atur Ulang
        </Button>
      </div>
    </div>
  );
}

function QuizSetup({
  count,
  level,
  kindFilter,
  direction,
  onCount,
  onLevel,
  onKindFilter,
  onDirection,
  onNext,
}: {
  count: QuestionCount | null;
  level: JlptLevel | null;
  kindFilter: KindFilter;
  direction: QuizDirection;
  onCount: (count: QuestionCount) => void;
  onLevel: (level: JlptLevel) => void;
  onKindFilter: (kind: KindFilter) => void;
  onDirection: (direction: QuizDirection) => void;
  onNext: () => void;
}) {
  return (
    <div className="animate-slide-up space-y-6">
      <MascotTip mood="happy">
        Pilih mode soal, level JLPT, dan jenis materi yang mau diuji. Jawabanmu otomatis tercatat ke sistem SRS.
      </MascotTip>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
            1
          </span>
          <h2 className="text-xl font-extrabold">Mode Soal</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { id: "kanji-to-reading", label: "Kanji ke Bacaan", desc: "Tebak Furigana / Romaji" },
              { id: "kanji-to-meaning", label: "Kanji ke Arti", desc: "Tebak arti Indonesia" },
              { id: "meaning-to-kanji", label: "Arti ke Kanji", desc: "Cari Kanji dari arti" },
              { id: "audio-to-kanji", label: "Audio ke Kanji", desc: "Dengar suara lalu tebak" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={direction === opt.id}
              onClick={() => onDirection(opt.id)}
              className={cn(
                "flex cursor-pointer flex-col items-start rounded-2xl border-2 px-3.5 py-2.5 text-left transition-all",
                direction === opt.id
                  ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text) shadow-[0_3px_0_0_var(--color-primary)]"
                  : "border-(--color-border) bg-(--color-surface) text-(--color-text) shadow-[0_3px_0_0_var(--color-border)] hover:bg-(--color-soft)",
              )}
            >
              <span className="text-sm font-extrabold">{opt.label}</span>
              <span className="text-[11px] font-semibold opacity-80">{opt.desc}</span>
            </button>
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
        <div className="flex flex-wrap gap-2.5">
          {JLPT_LEVELS.map((lv) => (
            <Pill key={lv} selected={level === lv} onClick={() => onLevel(lv)}>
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
              selected={kindFilter === opt.id}
              onClick={() => onKindFilter(opt.id)}
              className="h-10 px-4 text-sm"
            >
              {opt.label}
            </Pill>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-(--color-primary) text-sm font-extrabold text-white">
            3
          </span>
          <h2 className="text-xl font-extrabold">Jumlah Soal</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {QUESTION_COUNTS.map((n) => (
            <Pill key={n} selected={count === n} onClick={() => onCount(n)}>
              {n}
            </Pill>
          ))}
          <Pill
            selected={count === "unlimited"}
            onClick={() => onCount("unlimited")}
            aria-label="Tanpa batas"
          >
            <Icon name="infinity" className="text-2xl" />
          </Pill>
        </div>
      </section>

      <Button
        size="lg"
        className="w-full"
        disabled={count === null || level === null}
        onClick={onNext}
      >
        Mulai Kuis
        <Icon name="arrow-right" className="text-lg" />
      </Button>
    </div>
  );
}

function StatusBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-60 place-items-center text-center text-(--color-muted)">
      <div>{children}</div>
    </div>
  );
}

export function QuizGame() {
  const { startBgm, stopBgm, play } = useAudio();
  const { readingMode } = useSettings();

  const [phase, setPhase] = useState<Phase>("setup");
  const [count, setCount] = useState<QuestionCount | null>(10);
  const [level, setLevel] = useState<JlptLevel | null>("n5");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [direction, setDirection] = useState<QuizDirection>("kanji-to-reading");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [pool, setPool] = useState<KanjiWord[]>([]);
  const [index, setIndex] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const recentIdsRef = useRef<string[]>([]);

  useEffect(() => {
    startBgm();
    return () => stopBgm();
  }, [startBgm, stopBgm]);

  const startSession = useCallback(
    (words: KanjiWord[]) => {
      if (!count) return;
      const filtered =
        kindFilter === "all" ? words : words.filter((w) => w.kind === kindFilter);
      const effectivePool = filtered.length >= 4 ? filtered : words;
      const initial = buildQuestions(
        effectivePool,
        count === "unlimited" ? 1 : count,
        readingMode,
        direction,
      );
      recentIdsRef.current = initial.map((q) => q.word.id).slice(-5);
      setPool(effectivePool);
      setQuestions(initial);
      setIndex(0);
      setQuestionNumber(1);
      setCorrect(0);
      setWrong(0);
      setPhase("countdown");
    },
    [count, kindFilter, readingMode, direction],
  );

  const handleStart = async () => {
    if (!level || !count) return;
    setLoading(true);
    setError(null);
    try {
      const words = await loadLevel(level);
      startSession(words);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  };

  const handleCountdownDone = useCallback(() => {
    setStartedAt(Date.now());
    setPhase("quiz");
  }, []);

  const handleAnswer = useCallback(
    (word: KanjiWord, isCorrect: boolean) => {
      recordWordReview(word.id, level, isCorrect);
      if (isCorrect) setCorrect((c) => c + 1);
      else setWrong((w) => w + 1);
    },
    [level],
  );

  const handleNext = useCallback(() => {
    if (count === "unlimited") {
      const exclude = new Set(recentIdsRef.current);
      const nextBatch = buildQuestions(pool, 1, readingMode, direction, exclude);
      if (nextBatch[0]) {
        recentIdsRef.current = [...recentIdsRef.current.slice(-4), nextBatch[0].word.id];
        setQuestions(nextBatch);
        setIndex(0);
        setQuestionNumber((n) => n + 1);
      }
      return;
    }

    const nextIdx = index + 1;
    if (nextIdx >= questions.length) {
      setElapsedMs(Date.now() - startedAt);
      play("win");
      setPhase("result");
    } else {
      setIndex(nextIdx);
      setQuestionNumber(nextIdx + 1);
    }
  }, [count, index, pool, readingMode, direction, questions.length, startedAt, play]);

  const handleFinishUnlimited = useCallback(() => {
    setElapsedMs(Date.now() - startedAt);
    play("win");
    setPhase("result");
  }, [startedAt, play]);

  const handleReplay = useCallback(async () => {
    if (!level || !count) return;
    setLoading(true);
    setError(null);
    try {
      const words = await loadLevel(level);
      startSession(words);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, [level, count, startSession]);

  const handleReset = useCallback(() => {
    setPhase("setup");
    setQuestions([]);
  }, []);

  if (loading) {
    return <StatusBox>Menyiapkan soal...</StatusBox>;
  }

  if (error) {
    return (
      <StatusBox>
        <p className="mb-3 font-bold text-(--color-danger)">{error}</p>
        <Button variant="secondary" onClick={() => setError(null)}>
          Coba lagi
        </Button>
      </StatusBox>
    );
  }

  if (phase === "setup") {
    return (
      <QuizSetup
        count={count}
        level={level}
        kindFilter={kindFilter}
        direction={direction}
        onCount={setCount}
        onLevel={setLevel}
        onKindFilter={setKindFilter}
        onDirection={setDirection}
        onNext={handleStart}
      />
    );
  }

  if (phase === "countdown") {
    return <CountdownStep onDone={handleCountdownDone} />;
  }

  if (phase === "quiz" && questions[index]) {
    return (
      <QuizQuestionView
        key={questionNumber}
        question={questions[index]}
        direction={direction}
        number={questionNumber}
        total={count === "unlimited" ? "unlimited" : questions.length}
        correctSoFar={correct}
        wrongSoFar={wrong}
        onAnswer={handleAnswer}
        onNext={handleNext}
        onQuit={handleReset}
        onFinish={count === "unlimited" ? handleFinishUnlimited : undefined}
      />
    );
  }

  if (phase === "result") {
    return (
      <QuizResult
        correct={correct}
        total={count === "unlimited" ? correct + wrong : questions.length}
        elapsedMs={elapsedMs}
        onReplay={handleReplay}
        onNewSetup={handleReset}
      />
    );
  }

  return null;
}
