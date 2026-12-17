"use client";

import { useMemo, useState } from "react";
import { Mascot } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { KanjiWriterPractice } from "@/components/writer/KanjiWriterPractice";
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

type WriteScope = "basic" | "dakuten" | "yoon" | "unmastered" | "rows";
type WriteCount = 5 | 10 | "all";

interface KanaWritingDrillProps {
  initialScript: KanaScript | "both";
  initialCategory: KanaCategory;
  masteredIds: Set<string>;
  onMarkMastered: (id: string) => void;
}

const BASIC_ROWS = KANA_ROWS.filter((r) => r.category === "basic");

export function KanaWritingDrill({
  initialScript,
  initialCategory,
  masteredIds,
  onMarkMastered,
}: KanaWritingDrillProps) {
  const { speak, speaking } = useSpeech();
  const { play } = useAudio();

  const [script, setScript] = useState<KanaScript | "both">(initialScript);
  const [scope, setScope] = useState<WriteScope>(initialCategory);
  const [selectedRows, setSelectedRows] = useState<string[]>(["a", "ka"]);
  const [count, setCount] = useState<WriteCount>(10);

  const [phase, setPhase] = useState<"setup" | "playing" | "result">("setup");
  const [queue, setQueue] = useState<KanaEntry[]>([]);
  const [index, setIndex] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [doneCurrent, setDoneCurrent] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const pool = useMemo(() => {
    if (scope === "rows") {
      if (selectedRows.length === 0) return [];
      const rowSet = new Set(selectedRows);
      return getKanaList(script, "basic").filter((item) => rowSet.has(item.row));
    }
    if (scope === "unmastered") {
      return getKanaList(script, "all").filter(
        (item) => item.category !== "yoon" && !masteredIds.has(item.id),
      );
    }
    return getKanaList(script, scope);
  }, [script, scope, selectedRows, masteredIds]);

  const toggleRow = (rowKey: string) => {
    setSelectedRows((prev) =>
      prev.includes(rowKey) ? prev.filter((k) => k !== rowKey) : [...prev, rowKey],
    );
  };

  const startSession = () => {
    if (pool.length === 0) return;
    const ordered = scope === "rows" ? pool : shuffle(pool);
    const chosen = count === "all" ? ordered : ordered.slice(0, Math.min(count, ordered.length));
    setQueue(chosen);
    setIndex(0);
    setCharIdx(0);
    setDoneCurrent(false);
    setCompletedCount(0);
    setShowHint(false);
    setPhase("playing");
  };

  const current = queue[index];
  const currentChars = current ? Array.from(current.kana) : [];
  const safeCharIdx = Math.min(charIdx, Math.max(0, currentChars.length - 1));

  const handleNext = () => {
    if (index + 1 >= queue.length) {
      play("win");
      setPhase("result");
      return;
    }
    setIndex((prev) => prev + 1);
    setCharIdx(0);
    setDoneCurrent(false);
    setShowHint(false);
  };

  if (phase === "result") {
    return (
      <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 text-center shadow-[0_6px_0_0_var(--color-border)] sm:p-8">
        <div className="mx-auto mb-3 flex justify-center">
          <Mascot mood={completedCount > 0 ? "cheer" : "happy"} className="h-24 w-24" />
        </div>
        <h2 className="text-2xl font-extrabold text-(--color-text)">
          Latihan Menulis Selesai!
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-(--color-muted)">
          Kamu menyelesaikan{" "}
          <span className="font-extrabold text-(--color-green-text)">
            {completedCount} dari {queue.length}
          </span>{" "}
          huruf dan otomatis ditandai hafal di progresmu.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={startSession}>
            <Icon name="restart" className="text-lg" />
            Ulangi Latihan
          </Button>
          <Button variant="secondary" onClick={() => setPhase("setup")}>
            Ubah Pengaturan
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "playing" && current) {
    const progressPct = Math.round(((index + (doneCurrent ? 1 : 0)) / queue.length) * 100);
    const isHira = current.script === "hiragana";

    return (
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPhase("setup")}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-sm font-extrabold text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
          >
            <Icon name="back" className="text-lg" />
            Pengaturan
          </button>
          <span className="text-sm font-extrabold text-(--color-muted)">
            Huruf {index + 1} / {queue.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-3 overflow-hidden rounded-full bg-(--color-soft)">
          <div
            className="h-full rounded-full bg-(--color-green) transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Writing Card */}
        <div className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_6px_0_0_var(--color-border)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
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
              <span className="text-2xl font-extrabold text-(--color-text)">
                {current.romaji}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speak(current.kana)}
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-extrabold transition-all",
                  speaking
                    ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                    : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-soft)",
                )}
              >
                <Icon name="volume" className="text-base" />
                Dengar
              </button>
              {current.mnemonicId && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-xs font-extrabold text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
                >
                  <Icon name="info" className="text-base" />
                  {showHint ? "Sembunyikan" : "Trik"}
                </button>
              )}
            </div>
          </div>

          {showHint && current.mnemonicId && (
            <div className="mb-4 rounded-2xl border border-(--color-gold)/40 bg-(--color-gold)/10 px-4 py-2.5 text-center text-xs font-semibold text-(--color-text)">
              {current.mnemonicId}
            </div>
          )}

          {currentChars.length > 1 && (
            <div className="mb-4 flex items-center justify-center gap-2">
              <span className="text-xs font-bold text-(--color-muted)">Bagian huruf:</span>
              {currentChars.map((ch, i) => (
                <button
                  key={`${current.id}-step-${i}`}
                  type="button"
                  onClick={() => setCharIdx(i)}
                  lang="ja"
                  className={cn(
                    "font-kanji h-10 w-10 cursor-pointer rounded-xl border-2 text-lg font-extrabold transition-all",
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
              key={`${current.id}-${safeCharIdx}`}
              character={currentChars[safeCharIdx]}
              size={230}
              onComplete={() => {
                if (safeCharIdx + 1 < currentChars.length) {
                  setCharIdx(safeCharIdx + 1);
                } else {
                  setDoneCurrent(true);
                  setCompletedCount((c) => c + 1);
                  onMarkMastered(current.id);
                }
              }}
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-(--color-border) pt-4">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-4 text-sm font-extrabold text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
            >
              Lewati
            </button>
            <Button
              variant={doneCurrent ? "green" : "primary"}
              size="sm"
              onClick={handleNext}
              disabled={!doneCurrent}
            >
              {index + 1 >= queue.length ? "Lihat Ringkasan" : "Berikutnya"}
              <Icon name="arrow-right" className="text-base" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5 shadow-[0_6px_0_0_var(--color-border)] sm:p-6">
      <div>
        <h2 className="text-lg font-extrabold text-(--color-text)">
          Latihan Menulis Urutan Goresan
        </h2>
        <p className="mt-1 text-sm font-semibold text-(--color-muted)">
          Ikuti panduan animasi goresan untuk melatih otot ingatanmu menulis Hiragana &amp; Katakana.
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
          2. Pilih Kelompok Huruf
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "basic", label: "Dasar (46)" },
              { id: "rows", label: "Pilih Baris" },
              { id: "dakuten", label: "Dakuten (25)" },
              { id: "yoon", label: "Yōon (33)" },
              { id: "unmastered", label: "Belum Hafal" },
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
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-(--color-muted)">
                Pilih satu atau beberapa baris dasar:
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRows(BASIC_ROWS.map((r) => r.key))}
                  className="cursor-pointer text-xs font-extrabold text-(--color-primary-text) hover:underline"
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRows(["a", "ka"])}
                  className="cursor-pointer text-xs font-extrabold text-(--color-muted) hover:underline"
                >
                  Reset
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
                        : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:bg-(--color-surface)",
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

      {/* 3. Count */}
      <div className="space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-muted)">
          3. Jumlah Huruf per Sesi
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 5, label: "5 Huruf" },
              { id: 10, label: "10 Huruf" },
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

      {/* Summary & CTA */}
      <div className="flex flex-col items-stretch justify-between gap-3 border-t-2 border-(--color-border) pt-4 sm:flex-row sm:items-center">
        <p className="text-xs font-bold text-(--color-muted)">
          {pool.length === 0
            ? scope === "unmastered"
              ? "Keren! Semua huruf dasar & dakuten di aksara ini sudah kamu hafal."
              : "Pilih minimal 1 baris huruf terlebih dahulu."
            : `Siap berlatih ${count === "all" ? pool.length : Math.min(count, pool.length)} huruf dari ${pool.length} huruf tersedia.`}
        </p>
        <Button variant="primary" onClick={startSession} disabled={pool.length === 0}>
          <Icon name="pencil" className="text-lg" />
          Mulai Menulis
        </Button>
      </div>
    </div>
  );
}
