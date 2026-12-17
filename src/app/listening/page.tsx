import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { ListeningGame } from "@/components/listening/ListeningGame";

export const metadata: Metadata = {
  title: "Ujian Pendengaran JLPT: Latihan Chōkai Dialog Native",
  description:
    "Simulasi ujian pendengaran (Chōkai) JLPT N5, N4, dan N3 dengan audio dialog dua penutur Jepang lokal, aturan maksimal 2x putar, dan pembahasan lengkap.",
};

export default function ListeningPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Ujian Pendengaran" backHref="/" maxWidth="2xl" />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <ListeningGame />
      </main>
    </div>
  );
}
