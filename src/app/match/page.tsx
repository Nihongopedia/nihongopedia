import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { MatchGame } from "@/components/match/MatchGame";

export const metadata: Metadata = {
  title: "Match Card: Game Mencocokkan Kanji JLPT",
  description:
    "Latih refleks ingatan Kanji Jepang dengan game Match Card interaktif. Pilih level JLPT N5-N1 dan cocokkan Kanji dengan bacaan Furigana atau Romaji.",
};

export default function MatchPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Match Card" backHref="/" maxWidth="3xl" />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <MatchGame />
      </main>
    </div>
  );
}
