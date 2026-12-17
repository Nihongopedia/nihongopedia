# Nihongopedia

Aplikasi web statis dan PWA offline gratis untuk belajar **Hiragana, Katakana, serta Kanji dan kosakata Jepang JLPT N5-N1** melalui latihan interaktif, menulis urutan goresan, ujian pendengaran, review SRS, dan kamus lokal tanpa akun maupun server eksternal.

## Fitur Utama

1. **Belajar Hiragana & Katakana (仮名)** (`/kana`): Panduan khusus pemula nol mencakup 46 huruf dasar, 25 Dakuten/Handakuten, dan 33 Yōon untuk Hiragana maupun Katakana (bisa memilih fokus per aksara atau campur), lengkap dengan audio pelafalan, trik hafal, panduan huruf mirip, latihan goresan, serta kuis per baris.
2. **Ujian Pendengaran Dialog (聴解)** (`/listening`): Simulasi ujian mendengarkan JLPT N5, N4, dan N3 (60 dialog, 203 audio neural) dengan dua penutur Jepang (Nanami & Keita), kontrol kecepatan 1.0x/0.75x, transkrip Furigana/Romaji, dan pembahasan bahasa Indonesia.
3. **Kanji Dojo (書き取り)** (`/write`): Mode khusus latihan menulis urutan goresan Kanji dan kosakata JLPT N5-N1 secara beruntun berbasis KanjiVG lokal, dilengkapi mode **Blind Test** tanpa garis panduan.
4. **Match Card (ペア)** (`/match`): Permainan mencocokkan kartu Kanji dengan bacaan Furigana/Romaji disertai filter Kanji/Kosakata dan pemilih kata interaktif (ketuk atau drag-and-drop).
5. **Kuis Pilihan Ganda (クイズ)** (`/quiz`): Kuis 4 mode soal (Kanji ke Bacaan, Kanji ke Arti, Arti ke Kanji, Audio ke Kanji), filter Kanji/Kosakata, audio pelafalan, arti lengkap setelah menjawab, dan pintasan keyboard 1 sampai 4.
6. **Flashcards & Spaced Repetition (暗記カード)** (`/flashcards`): Kartu bolak-balik 3D dengan sistem jadwal review SRS (1, 3, 7, 21 hari), deck otomatis **Sering Salah**, filter Kanji/Kosakata, serta koleksi Bookmark.
7. **Kamus & Galeri Kanji (辞書)** (`/dictionary`): 6.500+ entri Kanji dan kosakata JLPT N5-N1 lengkap dengan pencarian Furigana/Romaji/Arti/Kanji, filter Kanji/Kosakata, On'yomi, Kun'yomi, contoh kata, pelafalan audio, serta latihan urutan goresan lokal.
8. **Onboarding Usagi, Database Lokal Permanen & PWA Offline**:
   - Onboarding singkat 2 langkah bersama maskot Usagi untuk mengenali tingkat awal dan nama panggilan.
   - Penyimpanan ganda **IndexedDB + localStorage** dengan permintaan *Persistent Storage* agar progres, streak harian, dan bookmark tetap aman meski offline atau dipasang sebagai PWA.
   - Pengaturan lengkap: Tes Suara langsung, Reset Pengaturan, Ekspor/Impor cadangan data JSON, Hapus Data Lokal untuk mengulang sesi, serta tombol pasang PWA 1 klik.

## Teknologi

- **Next.js 16** (App Router + Static Export `output: "export"`)
- **React 19** & **TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/turbopack`)
- **Hanzi Writer** + data urutan goresan lokal KanjiVG (`public/strokes/`)
- **IndexedDB** + **Service Worker** (100% PWA offline)
- **@dnd-kit/core** untuk interaksi drag-and-drop
- **@fontsource/nunito** & **@fontsource/noto-sans-jp** (font dibundel lokal tanpa CDN)

## Menjalankan Lokal

1. Clone repositori ini:
   ```bash
   git clone https://github.com/Nihongopedia/nihongopedia.git
   cd nihongopedia
   ```
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan (otomatis menjalankan `pack:data`):
   ```bash
   npm run dev
   ```
4. Buka [http://localhost:3000](http://localhost:3000) di peramban.

## Skrip

```bash
npm run dev       # Pack data + server pengembangan lokal
npm run build     # Pack data + static export ke folder out/
npm run pack:data # Mengemas dataset data/ menjadi paket biner public/data/*.npd
npm run lint      # Cek ESLint
npx tsc --noEmit  # Cek tipe TypeScript
```

## Hak Cipta

Hak Cipta © Nihongopedia. Dilarang menggandakan, mengambil, atau mengklaim ulang materi dan aset Nihongopedia tanpa izin.

## Kontak

Untuk pertanyaan atau masukan, hubungi melalui email: `nihongopedia123@gmail.com`.
