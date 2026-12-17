"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { MascotTip } from "@/components/mascot/UsagiMascot";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import { useUserProfile } from "@/lib/profileStore";
import {
  ALL_KANA_LIST,
  getKanaList,
  HIRAGANA_LIST,
  KANA_LOOKALIKES,
  KANA_ROWS,
  KATAKANA_LIST,
  type KanaCategory,
  type KanaEntry,
  type KanaScript,
} from "@/lib/kana";
import { KanaDetailModal } from "./KanaDetailModal";
import { KanaQuizMode } from "./KanaQuizMode";
import { KanaWritingDrill } from "./KanaWritingDrill";
import { useKanaProgress } from "./useKanaProgress";

type MainTab = "chart" | "write" | "quiz";

const VOWEL_COLS = ["a", "i", "u", "e", "o"] as const;
const YOON_COLS = [
  { col: 0, label: "ya" },
  { col: 2, label: "yu" },
  { col: 4, label: "yo" },
] as const;

export function KanaClient() {
  const searchParams = useSearchParams();
  const { speak } = useSpeech();
  const { profile } = useUserProfile();
  const { masteredIds, has, toggle, markMastered, resetScript } = useKanaProgress();

  const initialScriptParam = searchParams.get("script");
  const initialTabParam = searchParams.get("tab");

  const [tab, setTab] = useState<MainTab>(() =>
    initialTabParam === "write" || initialTabParam === "quiz" ? initialTabParam : "chart",
  );
  const [script, setScript] = useState<KanaScript>(() =>
    initialScriptParam === "katakana" ? "katakana" : "hiragana",
  );
  const [category, setCategory] = useState<KanaCategory>("basic");
  const [showPairHint, setShowPairHint] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [quizPresetRows, setQuizPresetRows] = useState<string[] | undefined>(undefined);
  const [quizPresetKey, setQuizPresetKey] = useState(0);
  const [writePresetKey, setWritePresetKey] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const hiraBasicMastered = useMemo(
    () => HIRAGANA_LIST.filter((e) => e.category === "basic" && masteredIds.has(e.id)).length,
    [masteredIds],
  );
  const kataBasicMastered = useMemo(
    () => KATAKANA_LIST.filter((e) => e.category === "basic" && masteredIds.has(e.id)).length,
    [masteredIds],
  );

  const entries = useMemo(() => getKanaList(script, category), [script, category]);
  const rows = useMemo(
    () => KANA_ROWS.filter((row) => row.category === category),
    [category],
  );

  const entriesByRow = useMemo(() => {
    const map = new Map<string, Map<number, KanaEntry>>();
    for (const item of entries) {
      let rowMap = map.get(item.row);
      if (!rowMap) {
        rowMap = new Map<number, KanaEntry>();
        map.set(item.row, rowMap);
      }
      rowMap.set(item.col, item);
    }
    return map;
  }, [entries]);

  const currentMasteredCount = useMemo(
    () => entries.filter((e) => masteredIds.has(e.id)).length,
    [entries, masteredIds],
  );
  const progressPct =
    entries.length > 0 ? Math.round((currentMasteredCount / entries.length) * 100) : 0;

  const activeEntry = useMemo(
    () => (activeId ? ALL_KANA_LIST.find((e) => e.id === activeId) ?? null : null),
    [activeId],
  );

  const activeNavList = useMemo(() => {
    if (!activeEntry) return entries;
    return getKanaList(activeEntry.script, activeEntry.category);
  }, [activeEntry, entries]);

  const activeIndex = activeEntry
    ? activeNavList.findIndex((e) => e.id === activeEntry.id)
    : -1;

  const openEntry = (entry: KanaEntry) => {
    speak(entry.kana);
    setActiveId(entry.id);
  };

  const handlePrev = () => {
    if (activeIndex < 0 || activeNavList.length === 0) return;
    const prevIdx = (activeIndex - 1 + activeNavList.length) % activeNavList.length;
    setActiveId(activeNavList[prevIdx].id);
  };

  const handleNext = () => {
    if (activeIndex < 0 || activeNavList.length === 0) return;
    const nextIdx = (activeIndex + 1) % activeNavList.length;
    setActiveId(activeNavList[nextIdx].id);
  };

  const handleJumpToPair = (pairChar: string, targetScript: KanaScript) => {
    const match = getKanaList(targetScript, "all").find((e) => e.kana === pairChar);
    if (!match) return;
    setScript(targetScript);
    setCategory(match.category);
    setActiveId(match.id);
    speak(match.kana);
  };

  const launchRowQuiz = (rowKey: string) => {
    setQuizPresetRows([rowKey]);
    setQuizPresetKey((k) => k + 1);
    setTab("quiz");
  };

  const launchCategoryQuiz = () => {
    setQuizPresetRows(undefined);
    setQuizPresetKey((k) => k + 1);
    setTab("quiz");
  };

  const launchCategoryWrite = () => {
    setWritePresetKey((k) => k + 1);
    setTab("write");
  };

  const lookalikes = useMemo(
    () => KANA_LOOKALIKES.filter((g) => g.script === script),
    [script],
  );

  const isHira = script === "hiragana";

  return (
    <div className="space-y-6 pb-8">
      {/* Intro Mascot */}
      <MascotTip mood="happy">
        {profile.name ? (
          <>
            Halo <strong>{profile.name}</strong>! Pilih{" "}
            <strong className="text-(--color-primary-text)">Hiragana</strong> atau{" "}
            <strong className="text-(--color-blue-text)">Katakana</strong> di bawah, klik huruf
            untuk dengar pelafalan dan latihan goresannya.
          </>
        ) : (
          <>
            Baru mulai belajar bahasa Jepang dari nol? Pilih{" "}
            <strong className="text-(--color-primary-text)">Hiragana</strong> atau{" "}
            <strong className="text-(--color-blue-text)">Katakana</strong> di bawah, klik huruf
            untuk dengar pelafalan dan latihan goresannya.
          </>
        )}
      </MascotTip>

      {/* Dual-Script Progress Overview (Hiragana & Katakana side-by-side) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setScript("hiragana");
            setConfirmReset(false);
          }}
          className={cn(
            "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all",
            isHira
              ? "border-(--color-primary) bg-(--color-primary-soft)/70 shadow-[0_4px_0_0_var(--color-primary)]"
              : "border-(--color-border) bg-(--color-surface) hover:bg-(--color-soft)",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              lang="ja"
              className="font-kanji grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-(--color-primary) text-2xl font-black text-white shadow-[0_3px_0_0_var(--color-primary-edge)]"
            >
              あ
            </span>
            <div>
              <p className="text-sm font-extrabold text-(--color-text)">Hiragana (ひらがな)</p>
              <p className="text-xs font-semibold text-(--color-muted)">
                Kata asli Jepang &amp; tata bahasa
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-base font-extrabold text-(--color-primary-text)">
              {hiraBasicMastered}/46
            </p>
            <p className="text-[11px] font-bold text-(--color-muted)">dasar hafal</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setScript("katakana");
            setConfirmReset(false);
          }}
          className={cn(
            "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all",
            !isHira
              ? "border-(--color-blue) bg-(--color-blue-soft)/70 shadow-[0_4px_0_0_var(--color-blue)]"
              : "border-(--color-border) bg-(--color-surface) hover:bg-(--color-soft)",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              lang="ja"
              className="font-kanji grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-(--color-blue) text-2xl font-black text-white shadow-[0_3px_0_0_var(--color-blue-edge)]"
            >
              ア
            </span>
            <div>
              <p className="text-sm font-extrabold text-(--color-text)">Katakana (カタカナ)</p>
              <p className="text-xs font-semibold text-(--color-muted)">
                Kata serapan asing &amp; nama luar
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-base font-extrabold text-(--color-blue-text)">
              {kataBasicMastered}/46
            </p>
            <p className="text-[11px] font-bold text-(--color-muted)">dasar hafal</p>
          </div>
        </button>
      </div>

      {/* Main 3-Mode Tab Bar */}
      <div
        role="tablist"
        aria-label="Mode belajar Kana"
        className="grid grid-cols-3 gap-2 rounded-2xl border-2 border-(--color-border) bg-(--color-surface) p-1.5"
      >
        {(
          [
            { id: "chart", label: "Tabel & Belajar", icon: "book" },
            { id: "write", label: "Latihan Menulis", icon: "pencil" },
            { id: "quiz", label: "Kuis Kana", icon: "target" },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                "flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-extrabold transition-all sm:text-sm",
                active
                  ? "bg-(--color-primary) text-white shadow-[0_3px_0_0_var(--color-primary-edge)]"
                  : "text-(--color-muted) hover:bg-(--color-soft) hover:text-(--color-text)",
              )}
            >
              <Icon name={item.icon} className="text-base" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: CHART & LEARN */}
      {tab === "chart" && (
        <div className="space-y-5">
          {/* Controls Card */}
          <div className="space-y-4 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Pill
                  selected={category === "basic"}
                  onClick={() => setCategory("basic")}
                  className="h-10 px-4 text-sm"
                >
                  Dasar (46)
                </Pill>
                <Pill
                  selected={category === "dakuten"}
                  onClick={() => setCategory("dakuten")}
                  className="h-10 px-4 text-sm"
                >
                  Dakuten (25)
                </Pill>
                <Pill
                  selected={category === "yoon"}
                  onClick={() => setCategory("yoon")}
                  className="h-10 px-4 text-sm"
                >
                  Gabungan Yōon (33)
                </Pill>
              </div>

              <button
                type="button"
                aria-pressed={showPairHint}
                onClick={() => setShowPairHint((v) => !v)}
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-extrabold transition-all",
                  showPairHint
                    ? "border-(--color-blue) bg-(--color-blue-soft) text-(--color-blue-text)"
                    : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:bg-(--color-soft) hover:text-(--color-text)",
                )}
              >
                <Icon name={showPairHint ? "eye" : "eye-closed"} className="text-base" />
                Pasangan {isHira ? "Katakana" : "Hiragana"}
              </button>
            </div>

            {/* Mastery bar + Quick actions */}
            <div className="flex flex-col gap-3 rounded-2xl bg-(--color-soft) p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
                  <span className="text-(--color-text)">
                    Progres {isHira ? "Hiragana" : "Katakana"}{" "}
                    {category === "basic" ? "Dasar" : category === "dakuten" ? "Dakuten" : "Yōon"}
                  </span>
                  <span className={isHira ? "text-(--color-primary-text)" : "text-(--color-blue-text)"}>
                    {currentMasteredCount}/{entries.length} ({progressPct}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-(--color-border)/60">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      isHira ? "bg-(--color-primary)" : "bg-(--color-blue)",
                    )}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={launchCategoryWrite}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-xs font-extrabold text-(--color-text) transition-colors hover:border-(--color-primary)"
                >
                  <Icon name="pencil" className="text-sm" />
                  Latih Menulis
                </button>
                <button
                  type="button"
                  onClick={launchCategoryQuiz}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-(--color-primary) px-3.5 text-xs font-extrabold text-white shadow-[0_2px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-px"
                >
                  <Icon name="target" className="text-sm" />
                  Kuis Kategori Ini
                </button>
              </div>
            </div>
          </div>

          {/* Gojuon / Dakuten / Yoon Grid */}
          <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-3.5 shadow-[0_6px_0_0_var(--color-border)] sm:p-5">
            {/* Column Headers */}
            {category === "yoon" ? (
              <div className="mb-2 grid grid-cols-[54px_repeat(3,minmax(0,1fr))] items-center gap-2 text-center sm:grid-cols-[72px_repeat(3,minmax(0,1fr))]">
                <span className="text-[11px] font-extrabold uppercase text-(--color-muted)">Baris</span>
                {YOON_COLS.map((c) => (
                  <span key={c.label} className="text-xs font-extrabold uppercase text-(--color-muted)">
                    {c.label}
                  </span>
                ))}
              </div>
            ) : (
              <div className="mb-2 grid grid-cols-[44px_repeat(5,minmax(0,1fr))] items-center gap-1.5 text-center sm:grid-cols-[64px_repeat(5,minmax(0,1fr))] sm:gap-2">
                <span className="text-[11px] font-extrabold uppercase text-(--color-muted)">Baris</span>
                {VOWEL_COLS.map((v) => (
                  <span key={v} className="text-xs font-extrabold uppercase text-(--color-muted)">
                    {v}
                  </span>
                ))}
              </div>
            )}

            {/* Rows */}
            <div className="space-y-2">
              {rows.map((row) => {
                const rowMap = entriesByRow.get(row.key);
                const colIndexes = category === "yoon" ? [0, 2, 4] : [0, 1, 2, 3, 4];
                const rowLabel = isHira ? row.labelHira : row.labelKata;

                return (
                  <div
                    key={row.key}
                    className={cn(
                      "grid items-center",
                      category === "yoon"
                        ? "grid-cols-[54px_repeat(3,minmax(0,1fr))] gap-2 sm:grid-cols-[72px_repeat(3,minmax(0,1fr))]"
                        : "grid-cols-[44px_repeat(5,minmax(0,1fr))] gap-1.5 sm:grid-cols-[64px_repeat(5,minmax(0,1fr))] sm:gap-2",
                    )}
                  >
                    {/* Row Label + Quick Row Quiz on Basic */}
                    <div className="flex flex-col items-center justify-center gap-1 text-center">
                      <span lang="ja" className="font-kanji text-xs font-extrabold text-(--color-muted) sm:text-sm">
                        {rowLabel}
                      </span>
                      {category === "basic" && row.key !== "n" && (
                        <button
                          type="button"
                          onClick={() => launchRowQuiz(row.key)}
                          title={`Kuis baris ${rowLabel}`}
                          className="cursor-pointer rounded-md bg-(--color-soft) px-1.5 py-0.5 text-[10px] font-extrabold text-(--color-muted) transition-colors hover:bg-(--color-primary-soft) hover:text-(--color-primary-text)"
                        >
                          Kuis
                        </button>
                      )}
                    </div>

                    {colIndexes.map((colIdx) => {
                      const entry = rowMap?.get(colIdx);
                      if (!entry) {
                        return (
                          <div
                            key={`${row.key}-empty-${colIdx}`}
                            aria-hidden="true"
                            className="h-17 rounded-2xl border-2 border-dashed border-(--color-border)/40 bg-(--color-soft)/35 sm:h-19"
                          />
                        );
                      }

                      const mastered = has(entry.id);
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => openEntry(entry)}
                          className={cn(
                            "group relative flex h-17 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 transition-all duration-100 active:translate-y-px sm:h-19",
                            mastered
                              ? "border-(--color-green) bg-(--color-green-soft)/65 shadow-[0_3px_0_0_var(--color-green)]"
                              : isHira
                                ? "border-(--color-border) bg-(--color-surface) shadow-[0_3px_0_0_var(--color-border)] hover:border-(--color-primary) hover:bg-(--color-primary-soft)/40"
                                : "border-(--color-border) bg-(--color-surface) shadow-[0_3px_0_0_var(--color-border)] hover:border-(--color-blue) hover:bg-(--color-blue-soft)/40",
                          )}
                        >
                          {mastered && (
                            <span
                              aria-label="Sudah hafal"
                              className="absolute right-1.5 top-1 text-(--color-green-text)"
                            >
                              <Icon name="check" className="text-xs sm:text-sm" />
                            </span>
                          )}
                          {showPairHint && (
                            <span
                              lang="ja"
                              className="font-kanji absolute left-1.5 top-1 text-[10px] font-bold text-(--color-muted) sm:text-xs"
                            >
                              {entry.pair}
                            </span>
                          )}
                          <span
                            lang="ja"
                            className={cn(
                              "font-kanji font-extrabold leading-none text-(--color-text)",
                              category === "yoon" ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl",
                            )}
                          >
                            {entry.kana}
                          </span>
                          <span
                            className={cn(
                              "mt-1 text-xs font-extrabold",
                              mastered
                                ? "text-(--color-green-text)"
                                : isHira
                                  ? "text-(--color-primary-text)"
                                  : "text-(--color-blue-text)",
                            )}
                          >
                            {entry.romaji}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Subtle footer actions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-(--color-border) pt-3.5 text-xs font-semibold text-(--color-muted)">
              <span>Klik huruf mana saja untuk dengar suara, lihat trik hafal, dan latihan menulis.</span>
              {currentMasteredCount > 0 && (
                confirmReset ? (
                  <span className="flex items-center gap-2">
                    <span className="font-bold text-(--color-danger-text)">Reset progres {isHira ? "Hiragana" : "Katakana"}?</span>
                    <button
                      type="button"
                      onClick={() => {
                        resetScript(script);
                        setConfirmReset(false);
                      }}
                      className="cursor-pointer rounded-lg bg-(--color-danger) px-2.5 py-1 font-extrabold text-white"
                    >
                      Ya
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="cursor-pointer rounded-lg border border-(--color-border) px-2.5 py-1 font-bold text-(--color-text)"
                    >
                      Batal
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="cursor-pointer font-extrabold text-(--color-muted) underline hover:text-(--color-danger-text)"
                  >
                    Reset progres {isHira ? "Hiragana" : "Katakana"}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Collapsible Beginner Guide & Lookalikes */}
          <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface)">
            <button
              type="button"
              onClick={() => setShowGuide((g) => !g)}
              aria-expanded={showGuide}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left"
            >
              <div>
                <p className="text-base font-extrabold text-(--color-text)">
                  Panduan Cepat Pemula &amp; Huruf yang Mirip
                </p>
                <p className="text-xs font-semibold text-(--color-muted)">
                  Aturan bunyi ganda, vokal panjang, serta trik membedakan huruf yang sering tertukar.
                </p>
              </div>
              <Icon
                name="arrow-right"
                className={cn(
                  "text-xl text-(--color-muted) transition-transform duration-200",
                  showGuide && "rotate-90",
                )}
              />
            </button>

            {showGuide && (
              <div className="space-y-4 border-t-2 border-(--color-border) p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-(--color-soft) p-3.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-primary-text)">
                      Hiragana vs Katakana
                    </p>
                    <p className="mt-1.5 text-xs font-semibold leading-relaxed text-(--color-text)">
                      Keduanya mewakili 46 bunyi dasar yang persis sama. Hiragana dipakai untuk kata asli Jepang dan partikel, sedangkan Katakana dipakai untuk kata serapan asing dan nama luar negeri.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-(--color-soft) p-3.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-blue-text)">
                      Tsu Kecil (っ / ッ)
                    </p>
                    <p className="mt-1.5 text-xs font-semibold leading-relaxed text-(--color-text)">
                      Huruf kecil <span lang="ja" className="font-kanji font-extrabold">っ</span> atau <span lang="ja" className="font-kanji font-extrabold">ッ</span> menggandakan konsonan berikutnya dengan jeda singkat. Contoh: <span lang="ja" className="font-kanji font-bold">きって</span> (kitte, perangko) dan <span lang="ja" className="font-kanji font-bold">ベッド</span> (beddo).
                    </p>
                  </div>

                  <div className="rounded-2xl bg-(--color-soft) p-3.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-green-text)">
                      Bunyi Vokal Panjang
                    </p>
                    <p className="mt-1.5 text-xs font-semibold leading-relaxed text-(--color-text)">
                      Di Hiragana, vokal dipanjangkan dengan huruf vokal tambahan seperti <span lang="ja" className="font-kanji font-bold">おう</span> atau <span lang="ja" className="font-kanji font-bold">えい</span>. Di Katakana cukup memakai garis panjang <span lang="ja" className="font-kanji font-extrabold">ー</span> seperti <span lang="ja" className="font-kanji font-bold">コーヒー</span> (koohii).
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
                    Huruf {isHira ? "Hiragana" : "Katakana"} yang Sering Tertukar (klik untuk dengar)
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {lookalikes.map((group, gIdx) => (
                      <div
                        key={`${group.script}-${gIdx}`}
                        className="space-y-2 rounded-2xl border-2 border-(--color-border) bg-(--color-soft)/60 p-3.5"
                      >
                        {group.chars.map((item) => (
                          <button
                            key={item.kana}
                            type="button"
                            onClick={() => speak(item.kana)}
                            className="flex w-full cursor-pointer items-start gap-3 rounded-xl bg-(--color-surface) p-2.5 text-left transition-colors hover:bg-(--color-primary-soft)/40"
                          >
                            <span
                              lang="ja"
                              className={cn(
                                "font-kanji grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl font-extrabold",
                                isHira
                                  ? "bg-(--color-primary-soft) text-(--color-primary-text)"
                                  : "bg-(--color-blue-soft) text-(--color-blue-text)",
                              )}
                            >
                              {item.kana}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-(--color-text)">
                                {item.romaji}
                              </p>
                              <p className="text-xs font-semibold leading-snug text-(--color-muted)">
                                {item.cue}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Next Step Funnel to JLPT N5 */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border-2 border-(--color-green)/40 bg-(--color-green-soft)/50 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-extrabold text-(--color-green-text)">
                Sudah mulai lancar membaca Hiragana dan Katakana?
              </p>
              <p className="mt-0.5 text-xs font-semibold text-(--color-text)">
                Lanjut kenalan dengan 400 Kanji dan kosakata dasar JLPT N5 di Kamus atau Flashcard.
              </p>
            </div>
            <Link
              href="/dictionary"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-2xl bg-(--color-green) px-5 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_4px_0_0_var(--color-green-edge)] transition-transform active:translate-y-px"
            >
              <span>Buka JLPT N5</span>
              <Icon name="arrow-right" className="text-base" />
            </Link>
          </div>
        </div>
      )}

      {/* TAB 2: WRITING DRILL */}
      {tab === "write" && (
        <KanaWritingDrill
          key={`write-${script}-${category}-${writePresetKey}`}
          initialScript={script}
          initialCategory={category}
          masteredIds={masteredIds}
          onMarkMastered={markMastered}
        />
      )}

      {/* TAB 3: QUIZ MODE */}
      {tab === "quiz" && (
        <KanaQuizMode
          key={`quiz-${script}-${category}-${quizPresetKey}`}
          initialScript={script}
          initialCategory={category}
          initialRows={quizPresetRows}
          onMarkMastered={markMastered}
        />
      )}

      {/* DETAIL MODAL */}
      {activeEntry && (
        <KanaDetailModal
          entry={activeEntry}
          mastered={has(activeEntry.id)}
          onToggleMastered={() => toggle(activeEntry.id)}
          onMarkMastered={() => markMastered(activeEntry.id)}
          onJumpToPair={handleJumpToPair}
          onClose={() => setActiveId(null)}
          onPrev={handlePrev}
          onNext={handleNext}
          indexLabel={
            activeIndex >= 0 ? `${activeIndex + 1} / ${activeNavList.length}` : ""
          }
        />
      )}
    </div>
  );
}
