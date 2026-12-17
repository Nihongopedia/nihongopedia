"use client";

import Link from "next/link";
import { useBookmarks } from "@/context/BookmarksContext";

export function SavedWordsWidget() {
  const { count } = useBookmarks();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="flex h-7 items-center justify-center rounded-lg bg-(--color-gold) px-2.5 text-xs font-black text-[#2d3748]">
          {count} Kata
        </span>
        <span className="text-xs font-bold text-(--color-muted)">
          {count === 0 ? "Tersimpan di koleksimu" : "Siap untuk dilatih"}
        </span>
      </div>

      <div className="rounded-2xl border border-(--color-border) bg-(--color-soft) p-3 text-xs leading-relaxed text-(--color-muted)">
        {count > 0 ? (
          <p>
            Hebat! Kamu telah menandai{" "}
            <strong className="text-(--color-text)">{count} kata</strong>. Uji kembali
            hafalanmu di Flashcard atau Kamus.
          </p>
        ) : (
          <p>
            Beri tanda bookmark pada Kanji yang ingin kamu hafal saat menjelajahi Kamus
            untuk review cepat di sini!
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {count > 0 ? (
          <Link
            href="/flashcards?source=bookmark"
            className="flex-1 rounded-xl bg-(--color-primary) py-2 text-center text-xs font-black text-white shadow-[0_2px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            Review di Flashcards
          </Link>
        ) : (
          <Link
            href="/dictionary"
            className="flex-1 rounded-xl bg-(--color-primary) py-2 text-center text-xs font-black text-white shadow-[0_2px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            Cari Kata di Kamus
          </Link>
        )}
      </div>
    </div>
  );
}
