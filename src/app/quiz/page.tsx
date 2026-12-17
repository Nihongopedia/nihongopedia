import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { QuizGame } from "@/components/quiz/QuizGame";

export const metadata: Metadata = {
  title: "Pilihan Ganda: Kuis Bacaan Kanji JLPT",
  description:
    "Uji kemampuan baca Kanji Jepang JLPT N5-N1 lewat kuis pilihan ganda dengan mode 10, 20, atau tanpa batas.",
};

export default function QuizPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Pilihan Ganda" backHref="/" maxWidth="2xl" />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <QuizGame />
      </main>
    </div>
  );
}
