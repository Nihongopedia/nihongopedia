import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Mascot } from "@/components/mascot/UsagiMascot";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col">
      <Header title="Halaman Tidak Ditemukan" backHref="/" maxWidth="2xl" />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-12 text-center">
        <Mascot mood="sad" className="h-28 w-28" />
        <p className="mt-4 text-sm font-black uppercase tracking-widest text-(--color-primary-text)">
          404 · Tidak Ditemukan
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-(--color-text)">
          Halaman yang kamu cari tidak ada
        </h1>
        <p className="mt-2 max-w-md text-sm font-medium text-(--color-muted)">
          Mungkin tautannya sudah berubah atau salah ketik. Yuk kembali ke beranda atau jelajahi
          kamus Kanji!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-2xl bg-(--color-primary) px-6 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_0_var(--color-primary-edge)] transition-all hover:brightness-105 active:translate-y-0.5 active:shadow-[0_1px_0_0_var(--color-primary-edge)]"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/dictionary"
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-(--color-border) bg-(--color-surface) px-6 py-3 text-sm font-extrabold text-(--color-text) shadow-[0_4px_0_0_var(--color-border)] transition-all hover:border-(--color-primary) active:translate-y-0.5 active:shadow-[0_1px_0_0_var(--color-border)]"
          >
            Buka Kamus
          </Link>
        </div>
      </main>
    </div>
  );
}
