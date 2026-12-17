import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { LearningDashboardWidget } from "@/components/home/LearningDashboardWidget";
import {
  DictionaryIllustration,
  FlashcardsIllustration,
  KanaIllustration,
  KanjiDojoIllustration,
  ListeningIllustration,
  MatchIllustration,
  QuizIllustration,
  SavedIllustration,
} from "@/components/home/ModeIllustrations";
import { QuickDictionarySearch } from "@/components/home/QuickDictionarySearch";
import { SavedWordsWidget } from "@/components/home/SavedWordsWidget";
import { Icon } from "@/components/ui/Icon";

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col">
      <Header maxWidth="6xl" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <HeroShowcase />

        <LearningDashboardWidget />

        <div className="mb-6 flex flex-col justify-between gap-1 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-(--color-text) sm:text-3xl">
              Pilih Mode Belajarmu
            </h2>
            <p className="text-sm font-semibold text-(--color-muted)">
              Dari huruf dasar Hiragana &amp; Katakana hingga latihan Kanji, menulis, dan audio JLPT.
            </p>
          </div>
          <div className="hidden items-center gap-1.5 text-xs font-bold text-(--color-muted) sm:flex">
            <span className="h-2 w-2 rounded-full bg-(--color-primary)" />
            <span>8 Mode Interaktif</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* 0. Langkah 0 · Pemula Nol: Hiragana & Katakana (full width) */}
          <div className="h-full md:col-span-2 lg:col-span-3">
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-primary)/45 bg-(--color-surface) bg-linear-to-br from-(--color-surface) to-(--color-primary-soft)/45 p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] sm:p-7">
              <div className="flex flex-1 flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-green-soft) px-3 py-1 text-xs font-black uppercase tracking-wide text-(--color-green-text)">
                    Langkah 0 · Pemula Nol
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-(--color-text) sm:text-3xl">
                    Belajar Hiragana &amp; Katakana (仮名)
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Baru pertama kali belajar bahasa Jepang? Mulai dari sini. Pilih fokus
                    Hiragana, Katakana, atau campur keduanya lengkap dengan tabel interaktif,
                    audio pelafalan, trik hafal, latihan goresan, dan kuis per baris.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Link
                      href="/kana?script=hiragana"
                      className="inline-flex h-11 items-center gap-2 rounded-2xl bg-(--color-primary) px-5 text-sm font-extrabold text-white shadow-[0_3px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-px"
                    >
                      <span lang="ja" className="font-kanji text-base">
                        あ
                      </span>
                      <span>Belajar Hiragana</span>
                      <Icon name="arrow-right" className="text-sm" />
                    </Link>
                    <Link
                      href="/kana?script=katakana"
                      className="inline-flex h-11 items-center gap-2 rounded-2xl border-2 border-(--color-blue) bg-(--color-blue-soft) px-5 text-sm font-extrabold text-(--color-blue-text) transition-transform active:translate-y-px"
                    >
                      <span lang="ja" className="font-kanji text-base">
                        ア
                      </span>
                      <span>Belajar Katakana</span>
                      <Icon name="arrow-right" className="text-sm" />
                    </Link>
                    <Link
                      href="/kana?tab=quiz"
                      className="inline-flex h-11 items-center gap-1.5 rounded-2xl border-2 border-(--color-border) bg-(--color-surface) px-4 text-sm font-extrabold text-(--color-text) transition-colors hover:border-(--color-primary)"
                    >
                      <Icon name="target" className="text-base" />
                      <span>Kuis Kana</span>
                    </Link>
                  </div>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 sm:h-48 sm:w-60">
                  <KanaIllustration />
                </div>
              </div>
            </div>
          </div>

          {/* 1. Ujian Pendengaran Dialog (2 cols) */}
          <Link
            href="/listening"
            className="block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary) md:col-span-2 lg:col-span-2"
          >
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) bg-linear-to-br from-(--color-surface) to-(--color-soft) p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--color-border)] sm:p-7">
              <div className="flex flex-1 flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-blue-soft) px-3 py-1 text-xs font-black uppercase tracking-wide text-(--color-blue-text)">
                    JLPT N5, N4 &amp; N3
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-(--color-text) sm:text-3xl">
                    Ujian Pendengaran Dialog (聴解)
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Simulasi ujian mendengarkan JLPT N5 sampai N3 dengan 60 dialog dua suara
                    Jepang natural. Latih telinga mengenali intonasi, ritme, dan konteks nyata.
                  </p>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 sm:h-48 sm:w-60">
                  <ListeningIllustration />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-(--color-border) pt-4">
                <span className="text-sm font-extrabold text-(--color-primary-text) group-hover:underline">
                  Mulai Ujian Audio
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-(--color-primary-soft) text-sm font-black text-(--color-primary-text) transition-transform group-hover:translate-x-1">
                  <Icon name="arrow-right" />
                </span>
              </div>
            </div>
          </Link>

          {/* 2. Kanji Dojo (1 col) */}
          <Link
            href="/write"
            className="col-span-1 block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
          >
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--color-border)] sm:p-7">
              <div className="flex flex-1 flex-col gap-4">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-primary-soft) px-3 py-1 text-xs font-black uppercase tracking-wide text-(--color-primary-text)">
                    Latihan Goresan
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold tracking-tight text-(--color-text) sm:text-2xl">
                    Kanji Dojo (書き取り)
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Latihan menulis Kanji beruntun sesuai urutan goresan, lengkap dengan mode
                    Blind Test tanpa garis panduan.
                  </p>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center pt-2 transition-transform duration-300 group-hover:scale-105">
                  <KanjiDojoIllustration />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-(--color-border) pt-4">
                <span className="text-sm font-extrabold text-(--color-primary-text) group-hover:underline">
                  Masuk Kanji Dojo
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-(--color-primary-soft) text-sm font-black text-(--color-primary-text) transition-transform group-hover:translate-x-1">
                  <Icon name="arrow-right" />
                </span>
              </div>
            </div>
          </Link>

          {/* 3. Match Card */}
          <Link
            href="/match"
            className="col-span-1 block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
          >
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--color-border)] sm:p-7">
              <div className="flex flex-1 flex-col gap-4">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-primary-soft) px-3 py-1 text-xs font-black uppercase tracking-wide text-(--color-primary-text)">
                    Latih Refleks
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold tracking-tight text-(--color-text) sm:text-2xl">
                    Match Card (ペア)
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Cocokkan pasangan Kanji dan bacaannya dengan cepat. Bisa filter Kanji saja
                    atau kosakata.
                  </p>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center pt-2 transition-transform duration-300 group-hover:scale-105">
                  <MatchIllustration />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-(--color-border) pt-4">
                <span className="text-sm font-extrabold text-(--color-primary-text) group-hover:underline">
                  Mainkan Match Card
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-(--color-primary-soft) text-sm font-black text-(--color-primary-text) transition-transform group-hover:translate-x-1">
                  <Icon name="arrow-right" />
                </span>
              </div>
            </div>
          </Link>

          {/* 4. Kuis Pilihan Ganda */}
          <Link
            href="/quiz"
            className="col-span-1 block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
          >
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--color-border)] sm:p-7">
              <div className="flex flex-1 flex-col gap-4">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-green-soft) px-3 py-1 text-xs font-black uppercase tracking-wide text-(--color-green-text)">
                    4 Mode Soal
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold tracking-tight text-(--color-text) sm:text-2xl">
                    Kuis Pilihan Ganda (クイズ)
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Uji bacaan, arti Indonesia, hingga kuis dengar audio dengan pintasan tombol
                    1 sampai 4.
                  </p>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center pt-2 transition-transform duration-300 group-hover:scale-105">
                  <QuizIllustration />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-(--color-border) pt-4">
                <span className="text-sm font-extrabold text-(--color-primary-text) group-hover:underline">
                  Mulai Kuis Cepat
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-(--color-primary-soft) text-sm font-black text-(--color-primary-text) transition-transform group-hover:translate-x-1">
                  <Icon name="arrow-right" />
                </span>
              </div>
            </div>
          </Link>

          {/* 5. Flashcards & SRS */}
          <Link
            href="/flashcards"
            className="col-span-1 block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-(--color-primary)"
          >
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] active:translate-y-[2px] active:shadow-[0_2px_0_0_var(--color-border)] sm:p-7">
              <div className="flex flex-1 flex-col gap-4">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-purple-soft) px-3 py-1 text-xs font-black uppercase tracking-wide text-(--color-purple-text)">
                    Spaced Repetition
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold tracking-tight text-(--color-text) sm:text-2xl">
                    Flashcards &amp; SRS (暗記カード)
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Kartu bolak-balik 3D dengan jadwal review berkala dan deck otomatis untuk
                    kata yang sering salah.
                  </p>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center pt-2 transition-transform duration-300 group-hover:scale-105">
                  <FlashcardsIllustration />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-(--color-border) pt-4">
                <span className="text-sm font-extrabold text-(--color-primary-text) group-hover:underline">
                  Buka Deck Flashcard
                </span>
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-(--color-primary-soft) text-sm font-black text-(--color-primary-text) transition-transform group-hover:translate-x-1">
                  <Icon name="arrow-right" />
                </span>
              </div>
            </div>
          </Link>

          {/* 6. Koleksi Kata Tersimpan */}
          <div className="col-span-1 h-full md:col-span-2 lg:col-span-1">
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] sm:p-7">
              <div className="flex flex-1 flex-col gap-4">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-primary-soft) px-3 py-1 text-xs font-black uppercase tracking-wide text-(--color-primary-text)">
                    Koleksi Saya
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold tracking-tight text-(--color-text) sm:text-2xl">
                    Koleksi Kata Tersimpan
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Kanji dan kosakata yang kamu tandai untuk review dan pengulangan berkala.
                  </p>
                  <div className="mt-4">
                    <SavedWordsWidget />
                  </div>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center pt-2 transition-transform duration-300 group-hover:scale-105">
                  <SavedIllustration />
                </div>
              </div>
            </div>
          </div>

          {/* 7. Kamus & Galeri Kanji (2 cols on lg) */}
          <div className="h-full md:col-span-2 lg:col-span-2">
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-2 border-(--color-border) bg-(--color-surface) bg-linear-to-br from-(--color-surface) to-(--color-soft) p-6 shadow-[0_6px_0_0_var(--color-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-primary) hover:shadow-[0_6px_0_0_var(--color-primary)] sm:p-7">
              <div className="flex flex-1 flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff8e1] px-3 py-1 text-xs font-black uppercase tracking-wide text-[#b38600] dark:bg-[#3d3215] dark:text-[#ffc800]">
                    JLPT N5-N1 Lengkap
                  </span>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-(--color-text) sm:text-3xl">
                    Kamus &amp; Galeri Kanji (辞書)
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-(--color-muted) sm:text-base">
                    Jelajahi 6.500+ Kanji dan kosakata JLPT N5 sampai N1 lengkap dengan filter
                    Kanji/Kosakata, Furigana, Romaji, On&apos;yomi, Kun&apos;yomi, arti Indonesia,
                    dan latihan goresan lokal.
                  </p>
                  <div className="mt-4">
                    <QuickDictionarySearch />
                  </div>
                </div>
                <div className="flex h-40 w-full shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 sm:h-48 sm:w-52">
                  <DictionaryIllustration />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 py-8 text-center text-xs font-semibold text-(--color-muted) sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-3 border-t border-(--color-border) pt-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-(--color-primary) text-xs font-black text-white">
              日
            </span>
            <span className="font-extrabold text-(--color-text)">
              Nihongo<span className="text-(--color-primary-text)">pedia</span>
            </span>
            <span>· Belajar Bahasa Jepang dari Nol hingga JLPT N1</span>
          </div>
          <div className="flex items-center gap-3">
            <Link className="hover:text-(--color-text) hover:underline" href="/about">
              Tentang
            </Link>
            <span>·</span>
            <span>Standar Kosakata: JLPT (N5-N1) · Offline PWA</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
