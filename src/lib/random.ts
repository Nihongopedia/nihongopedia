import type { KanjiWord, ReadingMode } from "./types";
import { displayReading } from "./jlpt";

export function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function sample<T>(items: readonly T[], count: number): T[] {
  return shuffle(items).slice(0, count);
}

export function dedupeByReading(words: KanjiWord[], mode: ReadingMode = "furigana"): KanjiWord[] {
  const seenReading = new Set<string>();
  const seenKanji = new Set<string>();
  const out: KanjiWord[] = [];
  for (const w of words) {
    const readingKey = displayReading(w, mode).trim().toLowerCase();
    const kanjiKey = w.k.trim();
    if (!readingKey || !kanjiKey || seenReading.has(readingKey) || seenKanji.has(kanjiKey)) {
      continue;
    }
    seenReading.add(readingKey);
    seenKanji.add(kanjiKey);
    out.push(w);
  }
  return out;
}
