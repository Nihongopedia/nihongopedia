"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mascot } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { CountdownStep } from "@/components/ui/CountdownStep";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { useAudio } from "@/context/AudioContext";
import { useSettings } from "@/context/SettingsContext";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import { recordDailyActivity } from "@/lib/learningStore";
import { loadListeningLevel, type ListeningLevel } from "@/lib/listening";
import { shuffle } from "@/lib/random";
import type { ListeningQuestion, ListeningTurn, SpeechGender } from "@/lib/types";

type Phase = "setup" | "countdown" | "play" | "result";
type QuestionCountOption = 5 | 10 | "all";
type ActiveSpeaker = number | "question" | null;

interface ListeningResultItem {
  question: ListeningQuestion;
  userAnswerIndex: number | null;
  correct: boolean;
}

const COUNT_OPTIONS: QuestionCountOption[] = [5, 10, "all"];

function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function speakFallbackPromise(
  text: string,
  gender: SpeechGender,
  rate: number,
  volume: number,
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "ja-JP";
      utter.rate = rate;
      utter.volume = volume;
      const voices = window.speechSynthesis.getVoices().filter((v) =>
        v.lang.toLowerCase().startsWith("ja"),
      );
      const hints =
        gender === "male"
          ? ["keita", "ichiro", "otoya", "male"]
          : ["nanami", "haruka", "ayumi", "kyoko", "female"];
      const matched = hints
        .map((h) => voices.find((v) => v.name.toLowerCase().includes(h)))
        .find(Boolean);
      if (matched) utter.voice = matched;
      else utter.pitch = gender === "male" ? 0.85 : 1.08;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });
}

function useDialoguePlayer({
  dialogue,
  questionText,
  questionAudioUrl,
  speedRate = 1,
  volume = 0.85,
  speakerOn = true,
  onFinish,
}: {
  dialogue: ListeningTurn[];
  questionText: string;
  questionAudioUrl: string;
  speedRate?: number;
  volume?: number;
  speakerOn?: boolean;
  onFinish?: () => void;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<ActiveSpeaker>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cancelledRef = useRef(false);
  const speedRateRef = useRef(speedRate);
  const volumeRef = useRef(volume);
  const speakerOnRef = useRef(speakerOn);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    speedRateRef.current = speedRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = speedRate;
    }
  }, [speedRate]);

  useEffect(() => {
    volumeRef.current = volume;
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    speakerOnRef.current = speakerOn;
  }, [speakerOn]);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsPlaying(false);
    setActiveSpeaker(null);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const playClip = useCallback(
    (audioUrl: string, text: string, gender: SpeechGender): Promise<void> =>
      new Promise((resolve) => {
        if (cancelledRef.current || !speakerOnRef.current) {
          resolve();
          return;
        }
        const rate = speedRateRef.current;
        const vol = volumeRef.current;
        if (typeof Audio === "undefined") {
          void speakFallbackPromise(text, gender, rate, vol).then(resolve);
          return;
        }
        const audio = new Audio(audioUrl);
        audio.volume = vol;
        audio.playbackRate = rate;
        audioRef.current = audio;

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          resolve();
        };

        const fallback = () => {
          if (settled) return;
          audioRef.current = null;
          if (cancelledRef.current || !speakerOnRef.current) {
            finish();
            return;
          }
          settled = true;
          void speakFallbackPromise(text, gender, speedRateRef.current, volumeRef.current).then(
            resolve,
          );
        };

        audio.onended = () => {
          audioRef.current = null;
          finish();
        };
        audio.onerror = fallback;
        audio.play().catch((err) => {
          if (err && typeof err === "object" && "name" in err && err.name === "AbortError") {
            finish();
            return;
          }
          fallback();
        });
      }),
    [],
  );

  const playSequence = useCallback(async () => {
    if (!speakerOnRef.current) return;
    stop();
    cancelledRef.current = false;
    setIsPlaying(true);

    try {
      for (let i = 0; i < dialogue.length && !cancelledRef.current; i++) {
        setActiveSpeaker(i);
        const turn = dialogue[i];
        await playClip(turn.audioUrl, turn.text, turn.speaker);
        if (cancelledRef.current) break;
        await new Promise((r) => window.setTimeout(r, 400));
      }

      if (!cancelledRef.current && questionText) {
        setActiveSpeaker("question");
        await playClip(questionAudioUrl, questionText, "female");
      }
    } finally {
      if (!cancelledRef.current) {
        setIsPlaying(false);
        setActiveSpeaker(null);
        onFinishRef.current?.();
      }
    }
  }, [stop, dialogue, questionText, questionAudioUrl, playClip]);

  return { isPlaying, activeSpeaker, playSequence, stop };
}

