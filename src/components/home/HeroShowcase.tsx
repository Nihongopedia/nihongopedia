"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { HeroUsagi } from "@/components/mascot/UsagiMascot";
import { Icon } from "@/components/ui/Icon";
import { usePwa } from "@/context/PwaContext";
import { useSettings } from "@/context/SettingsContext";
import { useSpeech } from "@/hooks/useSpeech";
import { useUserProfile } from "@/lib/profileStore";

const DAILY_WORDS = [
  { kanji: "学", furigana: "がく", romaji: "gaku", meaning: "Belajar / Ilmu", jlpt: "JLPT N5" },
  { kanji: "友", furigana: "とも", romaji: "tomo", meaning: "Teman / Sahabat", jlpt: "JLPT N5" },
  { kanji: "心", furigana: "こころ", romaji: "kokoro", meaning: "Hati / Jiwa", jlpt: "JLPT N4" },
  { kanji: "生", furigana: "せい", romaji: "sei", meaning: "Kehidupan", jlpt: "JLPT N5" },
  { kanji: "夢", furigana: "ゆめ", romaji: "yume", meaning: "Mimpi / Impian", jlpt: "JLPT N3" },
  { kanji: "愛", furigana: "あい", romaji: "ai", meaning: "Cinta / Kasih", jlpt: "JLPT N3" },
] as const;

const emptySubscribe = () => () => {};
const getTodayWordIndex = () => new Date().getDate() % DAILY_WORDS.length;
const getServerWordIndex = () => 0;

