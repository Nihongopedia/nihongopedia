import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { KanjiDojoGame } from "@/components/write/KanjiDojoGame";

export const metadata: Metadata = {
  title: "Kanji Dojo: Latihan Menulis Urutan Goresan JLPT N5-N1",
  description:
    "Latihan menulis Kanji dan kosakata Jepang JLPT N5-N1 secara beruntun dengan animasi urutan goresan KanjiVG dan mode Blind Test tanpa garis panduan.",
};

export default function WritePage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Kanji Dojo" backHref="/" maxWidth="2xl" />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <KanjiDojoGame />
      </main>
    </div>
  );
}
