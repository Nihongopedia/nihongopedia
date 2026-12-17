import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { FlashcardsGame } from "@/components/flashcards/FlashcardsGame";

export const metadata: Metadata = {
  title: "Flashcards: Kartu Hafalan 3D Kanji JLPT",
  description:
    "Hafalkan Kanji dan kosakata JLPT N5-N1 atau koleksi bookmark kamu dengan kartu 3D interaktif dan sistem pengulangan aktif.",
};

export default function FlashcardsPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Flashcards" backHref="/" maxWidth="2xl" />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <Suspense
          fallback={
            <div className="grid min-h-40 place-items-center text-center font-semibold text-(--color-muted)">
              Menyiapkan flashcards…
            </div>
          }
        >
          <FlashcardsGame />
        </Suspense>
      </main>
    </div>
  );
}
