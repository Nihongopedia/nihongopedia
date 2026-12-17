import { loadPackedData } from "./npd";
import type { JlptLevel, KanjiWord, ReadingMode } from "./types";

export const JLPT_LEVELS: JlptLevel[] = ["n5", "n4", "n3", "n2", "n1"];

export const JLPT_META: {
  level: JlptLevel;
  label: string;
  shortLabel: string;
  count: string;
}[] = [
  { level: "n5", label: "JLPT N5", shortLabel: "N5", count: "400 entri" },
  { level: "n4", label: "JLPT N4", shortLabel: "N4", count: "810+ entri" },
  { level: "n3", label: "JLPT N3", shortLabel: "N3", count: "1.020+ entri" },
  { level: "n2", label: "JLPT N2", shortLabel: "N2", count: "1.050+ entri" },
  { level: "n1", label: "JLPT N1", shortLabel: "N1", count: "3.280+ entri" },
];

const levelCache = new Map<JlptLevel, KanjiWord[]>();
const inflightCache = new Map<JlptLevel, Promise<KanjiWord[]>>();

export async function loadLevel(level: JlptLevel): Promise<KanjiWord[]> {
  const cached = levelCache.get(level);
  if (cached) return cached;

  const inflight = inflightCache.get(level);
  if (inflight) return inflight;

  const promise = (async () => {
    const data = await loadPackedData<KanjiWord[]>(
      `jlpt-${level}`,
      `/data/jlpt-${level}.npd`,
    );
    levelCache.set(level, data);
    return data;
  })().finally(() => {
    inflightCache.delete(level);
  });

  inflightCache.set(level, promise);
  return promise;
}

export function levelLabel(level: JlptLevel | string): string {
  return level.toUpperCase();
}

export function parseLevelFromId(id: string): JlptLevel {
  const prefix = id.split("-")[0]?.toLowerCase();
  if (
    prefix === "n5" ||
    prefix === "n4" ||
    prefix === "n3" ||
    prefix === "n2" ||
    prefix === "n1"
  ) {
    return prefix;
  }
  return "n5";
}

export function displayReading(word: Pick<KanjiWord, "f" | "r">, mode: ReadingMode): string {
  return mode === "romaji" ? word.r : word.f;
}

export function altReading(word: Pick<KanjiWord, "f" | "r">, mode: ReadingMode): string {
  return mode === "romaji" ? word.f : word.r;
}
