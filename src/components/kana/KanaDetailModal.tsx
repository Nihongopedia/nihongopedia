"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { KanjiWriterPractice } from "@/components/writer/KanjiWriterPractice";
import { KanjiWriterView } from "@/components/writer/KanjiWriterView";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import type { KanaEntry } from "@/lib/kana";

const emptySubscribe = () => () => {};

interface KanaDetailModalProps {
  entry: KanaEntry;
  mastered: boolean;
  onToggleMastered: () => void;
  onMarkMastered: () => void;
  onJumpToPair: (pairChar: string, targetScript: "hiragana" | "katakana") => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  indexLabel: string;
}

export function KanaDetailModal({
  entry,
  mastered,
  onToggleMastered,
  onMarkMastered,
  onJumpToPair,
  onClose,
  onPrev,
  onNext,
  indexLabel,
}: KanaDetailModalProps) {
  const { speak, speaking } = useSpeech();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [writingMode, setWritingMode] = useState(false);
  const [charIdx, setCharIdx] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const chars = Array.from(entry.kana);
  const safeCharIdx = Math.min(charIdx, Math.max(0, chars.length - 1));
  const otherScript = entry.script === "hiragana" ? "katakana" : "hiragana";

  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (writingMode) setWritingMode(false);
        else onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
      prevFocused?.focus?.();
    };
  }, [onClose, onPrev, onNext, writingMode]);

  if (!mounted) return null;

  const isHira = entry.script === "hiragana";
  const categoryLabel =
    entry.category === "basic"
      ? "Dasar"
      : entry.category === "dakuten"
        ? "Dakuten"
        : "Yōon";

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail huruf ${entry.kana} (${entry.romaji})`}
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
                aria-label="Kembali ke detail huruf"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
              >
                <Icon name="back" />
              </button>
              <span className="font-extrabold text-(--color-text)">
                Latihan Menulis{" "}
                <span lang="ja" className="font-kanji text-(--color-primary-text)">
                  {entry.kana}
                </span>
              </span>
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
              <div className="mb-3 flex justify-center gap-2">
                {chars.map((ch, i) => (
                  <button
                    key={`${entry.id}-char-${i}`}
                    type="button"
                    onClick={() => setCharIdx(i)}
                    lang="ja"
                    className={cn(
                      "font-kanji h-11 w-11 cursor-pointer rounded-xl border-2 text-xl font-extrabold transition-all active:translate-y-px",
                      safeCharIdx === i
                        ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                        : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft)",
                    )}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-center py-2">
              <KanjiWriterPractice
                key={`${entry.id}-${safeCharIdx}`}
                character={chars[safeCharIdx]}
                onComplete={() => {
                  if (safeCharIdx === chars.length - 1) {
                    onMarkMastered();
                  }
                }}
              />
            </div>

            <div className="mt-3 text-center">
              <p className="text-xl font-extrabold text-(--color-primary-text)">
                {entry.romaji}
              </p>
              {entry.mnemonicId && (
                <p className="mt-1 text-xs font-semibold text-(--color-muted)">
                  {entry.mnemonicId}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div>
            {/* Top Badges + Close */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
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
                <span className="rounded-full bg-(--color-soft) px-2.5 py-1 text-xs font-bold text-(--color-muted)">
                  {categoryLabel}
                </span>
                {mastered && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-(--color-green-soft) px-2.5 py-1 text-xs font-extrabold text-(--color-green-text)">
                    <Icon name="check" className="text-sm" />
                    Hafal
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
              >
                <Icon name="close" />
              </button>
            </div>

            {/* Stroke Character + Romaji */}
            <div className="flex flex-col items-center py-1 text-center">
              <div className="flex min-h-[126px] items-center justify-center">
                <KanjiWriterView
                  characters={entry.kana}
                  size={chars.length === 1 ? 120 : 96}
                />
              </div>

              <p className="mt-1 text-3xl font-extrabold tracking-wide text-(--color-primary-text)">
                {entry.romaji}
              </p>

              {/* Quick Actions */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => speak(entry.kana)}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3.5 text-sm font-extrabold transition-all active:translate-y-px",
                    speaking
                      ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                      : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-soft)",
                  )}
                >
                  <Icon name="volume" className={cn("text-lg", speaking && "animate-pulse")} />
                  Dengar
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCharIdx(0);
                    setWritingMode(true);
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-(--color-primary) bg-(--color-primary-soft) px-3.5 text-sm font-extrabold text-(--color-primary-text) transition-all hover:brightness-95 active:translate-y-px"
                >
                  <Icon name="pencil" className="text-lg" />
                  Latihan Tulis
                </button>

                <button
                  type="button"
                  onClick={onToggleMastered}
                  aria-pressed={mastered}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3.5 text-sm font-extrabold transition-all active:translate-y-px",
                    mastered
                      ? "border-(--color-green) bg-(--color-green-soft) text-(--color-green-text)"
                      : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft) hover:text-(--color-text)",
                  )}
                >
                  <Icon name="check" className="text-lg" />
                  {mastered ? "Sudah Hafal" : "Tandai Hafal"}
                </button>
              </div>
            </div>

            {/* Pair Switcher: Hiragana <-> Katakana */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-(--color-border) bg-(--color-soft) px-4 py-2.5">
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-(--color-muted)">
                  Pasangan {isHira ? "Katakana" : "Hiragana"}
                </p>
                <p className="mt-0.5 text-sm font-bold text-(--color-text)">
                  Bunyi sama (<span className="font-extrabold">{entry.romaji}</span>)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToPair(entry.pair, otherScript)}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-sm font-extrabold transition-all active:translate-y-px",
                  isHira
                    ? "border-(--color-blue) bg-(--color-blue-soft) text-(--color-blue-text)"
                    : "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)",
                )}
              >
                <span lang="ja" className="font-kanji text-xl leading-none">
                  {entry.pair}
                </span>
                <span>Buka</span>
                <Icon name="arrow-right" className="text-sm" />
              </button>
            </div>

            {/* Pronunciation & Mnemonic Tips */}
            <div className="mt-3 space-y-2.5">
              {entry.tipId && (
                <div className="rounded-2xl bg-(--color-soft) p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-(--color-muted)">
                    Cara Baca
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed text-(--color-text)">
                    {entry.tipId}
                  </p>
                </div>
              )}

              {entry.mnemonicId && (
                <div className="rounded-2xl border border-(--color-gold)/40 bg-(--color-gold)/10 p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-(--color-text)">
                    Trik Mengingat Bentuk
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed text-(--color-text)">
                    {entry.mnemonicId}
                  </p>
                </div>
              )}

              {entry.example && (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-(--color-soft) p-3.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-(--color-muted)">
                      Contoh Kata
                    </p>
                    <p className="mt-1 flex flex-wrap items-baseline gap-2">
                      <span lang="ja" className="font-kanji text-lg font-extrabold text-(--color-text)">
                        {entry.example.word}
                      </span>
                      <span className="text-sm font-bold text-(--color-primary-text)">
                        {entry.example.romaji}
                      </span>
                    </p>
                    <p className="text-xs font-semibold text-(--color-muted)">
                      Artinya: {entry.example.meaning}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speak(entry.example!.word)}
                    aria-label={`Dengarkan contoh kata ${entry.example.word}`}
                    className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border-2 border-(--color-border) bg-(--color-surface) text-lg text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
                  >
                    <Icon name="volume" />
                  </button>
                </div>
              )}
            </div>

            {/* Footer Prev / Next */}
            <div className="mt-5 flex items-center justify-between gap-2 border-t-2 border-(--color-border) pt-4">
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-sm font-extrabold text-(--color-text) transition-colors hover:bg-(--color-soft)"
              >
                <Icon name="arrow-left" className="text-base" />
                Sebelumnya
              </button>
              <span className="text-xs font-extrabold text-(--color-muted)">
                {indexLabel}
              </span>
              <button
                type="button"
                onClick={onNext}
                className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-sm font-extrabold text-(--color-text) transition-colors hover:bg-(--color-soft)"
              >
                Berikutnya
                <Icon name="arrow-right" className="text-base" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
