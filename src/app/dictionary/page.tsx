import type { Metadata } from "next";
import { Suspense } from "react";
import { DictionaryClient } from "@/components/dictionary/DictionaryClient";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Kamus & Galeri Kanji JLPT N5-N1 Lengkap",
  description:
    "Jelajahi 6.500+ Kanji dan kosakata Jepang JLPT N5-N1 lengkap dengan Furigana, Romaji, On'yomi, Kun'yomi, arti Indonesia, audio pelafalan, dan latihan menulis goresan.",
};

export default function DictionaryPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Kamus" backHref="/" maxWidth="3xl" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <Suspense
          fallback={
            <div className="grid min-h-40 place-items-center text-center font-semibold text-(--color-muted)">
              Memuat kamus…
            </div>
          }
        >
          <DictionaryClient />
        </Suspense>
      </main>
    </div>
  );
}