function DialogueTurnCard({
  turn,
  speakerNumber,
  isActive,
  isRevealed,
  onPlayLine,
}: {
  turn: ListeningTurn;
  speakerNumber: 1 | 2;
  isActive: boolean;
  isRevealed: boolean;
  onPlayLine?: () => void;
}) {
  const { readingMode } = useSettings();
  const isFemale = turn.speaker === "female";
  const reading = readingMode === "romaji" ? turn.romaji : turn.furigana;
  const speakerName = isFemale ? "Nanami" : "Keita";

  return (
    <div
      className={cn(
        "relative flex items-start gap-3 rounded-2xl border-2 p-3.5 transition-all duration-300",
        isActive
          ? isFemale
            ? "scale-[1.01] border-(--color-primary) bg-(--color-primary-soft)/60 shadow-md"
            : "scale-[1.01] border-(--color-blue) bg-(--color-blue-soft)/60 shadow-md"
          : "border-(--color-border) bg-(--color-surface)",
      )}
    >
      <div
        className={cn(
          "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black shadow-sm transition-transform",
          isFemale
            ? "bg-(--color-primary-soft) text-(--color-primary-text)"
            : "bg-(--color-blue-soft) text-(--color-blue-text)",
          isActive && "scale-105 animate-pulse",
        )}
      >
        <span>{isFemale ? "N" : "K"}</span>
        {isActive && (
          <span
            className={cn(
              "absolute inset-0 animate-ping rounded-2xl border-2 opacity-75",
              isFemale ? "border-(--color-primary)" : "border-(--color-blue)",
            )}
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-xs font-bold uppercase tracking-wider",
                isFemale ? "text-(--color-primary-text)" : "text-(--color-blue-text)",
              )}
            >
              Pembicara {speakerNumber} ({speakerName})
            </span>
            {isActive && (
              <span className="flex animate-pulse items-center gap-1 text-[11px] font-semibold text-(--color-muted)">
                <Icon name="volume" /> sedang bicara...
              </span>
            )}
          </div>
          {isRevealed && onPlayLine && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlayLine();
              }}
              aria-label="Putar baris ini"
              className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg border border-(--color-border) bg-(--color-surface) text-sm text-(--color-muted) transition-all hover:text-(--color-text) active:scale-95"
            >
              <Icon name="volume" />
            </button>
          )}
        </div>

        {isRevealed ? (
          <div className="animate-slide-up space-y-1">
            <p lang="ja" className="font-kanji text-lg font-bold text-(--color-text)">
              {turn.text}
            </p>
            <p
              lang={readingMode === "furigana" ? "ja" : undefined}
              className={cn(
                "text-xs font-semibold text-(--color-muted)",
                readingMode === "furigana" && "font-kanji",
              )}
            >
              {reading}
            </p>
            <p className="text-xs italic text-(--color-text)/80">“{turn.meaningId}”</p>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 py-2 text-(--color-muted)">
            {isActive ? (
              <div className="flex items-center gap-1">
                <span className="h-2 w-1 animate-bounce rounded-full bg-current" />
                <span className="h-4 w-1 animate-bounce rounded-full bg-current [animation-delay:0.15s]" />
                <span className="h-3 w-1 animate-bounce rounded-full bg-current [animation-delay:0.3s]" />
                <span className="h-5 w-1 animate-bounce rounded-full bg-current [animation-delay:0.15s]" />
                <span className="h-2 w-1 animate-bounce rounded-full bg-current [animation-delay:0.4s]" />
                <span className="ml-2 text-xs font-semibold">Mendengarkan...</span>
              </div>
            ) : (
              <span className="text-xs font-medium italic">(Dengarkan audio dialog)</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ListeningQuestionView({
  question,
  index,
  total,
  onAnswer,
  onNext,
  onQuit,
}: {
  question: ListeningQuestion;
  index: number;
  total: number;
  onAnswer: (selectedIdx: number, correct: boolean) => void;
  onNext: () => void;
  onQuit: () => void;
}) {
  const { play } = useAudio();
  const { speakerVolume, speakerOn, readingMode } = useSettings();
  const { speak, stop: stopSingle } = useSpeech();

  const [speedRate, setSpeedRate] = useState<1 | 0.75>(1);
  const [playCount, setPlayCount] = useState(() => (speakerOn ? 1 : 0));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const { isPlaying, activeSpeaker, playSequence, stop } = useDialoguePlayer({
    dialogue: question.dialogue,
    questionText: question.questionText,
    questionAudioUrl: question.questionAudioUrl,
    speedRate,
    volume: speakerVolume,
    speakerOn,
  });

  const playSequenceRef = useRef(playSequence);
  const speakerOnRef = useRef(speakerOn);
  useEffect(() => {
    playSequenceRef.current = playSequence;
  }, [playSequence]);
  useEffect(() => {
    speakerOnRef.current = speakerOn;
  }, [speakerOn]);

  // Auto-play ONLY once per question; toggling speed or volume updates live playback without restarting
  useEffect(() => {
    if (!speakerOnRef.current) return;
    const t = window.setTimeout(() => {
      void playSequenceRef.current();
    }, 400);
    return () => {
      window.clearTimeout(t);
      stop();
    };
  }, [question.id, stop]);

  const playSingleLine = useCallback(
    (text: string, audioUrl: string, gender: SpeechGender) => {
      stop();
      speak(text, { audioUrl, gender, rate: speedRate });
    },
    [speak, stop, speedRate],
  );

  const remainingPlays = revealed ? "∞" : Math.max(0, 2 - playCount);
  const questionReading =
    readingMode === "romaji" ? question.questionRomaji : question.questionFurigana;
  const firstSpeaker = question.dialogue[0]?.speaker ?? "female";

  const handleSelectOption = (optIdx: number) => {
    if (revealed) return;
    setSelectedIndex(optIdx);
    setRevealed(true);
    stop();
    stopSingle();
    const isCorrect = optIdx === question.answerIndex;
    play(isCorrect ? "correct" : "wrong");
    onAnswer(optIdx, isCorrect);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-bold text-(--color-muted)">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stop();
                stopSingle();
                onQuit();
              }}
              aria-label="Keluar ke pengaturan"
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-(--color-border) bg-(--color-surface) px-2.5 py-1 text-xs font-bold text-(--color-muted) transition-colors hover:text-(--color-text)"
            >
              <Icon name="close" className="text-sm" />
              <span>Keluar</span>
            </button>
            <span>
              Soal {index + 1} dari {total}
            </span>
          </div>
          <span className="rounded-full bg-(--color-soft) px-2.5 py-0.5 font-semibold text-(--color-text)">
            JLPT {question.level}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-(--color-soft)">
          <div
            className="h-full rounded-full bg-(--color-primary) transition-all duration-300"
            style={{ width: `${((index + (revealed ? 1 : 0)) / total) * 100}%` }}
          />
        </div>
      </div>

      {!speakerOn && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-800 dark:text-amber-300">
          <Icon name="volume" className="mt-0.5 text-base" />
          <span>
            Suara pelafalan (Speaker) sedang dimatikan di Pengaturan. Aktifkan di ikon roda gigi
            kanan atas untuk mendengar dialog.
          </span>
        </div>
      )}

      <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (!speakerOn) return;
              if (isPlaying) {
                stop();
              } else if (revealed) {
                stopSingle();
                void playSequence();
              } else if (playCount < 2) {
                stopSingle();
                setPlayCount((c) => c + 1);
                void playSequence();
              }
            }}
            disabled={!speakerOn || (!revealed && playCount >= 2 && !isPlaying)}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_var(--color-primary-edge)] transition-all active:scale-95",
              isPlaying
                ? "bg-amber-600 shadow-[0_3px_0_0_#b45309] hover:bg-amber-500"
                : !speakerOn || (!revealed && playCount >= 2)
                  ? "cursor-not-allowed bg-slate-500 opacity-60 shadow-none"
                  : "bg-(--color-primary) hover:brightness-105",
            )}
          >
            <Icon name={isPlaying ? "pause" : "play"} />
            <span>
              {isPlaying
                ? "Hentikan Audio"
                : revealed
                  ? "Dengar Ulang"
                  : playCount >= 2
                    ? "Batas Putar Habis"
                    : "Putar Percakapan"}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSpeedRate((r) => (r === 1 ? 0.75 : 1))}
              title="Ubah kecepatan audio"
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all active:scale-95",
                speedRate === 0.75
                  ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  : "border-(--color-border) bg-(--color-soft) text-(--color-muted) hover:text-(--color-text)",
              )}
            >
              <span>{speedRate === 0.75 ? "0.75x Pelan" : "1.0x Normal"}</span>
            </button>
            <span
              className={cn(
                "flex items-center gap-1 rounded-xl border border-(--color-border) bg-(--color-soft) px-3 py-1.5 text-xs font-bold text-(--color-muted)",
                !revealed && playCount >= 2 && "text-amber-700 dark:text-amber-300",
              )}
            >
              <Icon name="headphones" />
              <span>Sisa: {remainingPlays}x</span>
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          {question.dialogue.map((turn, i) => (
            <DialogueTurnCard
              key={i}
              turn={turn}
              speakerNumber={turn.speaker === firstSpeaker ? 1 : 2}
              isActive={activeSpeaker === i}
              isRevealed={revealed}
              onPlayLine={() => playSingleLine(turn.text, turn.audioUrl, turn.speaker)}
            />
          ))}
        </div>
      </div>

      <div
        className={cn(
          "rounded-2xl border-2 p-4 transition-all",
          activeSpeaker === "question"
            ? "border-emerald-500 bg-emerald-500/10 shadow-md"
            : "border-(--color-border) bg-(--color-surface)",
        )}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Pertanyaan (質問)
          </span>
          {revealed && (
            <button
              type="button"
              onClick={() =>
                playSingleLine(question.questionText, question.questionAudioUrl, "female")
              }
              aria-label="Putar pertanyaan"
              className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg border border-(--color-border) bg-(--color-surface) text-sm text-(--color-muted) hover:text-(--color-text) active:scale-95"
            >
              <Icon name="volume" />
            </button>
          )}
        </div>
        <p lang="ja" className="font-kanji text-xl font-extrabold text-(--color-text)">
          {question.questionText}
        </p>
        <p
          lang={readingMode === "furigana" ? "ja" : undefined}
          className={cn(
            "mt-0.5 text-xs font-semibold text-(--color-muted)",
            readingMode === "furigana" && "font-kanji",
          )}
        >
          {questionReading}
        </p>
        {revealed && (
          <p className="animate-slide-up mt-1 text-xs italic text-(--color-text)/80">
            “{question.questionMeaningId}”
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {question.options.map((opt, optIdx) => {
          const letter = String.fromCharCode(65 + optIdx);
          const isSelected = selectedIndex === optIdx;
          const isCorrect = optIdx === question.answerIndex;
          const optRead = question.optionReadings?.[optIdx];
          const optReadText = optRead
            ? readingMode === "romaji"
              ? optRead.romaji
              : optRead.furigana
            : null;

          let style =
            "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:border-(--color-primary) hover:bg-(--color-soft) cursor-pointer";
          if (revealed) {
            style = isCorrect
              ? "border-(--color-success) bg-(--color-success-soft) text-emerald-900 dark:text-emerald-200 font-bold shadow-md"
              : isSelected
                ? "border-(--color-danger) bg-(--color-danger-soft) text-rose-900 dark:text-rose-200 font-bold animate-shake"
                : "border-(--color-border) bg-(--color-surface) opacity-50 cursor-not-allowed";
          }

          return (
            <button
              key={optIdx}
              type="button"
              onClick={() => handleSelectOption(optIdx)}
              disabled={revealed}
              className={cn(
                "flex items-center gap-3 rounded-2xl border-2 p-4 text-left shadow-sm transition-all active:scale-98",
                style,
              )}
            >
              <span
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-xl border text-sm font-bold",
                  revealed && isCorrect
                    ? "border-(--color-success-edge) bg-(--color-success-edge) text-white"
                    : revealed && isSelected
                      ? "border-(--color-danger-edge) bg-(--color-danger-edge) text-white"
                      : "border-(--color-border) bg-(--color-soft) text-(--color-muted)",
                )}
              >
                {revealed && isCorrect ? (
                  <Icon name="check" />
                ) : revealed && isSelected ? (
                  <Icon name="close" />
                ) : (
                  letter
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  lang="ja"
                  className="font-kanji block break-words text-base font-bold leading-snug sm:text-lg"
                >
                  {opt}
                </span>
                {revealed && optReadText && (
                  <span
                    lang={readingMode === "furigana" ? "ja" : undefined}
                    className={cn(
                      "mt-0.5 block break-words text-[11px] font-semibold leading-snug opacity-80",
                      readingMode === "furigana" && "font-kanji",
                    )}
                  >
                    {optReadText}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className="animate-slide-up flex flex-col gap-4 rounded-3xl border-2 border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="flex items-start gap-2.5">
            <Icon name="info" className="mt-0.5 text-xl text-(--color-green-text)" />
            <div>
              <p className="text-sm font-bold text-(--color-text)">
                {selectedIndex === question.answerIndex
                  ? "Bagus sekali, jawabanmu benar!"
                  : "Jawaban kurang tepat."}
              </p>
              {question.explanationId && (
                <p className="mt-0.5 text-xs text-(--color-muted)">{question.explanationId}</p>
              )}
            </div>
          </div>

          <Button
            onClick={onNext}
            className="w-full justify-center py-3 text-base shadow-[0_3px_0_0_var(--color-primary-edge)]"
          >
            {index + 1 === total ? "Lihat Hasil Akhir" : "Lanjut ke Soal Berikutnya"}
            <Icon name="arrow-right" />
          </Button>
        </div>
      )}
    </div>
  );
}

function ListeningResult({
  results,
  timeMs,
  onPlayAgain,
}: {
  results: ListeningResultItem[];
  timeMs: number;
  onPlayAgain: () => void;
}) {
  const { speak } = useSpeech();
  const { readingMode } = useSettings();
  const [openId, setOpenId] = useState<string | null>(null);

  const total = results.length;
  const correctCount = results.filter((r) => r.correct).length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  return (
    <div className="animate-slide-up flex flex-col gap-6">
      <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 text-center shadow-sm">
        <div className="mx-auto mb-2 flex justify-center">
          <Mascot
            mood={accuracy >= 80 ? "cheer" : accuracy >= 50 ? "happy" : "sad"}
            className="h-24 w-24"
          />
        </div>
        <h2 className="text-2xl font-extrabold text-(--color-text)">
          {accuracy >= 80
            ? "Pendengaran Sangat Tajam!"
            : accuracy >= 50
              ? "Kerja Bagus, Terus Latihan!"
              : "Terus Berlatih, Coba Lagi!"}
        </h2>
        <p className="mt-1 text-sm font-semibold text-(--color-muted)">
          Sesi ujian pendengaran selesai dalam waktu {formatClock(timeMs)}.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-(--color-border) bg-(--color-soft) p-3 text-center">
            <p className="text-xs font-bold text-(--color-muted)">Akurasi</p>
            <p className="mt-1 text-xl font-extrabold text-(--color-primary-text)">{accuracy}%</p>
          </div>
          <div className="rounded-2xl border border-(--color-border) bg-(--color-soft) p-3 text-center">
            <p className="text-xs font-bold text-(--color-muted)">Benar</p>
            <p className="mt-1 text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {correctCount} / {total}
            </p>
          </div>
          <div className="rounded-2xl border border-(--color-border) bg-(--color-soft) p-3 text-center">
            <p className="text-xs font-bold text-(--color-muted)">Waktu</p>
            <p className="mt-1 text-xl font-extrabold text-(--color-text)">
              {formatClock(timeMs)}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-sm">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-(--color-muted)">
          Ulasan Percakapan &amp; Soal
        </h3>
        <p className="text-xs text-(--color-muted)">
          Klik salah satu soal untuk melihat transkrip lengkap dan mendengar ulang audio.
        </p>

        <div className="mt-3 space-y-2">
          {results.map((item) => {
            const isOpen = openId === item.question.id;
            return (
              <div
                key={item.question.id}
                className={cn(
                  "overflow-hidden rounded-2xl border transition-all",
                  item.correct
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-rose-500/30 bg-rose-500/5",
                )}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenId((prev) => (prev === item.question.id ? null : item.question.id))
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left active:bg-black/5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white",
                        item.correct ? "bg-emerald-600" : "bg-rose-600",
                      )}
                    >
                      <Icon name={item.correct ? "check" : "close"} className="text-sm" />
                    </span>
                    <span
                      lang="ja"
                      className="font-kanji truncate text-base font-bold text-(--color-text)"
                    >
                      {item.question.questionText}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-(--color-muted)">
                    {isOpen ? "Tutup" : "Buka"}
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-black/5 bg-(--color-surface) p-4 dark:border-white/5">
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-(--color-muted)">
                        Transkrip Percakapan:
                      </p>
                      {item.question.dialogue.map((turn, idx) => {
                        const firstSpk = item.question.dialogue[0]?.speaker ?? "female";
                        const labelLetter = turn.speaker === firstSpk ? "A" : "B";
                        return (
                          <div
                            key={idx}
                            className="flex items-start justify-between gap-2 rounded-xl bg-(--color-soft) p-2.5"
                          >
                            <div className="space-y-0.5 text-xs">
                              <span className="mr-1 font-bold text-(--color-primary-text)">
                                {turn.speaker === "female"
                                  ? `Nanami (${labelLetter}):`
                                  : `Keita (${labelLetter}):`}
                              </span>
                              <span
                                lang="ja"
                                className="font-kanji text-sm font-bold text-(--color-text)"
                              >
                                {turn.text}
                              </span>
                              <p
                                lang={readingMode === "furigana" ? "ja" : undefined}
                                className={cn(
                                  "text-[11px] text-(--color-muted)",
                                  readingMode === "furigana" && "font-kanji",
                                )}
                              >
                                {readingMode === "romaji" ? turn.romaji : turn.furigana}
                              </p>
                              <p className="text-[11px] italic text-(--color-text)/80">
                                “{turn.meaningId}”
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                speak(turn.text, {
                                  audioUrl: turn.audioUrl,
                                  gender: turn.speaker,
                                })
                              }
                              aria-label="Putar baris ini"
                              className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-lg border border-(--color-border) bg-(--color-surface) text-xs text-(--color-muted) hover:text-(--color-text)"
                            >
                              <Icon name="volume" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-1 rounded-xl border border-black/10 p-2.5 text-xs dark:border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="font-bold text-emerald-700 dark:text-emerald-400">
                            Jawaban Benar: {item.question.options[item.question.answerIndex]}
                          </p>
                          {!item.correct && item.userAnswerIndex !== null && (
                            <p className="font-bold text-rose-700 dark:text-rose-400">
                              Jawaban Kamu: {item.question.options[item.userAnswerIndex]}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speak(item.question.questionText, {
                              audioUrl: item.question.questionAudioUrl,
                              gender: "female",
                            })
                          }
                          aria-label="Putar pertanyaan"
                          className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-lg border border-(--color-border) bg-(--color-surface) text-xs text-(--color-muted)"
                        >
                          <Icon name="volume" />
                        </button>
                      </div>
                      <p className="italic text-(--color-muted)">
                        {item.question.questionMeaningId}
                      </p>
                      {item.question.explanationId && (
                        <p className="mt-1 border-t border-black/5 pt-1 text-(--color-muted) dark:border-white/5">
                          Pembahasan: {item.question.explanationId}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          onClick={onPlayAgain}
          className="flex-1 justify-center py-3.5 text-base font-extrabold shadow-[0_3px_0_0_var(--color-primary-edge)]"
        >
          <Icon name="restart" />
          <span>Main Lagi</span>
        </Button>
        <Link
          href="/"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-(--color-border) bg-(--color-surface) py-3.5 text-center font-bold text-(--color-text) transition-all hover:bg-(--color-soft) active:scale-95"
        >
          <span>Ke Beranda</span>
        </Link>
      </div>
    </div>
  );
}

function ListeningSetup({
  onStart,
  loading,
}: {
  onStart: (level: ListeningLevel, count: QuestionCountOption) => void;
  loading: boolean;
}) {
  const [level, setLevel] = useState<ListeningLevel>("n5");
  const [count, setCount] = useState<QuestionCountOption>(10);

  return (
    <div className="animate-slide-up flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 text-center shadow-sm">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/15 text-3xl text-(--color-primary)">
          <Icon name="headphones" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-(--color-text)">
          Ujian Pendengaran JLPT
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm font-medium text-(--color-muted)">
          Dengarkan percakapan dua suara Jepang natural dan jawab pertanyaan pemahaman ala ujian
          JLPT.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-2.5 text-left sm:grid-cols-3">
          <div className="flex items-center gap-2.5 rounded-2xl border border-(--color-border) bg-(--color-soft) p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-(--color-primary-soft) text-lg text-(--color-primary-text)">
              <Icon name="volume" />
            </span>
            <div className="text-xs font-semibold">
              <p className="font-bold text-(--color-text)">Dua Pembicara</p>
              <p className="text-(--color-muted)">Suara Nanami &amp; Keita</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl border border-(--color-border) bg-(--color-soft) p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-(--color-blue-soft) text-lg text-(--color-blue-text)">
              <Icon name="headphones" />
            </span>
            <div className="text-xs font-semibold">
              <p className="font-bold text-(--color-text)">Maks 2x Putar</p>
              <p className="text-(--color-muted)">Mode latihan (ujian asli 1x)</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl border border-(--color-border) bg-(--color-soft) p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-(--color-green-soft) text-lg text-(--color-green-text)">
              <Icon name="book" />
            </span>
            <div className="text-xs font-semibold">
              <p className="font-bold text-(--color-text)">Pembahasan</p>
              <p className="text-(--color-muted)">Kanji, Furigana &amp; Arti ID</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-sm">
        <div>
          <label className="mb-3 block text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
            Pilih Tingkat JLPT
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                { id: "n5", label: "JLPT N5", desc: "Kosakata dasar pemula" },
                { id: "n4", label: "JLPT N4", desc: "Percakapan sehari-hari" },
                { id: "n3", label: "JLPT N3", desc: "Konteks kerja & kampus" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={level === opt.id}
                onClick={() => setLevel(opt.id)}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 p-4 text-center transition-all active:scale-98",
                  level === opt.id
                    ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text) shadow-sm"
                    : "border-(--color-border) bg-(--color-soft) text-(--color-text) hover:border-(--color-muted)",
                )}
              >
                <span className="text-lg font-extrabold">{opt.label}</span>
                <span className="mt-0.5 text-xs font-medium text-(--color-muted)">
                  {opt.desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-3 block text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
            Jumlah Soal
          </label>
          <div className="flex flex-wrap gap-2.5">
            {COUNT_OPTIONS.map((opt) => (
              <Pill key={String(opt)} selected={count === opt} onClick={() => setCount(opt)}>
                {opt === "all" ? "Semua Soal" : `${opt} Soal`}
              </Pill>
            ))}
          </div>
        </div>

        <Button
          onClick={() => onStart(level, count)}
          disabled={loading}
          className="w-full justify-center py-3.5 text-base font-extrabold shadow-[0_3px_0_0_var(--color-primary-edge)]"
        >
          {loading ? "Memuat Soal..." : "Mulai Ujian Pendengaran"}
          <Icon name="arrow-right" />
        </Button>
      </div>
    </div>
  );
}

export function ListeningGame() {
  const { stopBgm, play } = useAudio();
  const [phase, setPhase] = useState<Phase>("setup");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ListeningQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<ListeningResultItem[]>([]);
  const startedAtRef = useRef(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  // Keep background music paused during the listening comprehension exam
  useEffect(() => {
    stopBgm();
  }, [stopBgm]);

  const handleStart = async (level: ListeningLevel, count: QuestionCountOption) => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadListeningLevel(level);
      if (!data || data.length === 0) {
        throw new Error("Tidak ada data percakapan ditemukan.");
      }
      const randomized = shuffle(data);
      const take = count === "all" ? randomized.length : Math.min(count, randomized.length);
      setQuestions(randomized.slice(0, take));
      setIndex(0);
      setResults([]);
      setPhase("countdown");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat percakapan.");
    } finally {
      setLoading(false);
    }
  };

  const handleCountdownDone = useCallback(() => {
    startedAtRef.current = Date.now();
    setPhase("play");
  }, []);

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {phase === "setup" && <ListeningSetup onStart={handleStart} loading={loading} />}

      {phase === "countdown" && <CountdownStep onDone={handleCountdownDone} />}

      {phase === "play" && questions.length > 0 && questions[index] && (
        <ListeningQuestionView
          key={questions[index].id}
          question={questions[index]}
          index={index}
          total={questions.length}
          onAnswer={(selectedIdx, correct) => {
            const current = questions[index];
            recordDailyActivity(1);
            setResults((prev) => [
              ...prev,
              { question: current, userAnswerIndex: selectedIdx, correct },
            ]);
          }}
          onNext={() => {
            if (index + 1 < questions.length) {
              setIndex((i) => i + 1);
            } else {
              setElapsedMs(Date.now() - startedAtRef.current);
              play("win");
              setPhase("result");
            }
          }}
          onQuit={() => {
            setPhase("setup");
            setQuestions([]);
            setIndex(0);
            setResults([]);
            setError(null);
          }}
        />
      )}

      {phase === "result" && (
        <ListeningResult
          results={results}
          timeMs={elapsedMs}
          onPlayAgain={() => {
            setPhase("setup");
            setQuestions([]);
            setIndex(0);
            setResults([]);
            setError(null);
          }}
        />
      )}
    </div>
  );
}
