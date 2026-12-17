import type { KanjiWord } from "./types";

function normalizeLatin(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .trim();
}

function toHiragana(text: string): string {
  return Array.from(text.normalize("NFC"))
    .map((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : ch;
    })
    .join("");
}

export function searchWords(words: KanjiWord[], query: string): KanjiWord[] {
  const raw = query.trim().normalize("NFC");
  if (!raw) return [...words];
  const norm = normalizeLatin(raw);
  const hira = toHiragana(raw);

  return words.filter((w) => {
    if (w.k.includes(raw)) return true;
    if (toHiragana(w.f).includes(hira)) return true;
    if (normalizeLatin(w.r).includes(norm)) return true;
    if (w.m.some((meaning) => normalizeLatin(meaning).includes(norm))) return true;
    if (w.on?.some((o) => toHiragana(o).includes(hira) || o.includes(raw))) return true;
    if (
      w.kun?.some(
        (k) => toHiragana(k.replace(/\./g, "")).includes(hira) || k.includes(raw),
      )
    ) {
      return true;
    }
    return false;
  });
}
