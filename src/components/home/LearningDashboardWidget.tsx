"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useKanaProgress } from "@/components/kana/useKanaProgress";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { JLPT_LEVELS, levelLabel } from "@/lib/jlpt";
import { HIRAGANA_LIST, KATAKANA_LIST } from "@/lib/kana";
import { LEVEL_TOTALS, useLearningProgress } from "@/lib/learningStore";
import { useUserProfile } from "@/lib/profileStore";

export function LearningDashboardWidget() {
  const { profile } = useUserProfile();
  const { masteredIds: kanaMastered } = useKanaProgress();
  const { streakStats, levelMastered, totalMasteredWords, dueWordIds, mistakeWordIds } =
    useLearningProgress();

  const hiraBasic = useMemo(
    () => HIRAGANA_LIST.filter((e) => e.category === "basic" && kanaMastered.has(e.id)).length,
    [kanaMastered],
  );
  const kataBasic = useMemo(
    () => KATAKANA_LIST.filter((e) => e.category === "basic" && kanaMastered.has(e.id)).length,
    [kanaMastered],
  );

  const hasAnyProgress =
    streakStats.totalDays > 0 ||
    totalMasteredWords > 0 ||
    kanaMastered.size > 0 ||
    dueWordIds.length > 0;

  if (!hasAnyProgress) {
    return (
      <section
        aria-label="Panduan mulai belajar"
        className="mb-10 flex flex-col items-start justify-between gap-4 rounded-3xl border-2 border-(--color-primary)/35 bg-(--color-surface) p-5 shadow-[0_5px_0_0_var(--color-border)] sm:flex-row sm:items-center sm:p-6"
      >
        <div className="flex items-start gap-3.5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-(--color-primary-soft) text-2xl text-(--color-primary-text)">
            <Icon name="flame" />
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-primary-text)">
              Jalur Pemula Nol
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-(--color-text)">
              {profile.name
                ? `Yuk mulai sesi pertamamu, ${profile.name}!`
                : "Belum bisa baca huruf Jepang sama sekali?"}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-(--color-muted)">
              Mulai dari Hiragana dan Katakana dulu sebelum masuk ke JLPT N5. Setiap sesi otomatis mencatat streak harian dan progres belajarmu.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href="/kana?script=hiragana"
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-(--color-primary) px-4 text-sm font-extrabold text-white shadow-[0_3px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-px"
          >
            <span lang="ja" className="font-kanji text-base">
              あ
            </span>
            <span>Mulai Hiragana</span>
          </Link>
          <Link
            href="/kana?script=katakana"
            className="inline-flex h-11 items-center gap-2 rounded-2xl border-2 border-(--color-blue) bg-(--color-blue-soft) px-4 text-sm font-extrabold text-(--color-blue-text) transition-transform active:translate-y-px"
          >
            <span lang="ja" className="font-kanji text-base">
              ア
            </span>
            <span>Mulai Katakana</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Ringkasan progres belajar"
      className="mb-10 grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* 1. Daily Streak */}
      <div className="flex items-center justify-between gap-4 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_5px_0_0_var(--color-border)]">
        <div className="flex items-center gap-3.5">
          <span
            className={cn(
              "grid h-13 w-13 shrink-0 place-items-center rounded-2xl text-2xl",
              streakStats.activeToday
                ? "bg-(--color-primary) text-white shadow-[0_3px_0_0_var(--color-primary-edge)]"
                : "bg-(--color-soft) text-(--color-muted)",
            )}
          >
            <Icon name="flame" />
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
              Streak Harian
            </p>
            <p className="text-2xl font-black leading-tight text-(--color-text)">
              {streakStats.currentStreak} Hari
            </p>
            <p className="mt-0.5 text-xs font-semibold text-(--color-muted)">
              {streakStats.activeToday
                ? `${streakStats.todayCount} aktivitas hari ini · Rekor ${streakStats.bestStreak} hari`
                : `Rekor terbaik ${streakStats.bestStreak} hari · Latihan hari ini agar berlanjut`}
            </p>
          </div>
        </div>
      </div>

      {/* 2. SRS Review & Sering Salah */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_5px_0_0_var(--color-border)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
              Jadwal Review SRS
            </p>
            <p className="mt-0.5 text-lg font-black text-(--color-text)">
              {dueWordIds.length} Jatuh Tempo · {mistakeWordIds.length} Sering Salah
            </p>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-(--color-purple-soft) text-xl text-(--color-purple-text)">
            <Icon name="layers" />
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/flashcards?source=srs"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-extrabold transition-all",
              dueWordIds.length > 0
                ? "bg-(--color-primary) text-white shadow-[0_2px_0_0_var(--color-primary-edge)]"
                : "border border-(--color-border) bg-(--color-soft) text-(--color-muted)",
            )}
          >
            <span>Review SRS</span>
            <Icon name="arrow-right" className="text-xs" />
          </Link>
          <Link
            href="/flashcards?source=mistakes"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-(--color-border) bg-(--color-soft) px-3 text-xs font-extrabold text-(--color-text) transition-colors hover:border-(--color-primary)"
          >
            <span>Deck Sering Salah</span>
          </Link>
        </div>
      </div>

      {/* 3. Level Progress */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_5px_0_0_var(--color-border)]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
            Progres Penguasaan
          </p>
          <Link
            href="/kana"
            className="text-xs font-extrabold text-(--color-primary-text) hover:underline"
          >
            Kana: {hiraBasic + kataBasic}/92
          </Link>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {JLPT_LEVELS.map((lv) => {
            const done = levelMastered[lv];
            const total = LEVEL_TOTALS[lv];
            const pct = Math.min(100, Math.round((done / total) * 100));
            return (
              <Link
                key={lv}
                href={`/dictionary?level=${lv}`}
                title={`${levelLabel(lv)}: ${done} dari ${total} kata dikuasai`}
                className="flex flex-col rounded-xl border border-(--color-border) bg-(--color-soft) px-2 py-1.5 text-center transition-colors hover:border-(--color-primary)"
              >
                <span className="text-[11px] font-black text-(--color-text)">
                  {levelLabel(lv)}
                </span>
                <span className="text-[10px] font-bold text-(--color-muted)">
                  {done}
                </span>
                <span className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-(--color-border)">
                  <span
                    className="block h-full rounded-full bg-(--color-green)"
                    style={{ width: `${pct}%` }}
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
