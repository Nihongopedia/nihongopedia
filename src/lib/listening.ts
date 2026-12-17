import { loadPackedData } from "./npd";
import type { ListeningQuestion } from "./types";

export type ListeningLevel = "n5" | "n4" | "n3";

const listeningCache = new Map<ListeningLevel, ListeningQuestion[]>();
const inflightCache = new Map<ListeningLevel, Promise<ListeningQuestion[]>>();

export async function loadListeningLevel(level: ListeningLevel): Promise<ListeningQuestion[]> {
  const cached = listeningCache.get(level);
  if (cached) return cached;

  const inflight = inflightCache.get(level);
  if (inflight) return inflight;

  const promise = (async () => {
    const data = await loadPackedData<ListeningQuestion[]>(
      `chokai-${level}`,
      `/data/chokai-${level}.npd`,
    );
    listeningCache.set(level, data);
    return data;
  })().finally(() => {
    inflightCache.delete(level);
  });

  inflightCache.set(level, promise);
  return promise;
}
