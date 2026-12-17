import type { Metadata } from "next";
import { Suspense } from "react";
import { KanaClient } from "@/components/kana/KanaClient";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Belajar Hiragana & Katakana dari Nol",
  description:
    "Panduan lengkap belajar 46 huruf dasar, Dakuten, dan Yōon Hiragana & Katakana untuk pemula nol lengkap dengan audio pelafalan, trik hafal, animasi goresan, latihan menulis, dan kuis interaktif.",
};

export default function KanaPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Hiragana & Katakana" backHref="/" maxWidth="3xl" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <Suspense
          fallback={
            <div className="grid min-h-40 place-items-center text-center font-semibold text-(--color-muted)">
              Memuat materi Hiragana &amp; Katakana...
            </div>
          }
        >
          <KanaClient />
        </Suspense>
      </main>
    </div>
  );
}
