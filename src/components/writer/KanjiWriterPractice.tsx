"use client";

import HanziWriter from "hanzi-writer";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useAudio } from "@/context/AudioContext";
import { cn } from "@/lib/cn";
import { strokeJsonUrl } from "./KanjiWriterView";

export function KanjiWriterPractice({
  character,
  onComplete,
  onMistake,
  defaultShowOutline = true,
  size = 220,
}: {
  character: string;
  onComplete?: (stats: { mistakes: number }) => void;
  onMistake?: () => void;
  defaultShowOutline?: boolean;
  size?: number;
}) {
  const { play } = useAudio();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [showOutline, setShowOutline] = useState(defaultShowOutline);
  const [completed, setCompleted] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  const initialOutlineRef = useRef(defaultShowOutline);
  const mistakesRef = useRef(0);
  const playRef = useRef(play);
  const onCompleteRef = useRef(onComplete);
  const onMistakeRef = useRef(onMistake);

  useEffect(() => {
    playRef.current = play;
  }, [play]);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  useEffect(() => {
    onMistakeRef.current = onMistake;
  }, [onMistake]);

  const getColors = () => {
    const dark = document.documentElement.classList.contains("dark");
    return {
      strokeColor: "#e11d48",
      outlineColor: dark ? "#4f6672" : "#cbd5e1",
      drawingColor: dark ? "#f1f7fb" : "#2b2f38",
    };
  };

  const startQuiz = useCallback((writerInstance = writerRef.current) => {
    if (!writerInstance) return;
    setCompleted(false);
    mistakesRef.current = 0;
    writerInstance.quiz({
      onComplete: () => {
        setCompleted(true);
        playRef.current("correct");
        onCompleteRef.current?.({ mistakes: mistakesRef.current });
      },
      onMistake: () => {
        playRef.current("wrong");
        mistakesRef.current += 1;
        setMistakes(mistakesRef.current);
        onMistakeRef.current?.();
      },
    });
  }, []);

  useEffect(() => {
    let active = true;
    const container = boxRef.current;
    if (!container) return;

    container.innerHTML = "";
    const colors = getColors();

    const writer = HanziWriter.create(container, character, {
      width: size,
      height: size,
      padding: 15,
      showOutline: initialOutlineRef.current,
      strokeColor: colors.strokeColor,
      outlineColor: colors.outlineColor,
      drawingColor: colors.drawingColor,
      drawingWidth: 20,
      strokeAnimationSpeed: 1.5,
      delayBetweenStrokes: 200,
      leniency: 1.7,
      charDataLoader: (c, onLoad, onError) => {
        fetch(strokeJsonUrl(c))
          .then((res) => {
            if (!res.ok) throw new Error("Data goresan tidak ditemukan");
            return res.json();
          })
          .then((data) => {
            onLoad(data);
            if (active) setReady(true);
          })
          .catch((err) => {
            if (active) {
              setError(true);
              setReady(true);
            }
            onError?.(err);
          });
      },
    });
    writerRef.current = writer;
    startQuiz(writer);

    const observer = new MutationObserver(() => {
      if (writerRef.current) {
        const nextColors = getColors();
        try {
          writerRef.current.updateColor("outlineColor", nextColors.outlineColor);
          writerRef.current.updateColor("drawingColor", nextColors.drawingColor);
        } catch {
          // ignore
        }
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      active = false;
      observer.disconnect();
      container.innerHTML = "";
    };
  }, [character, size, startQuiz]);

  const loading = !ready && !error;

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border-2 border-(--color-border) bg-(--color-surface)",
          loading && "flex items-center justify-center",
        )}
        style={{ width: size, height: size }}
      >
        {/* Traditional Kanji practice grid */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full stroke-(--color-border)/40"
          viewBox="0 0 100 100"
        >
          <rect
            x="0.5"
            y="0.5"
            width="99"
            height="99"
            fill="none"
            strokeWidth="1"
            className="stroke-(--color-border)"
          />
          <line x1="50" y1="0" x2="50" y2="100" strokeWidth="0.75" strokeDasharray="3" />
          <line x1="0" y1="50" x2="100" y2="50" strokeWidth="0.75" strokeDasharray="3" />
          <line x1="0" y1="0" x2="100" y2="100" strokeWidth="0.5" strokeDasharray="3" />
          <line x1="100" y1="0" x2="0" y2="100" strokeWidth="0.5" strokeDasharray="3" />
        </svg>

        <div ref={boxRef} className="absolute inset-0 cursor-crosshair touch-none" />

        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-(--color-surface)/80 text-sm font-semibold text-(--color-muted)">
            <span className="mb-2 h-6 w-6 animate-spin rounded-full border-2 border-(--color-primary) border-t-transparent" />
            Memuat goresan…
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-(--color-surface) p-4 text-center text-xs font-semibold text-(--color-danger)">
            <Icon name="close" className="mb-1 text-3xl" />
            Data goresan untuk karakter &ldquo;{character}&rdquo; tidak tersedia.
          </div>
        )}

        {completed && (
          <div className="animate-pop absolute inset-0 z-10 flex flex-col items-center justify-center bg-(--color-success-soft)/90 p-4 text-center">
            <span className="mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-(--color-green) text-2xl text-white shadow-[0_3px_0_0_var(--color-green-edge)]">
              <Icon name="check" />
            </span>
            <p className="text-sm font-extrabold text-(--color-success-text)">Selesai!</p>
            {mistakes > 0 ? (
              <p className="text-xs font-semibold text-(--color-muted)">
                {mistakes} kesalahan
              </p>
            ) : (
              <p className="text-xs font-extrabold text-(--color-success-text)">
                Sempurna (0 salah)
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            const w = writerRef.current;
            if (!w) return;
            setCompleted(false);
            setMistakes(0);
            w.cancelQuiz();
            w.animateCharacter({
              onComplete: () => startQuiz(w),
            });
          }}
          disabled={loading || error}
          className="flex h-11 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-(--color-border) bg-(--color-surface) px-4 text-sm font-extrabold transition-all hover:bg-(--color-soft) active:translate-y-px disabled:opacity-50"
        >
          <Icon name="play" className="text-base" />
          Animasi
        </button>

        <button
          type="button"
          onClick={() => {
            const w = writerRef.current;
            if (!w) return;
            const next = !showOutline;
            setShowOutline(next);
            if (next) w.showOutline();
            else w.hideOutline();
          }}
          disabled={loading || error}
          className={cn(
            "flex h-11 cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-4 text-sm font-extrabold transition-all active:translate-y-px disabled:opacity-50",
            showOutline
              ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
              : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft)",
          )}
        >
          <Icon name="info" className="text-base" />
          Panduan
        </button>

        <button
          type="button"
          onClick={() => {
            if (!writerRef.current) return;
            setMistakes(0);
            startQuiz(writerRef.current);
          }}
          disabled={loading || error}
          className="flex h-11 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-(--color-border) bg-(--color-surface) px-4 text-sm font-extrabold transition-all hover:bg-(--color-soft) active:translate-y-px disabled:opacity-50"
        >
          <Icon name="restart" className="text-base" />
          Ulangi
        </button>
      </div>
    </div>
  );
}
