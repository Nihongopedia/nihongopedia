import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Mascot } from "@/components/mascot/UsagiMascot";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "Tentang Nihongopedia",
  description:
    "Informasi mengenai Nihongopedia, aplikasi PWA offline gratis untuk belajar Hiragana, Katakana, Kanji, dan kosakata Jepang JLPT N5 sampai N1.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Tentang" backHref="/" maxWidth="2xl" />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
        <section className="mb-8 flex flex-col items-center text-center">
          <Mascot mood="wink" className="h-24 w-24" />
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
            Nihongo<span className="text-(--color-primary-text)">pedia</span>
          </h1>
          <p className="mt-2 max-w-md font-medium text-(--color-muted)">
            Aplikasi gratis dan 100% offline untuk belajar Hiragana, Katakana, serta Kanji dan
            kosakata Jepang JLPT N5 sampai N1 lewat latihan interaktif, menulis goresan, ujian
            pendengaran, dan sistem SRS.
          </p>
        </section>

        <div className="space-y-4">
          <section className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
              <Icon name="layers" className="text-xl text-(--color-primary-text)" />
              <span>Tentang Nihongopedia</span>
            </h2>
            <p className="font-medium text-(--color-muted)">
              Nihongopedia menghadirkan 8 mode belajar terpadu, dimulai dari{" "}
              <strong className="text-(--color-text)">Belajar Hiragana &amp; Katakana</strong>{" "}
              untuk pemula nol, dilanjutkan dengan{" "}
              <strong className="text-(--color-text)">Ujian Pendengaran JLPT (N5-N3)</strong>,{" "}
              <strong className="text-(--color-text)">Kanji Dojo (Latihan Menulis)</strong>,{" "}
              <strong className="text-(--color-text)">Match Card</strong>,{" "}
              <strong className="text-(--color-text)">Kuis Pilihan Ganda 4 Mode</strong>,{" "}
              <strong className="text-(--color-text)">Flashcards &amp; Review SRS</strong>,{" "}
              <strong className="text-(--color-text)">Kamus Kanji N5-N1</strong>, serta{" "}
              <strong className="text-(--color-text)">Koleksi Bookmark</strong>.
            </p>
          </section>

          <section className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
              <Icon name="book" className="text-xl text-(--color-blue-text)" />
              <span>Sumber Data &amp; Aset Lokal</span>
            </h2>
            <p className="font-medium text-(--color-muted)">
              Daftar Kanji dan kosakata JLPT N5-N1 disusun dari proyek open-source{" "}
              <span className="font-bold text-(--color-primary-text)">orme-jp/jlpt-kanji</span>{" "}
              dan{" "}
              <span className="font-bold text-(--color-primary-text)">
                kanjikana-core-1000
              </span>{" "}
              dengan padanan arti Bahasa Indonesia lengkap. Data urutan goresan Kanji serta Kana
              berasal dari standar{" "}
              <span className="font-bold text-(--color-primary-text)">KanjiVG</span>, dan seluruh
              font, audio dialog, serta stroke JSON dibundel 100% secara lokal tanpa CDN eksternal.
            </p>
          </section>

          <section className="rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
              <Icon name="info" className="text-xl text-(--color-green-text)" />
              <span>Mode Offline PWA &amp; Cadangan Data</span>
            </h2>
            <p className="font-medium text-(--color-muted)">
              Nihongopedia berjalan sepenuhnya sebagai situs statis di peramban tanpa akun, tanpa
              pelacak, dan tanpa server. Seluruh progres Kana, jadwal review SRS, streak harian,
              preferensi tampilan, dan bookmark tersimpan lokal di perangkat ini serta dapat
              diekspor maupun dipulihkan kapan saja melalui file JSON di menu Pengaturan.
            </p>
          </section>
        </div>
      </main>
      <footer className="mx-auto w-full max-w-2xl px-4 py-6 text-center text-xs font-semibold text-(--color-muted)">
        Nihongopedia · Belajar Bahasa Jepang dari Nol hingga JLPT N1 (Offline PWA)
      </footer>
    </div>
  );
}