export function HeroShowcase() {
  const { readingMode } = useSettings();
  const { speak, speaking } = useSpeech();
  const { profile } = useUserProfile();
  const { canInstall, promptInstall } = usePwa();
  const baseIndex = useSyncExternalStore(
    emptySubscribe,
    getTodayWordIndex,
    getServerWordIndex,
  );
  const [offset, setOffset] = useState(0);

  const current = DAILY_WORDS[(baseIndex + offset) % DAILY_WORDS.length];
  const reading = readingMode === "romaji" ? current.romaji : current.furigana;

  const cycleWord = () => setOffset((o) => (o + 1) % DAILY_WORDS.length);

  return (
    <section className="relative mb-10 flex flex-col items-center justify-between gap-10 lg:flex-row lg:items-center lg:gap-12">
      <div className="flex-1 text-center lg:text-left">
        <div className="inline-flex items-center gap-2 rounded-full border border-(--color-border) bg-(--color-surface) px-3.5 py-1.5 shadow-sm">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--color-green) opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-(--color-green)" />
          </span>
          <span className="text-xs font-extrabold uppercase tracking-wider text-(--color-text)">
            {profile.name
              ? `Halo, ${profile.name} · Hiragana, Katakana & JLPT N5-N1`
              : "Hiragana, Katakana & JLPT N5-N1"}
          </span>
        </div>

        <h1 className="mt-5 text-4xl font-black leading-[1.12] tracking-tight text-(--color-text) sm:text-5xl lg:text-6xl">
          Belajar Jepang Jadi{" "}
          <span className="relative inline-block text-(--color-primary-text)">
            Lebih Seru!
            <svg
              className="absolute -bottom-2 left-0 w-full text-(--color-primary) opacity-35"
              viewBox="0 0 240 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3 9C60 3 180 3 237 9"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base font-medium leading-relaxed text-(--color-muted) sm:text-lg lg:mx-0">
          Mulai dari nol dengan Hiragana dan Katakana hingga kuasai Kanji serta kosakata JLPT
          N5 sampai N1. Lengkap dengan latihan menulis, ujian pendengaran, review SRS, dan kamus
          interaktif yang 100% bisa offline.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 lg:justify-start">
          <Link
            href="/kana"
            className="inline-flex items-center gap-2.5 rounded-2xl bg-(--color-primary) px-7 py-4 text-base font-black text-white shadow-[0_5px_0_0_var(--color-primary-edge)] transition-all hover:brightness-105 active:translate-y-1 active:shadow-[0_1px_0_0_var(--color-primary-edge)]"
          >
            <span>Mulai dari Nol (Kana)</span>
            <Icon name="arrow-right" className="text-lg" />
          </Link>
          <Link
            href="/dictionary"
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-(--color-border) bg-(--color-surface) px-6 py-4 text-base font-black text-(--color-text) shadow-[0_5px_0_0_var(--color-border)] transition-all hover:border-(--color-primary) hover:text-(--color-primary-text) active:translate-y-1 active:shadow-[0_1px_0_0_var(--color-border)]"
          >
            <Icon name="book" className="text-lg" />
            <span>Buka Kamus JLPT</span>
          </Link>
          {canInstall && (
            <button
              type="button"
              onClick={() => {
                void promptInstall();
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border-2 border-(--color-green) bg-(--color-green-soft) px-5 py-4 text-base font-black text-(--color-green-text) shadow-[0_5px_0_0_var(--color-green)] transition-all hover:brightness-98 active:translate-y-1 active:shadow-[0_1px_0_0_var(--color-green)]"
            >
              <Icon name="download" className="text-lg" />
              <span>Pasang PWA</span>
            </button>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-6 text-xs font-extrabold text-(--color-muted) lg:justify-start">
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-(--color-green-soft) text-(--color-green-text)">
              <Icon name="check" className="text-xs" />
            </span>
            <span>6.500+ Kanji &amp; Kosakata</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-(--color-blue-soft) text-(--color-blue-text)">
              <Icon name="check" className="text-xs" />
            </span>
            <span>Dialog Native N5-N3</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-(--color-purple-soft) text-(--color-purple-text)">
              <Icon name="check" className="text-xs" />
            </span>
            <span>Gratis &amp; PWA Offline</span>
          </div>
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center">
        <div className="absolute h-72 w-72 rounded-full bg-(--color-primary-soft) opacity-60 blur-3xl dark:opacity-20" />
        <div className="absolute -right-6 -top-6 h-64 w-64 rounded-full bg-(--color-blue-soft) opacity-40 blur-2xl dark:opacity-20" />
        <div className="relative z-10 flex items-center justify-center">
          <HeroUsagi className="h-64 w-64 sm:h-76 sm:w-76" />
        </div>

        <div className="group relative z-20 -mt-4 flex items-center gap-3 rounded-2xl border-2 border-(--color-border) bg-(--color-surface)/95 px-4 py-2.5 shadow-[0_5px_0_0_var(--color-border)] backdrop-blur-md transition-all hover:border-(--color-primary) hover:shadow-[0_5px_0_0_var(--color-primary)]">
          <button
            type="button"
            onClick={cycleWord}
            title="Klik untuk ganti kata inspirasi"
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-(--color-primary) shadow-[0_2px_0_0_var(--color-primary-edge)]">
              <span lang="ja" className="font-kanji text-2xl font-black text-white">
                {current.kanji}
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black tracking-wide text-(--color-primary-text)">
                  今日の一字 · Kata Hari Ini
                </span>
                <span className="rounded bg-(--color-soft) px-1.5 py-0.5 text-[10px] font-bold text-(--color-muted)">
                  {current.jlpt}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  lang={readingMode === "furigana" ? "ja" : undefined}
                  className={
                    readingMode === "furigana"
                      ? "font-kanji text-base font-black text-(--color-text)"
                      : "text-base font-black text-(--color-text)"
                  }
                >
                  {reading}
                </span>
                <span className="text-xs font-semibold text-(--color-muted)">
                  · {current.meaning}
                </span>
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => speak(current.furigana)}
            aria-label={`Dengarkan pengucapan ${current.kanji}`}
            className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-(--color-border) bg-(--color-soft) text-base text-(--color-text) transition-all hover:border-(--color-primary) hover:text-(--color-primary-text) active:scale-95 ${
              speaking ? "animate-pulse text-(--color-primary-text)" : ""
            }`}
          >
            <Icon name="volume" />
          </button>
        </div>
      </div>
    </section>
  );
}
