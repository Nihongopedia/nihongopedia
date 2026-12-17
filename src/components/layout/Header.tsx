"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { usePwa } from "@/context/PwaContext";
import { useSettings } from "@/context/SettingsContext";
import { useSpeech } from "@/hooks/useSpeech";
import { cn } from "@/lib/cn";
import {
  exportAllUserData,
  importAllUserData,
  localDateKey,
} from "@/lib/learningStore";
import { getStorageDurabilitySync, wipeAllLocalData } from "@/lib/localDb";
import { useUserProfile } from "@/lib/profileStore";

function ToggleOption({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-sm font-extrabold transition-all active:translate-y-[2px]",
        active
          ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text) shadow-[0_3px_0_0_var(--color-primary)]"
          : "border-(--color-border) bg-(--color-surface) text-(--color-text) shadow-[0_3px_0_0_var(--color-border)] hover:bg-(--color-soft)",
      )}
    >
      {children}
    </button>
  );
}

const emptySubscribe = () => () => {};

function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    readingMode,
    setReadingMode,
    theme,
    setTheme,
    speakerOn,
    toggleSpeaker,
    speakerVolume,
    setSpeakerVolume,
    speechRate,
    setSpeechRate,
    speechGender,
    setSpeechGender,
    musicOn,
    toggleMusic,
    musicVolume,
    setMusicVolume,
    sfxOn,
    toggleSfx,
    resetSettings,
  } = useSettings();

  const router = useRouter();
  const pathname = usePathname();
  const { speak, speaking } = useSpeech();
  const { canInstall, isInstalled, isIosSafari, isOnline, offlineReady, promptInstall } = usePwa();
  const { profile, updateProfile } = useUserProfile();

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  const durability = getStorageDurabilitySync();

  useEffect(() => {
    if (!open) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus?.();
    };
  }, [open, onClose]);

  const handleExportBackup = () => {
    try {
      const json = exportAllUserData();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `nihongopedia-backup-${localDateKey()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setBackupNotice({
        kind: "ok",
        text: "File cadangan JSON berhasil diunduh.",
      });
    } catch {
      setBackupNotice({
        kind: "err",
        text: "Gagal mengekspor cadangan data.",
      });
    }
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const result = importAllUserData(text);
      if (result.ok) {
        setBackupNotice({ kind: "ok", text: result.summary });
      } else {
        setBackupNotice({ kind: "err", text: result.error });
      }
    } catch {
      setBackupNotice({ kind: "err", text: "Gagal membaca file cadangan." });
    }
  };

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({ name: nameDraft });
    setBackupNotice({
      kind: "ok",
      text: nameDraft.trim()
        ? `Nama panggilan disimpan sebagai "${nameDraft.trim()}".`
        : "Nama panggilan dikosongkan.",
    });
  };

  const handleWipeAllData = async () => {
    setWiping(true);
    try {
      await wipeAllLocalData();
      setConfirmWipe(false);
      setBackupNotice(null);
      onClose();
      if (pathname !== "/") {
        router.push("/");
      }
    } finally {
      setWiping(false);
    }
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan"
    >
      <button
        type="button"
        aria-label="Tutup pengaturan"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="custom-scrollbar animate-slide-up relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-2xl outline-none sm:rounded-3xl"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">Pengaturan</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-2xl text-2xl text-(--color-muted) transition-colors hover:bg-(--color-soft) hover:text-(--color-text)"
          >
            <Icon name="close" />
          </button>
        </div>

        {/* Profil & Nama Panggilan */}
        <form onSubmit={handleSaveName} className="mb-6 rounded-2xl bg-(--color-soft) p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="np-profile-name"
              className="text-xs font-bold uppercase tracking-wider text-(--color-muted)"
            >
              Nama Panggilan
            </label>
            <span className="rounded-full bg-(--color-surface) px-2.5 py-0.5 text-[11px] font-extrabold text-(--color-primary-text)">
              {profile.track === "beginner" ? "Jalur Pemula Nol" : "Jalur Lanjutan"}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              id="np-profile-name"
              type="text"
              maxLength={24}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Belum diatur"
              className="h-10 min-w-0 flex-1 rounded-xl border-2 border-(--color-border) bg-(--color-surface) px-3 text-sm font-bold text-(--color-text) outline-none focus:border-(--color-primary)"
            />
            <button
              type="submit"
              className="h-10 shrink-0 cursor-pointer rounded-xl bg-(--color-primary) px-4 text-xs font-extrabold text-white shadow-[0_2px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-px"
            >
              Simpan
            </button>
          </div>
        </form>

        {/* Format Bacaan (Furigana vs Romaji) */}
        <div className="mb-6">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-(--color-muted)">
            Format Bacaan
          </p>
          <div className="grid grid-cols-2 gap-3">
            <ToggleOption
              active={readingMode === "furigana"}
              onClick={() => setReadingMode("furigana")}
            >
              <span lang="ja" className="font-kanji">
                あ
              </span>
              Furigana
            </ToggleOption>
            <ToggleOption
              active={readingMode === "romaji"}
              onClick={() => setReadingMode("romaji")}
            >
              <span>Aa</span>
              Romaji
            </ToggleOption>
          </div>
        </div>

        {/* Tampilan / Theme */}
        <div className="mb-6">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-(--color-muted)">
            Tampilan
          </p>
          <div className="grid grid-cols-3 gap-2">
            <ToggleOption active={theme === "system"} onClick={() => setTheme("system")}>
              <Icon name="monitor" className="text-base" />
              Sistem
            </ToggleOption>
            <ToggleOption active={theme === "light"} onClick={() => setTheme("light")}>
              <Icon name="sun" className="text-base" />
              Terang
            </ToggleOption>
            <ToggleOption active={theme === "dark"} onClick={() => setTheme("dark")}>
              <Icon name="moon" className="text-base" />
              Gelap
            </ToggleOption>
          </div>
        </div>

        {/* Suara Pelafalan */}
        <div className="mb-6 rounded-2xl bg-(--color-soft) p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-(--color-surface) text-lg text-(--color-primary-text)">
                <Icon name="volume" />
              </span>
              <div>
                <p className="text-sm font-bold">Suara Pelafalan (Speaker)</p>
                <p className="text-xs text-(--color-muted)">
                  Audio percakapan &amp; pelafalan kata
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleSpeaker}
              role="switch"
              aria-checked={speakerOn}
              aria-label="Aktifkan suara pelafalan speaker"
              className={cn(
                "flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors",
                speakerOn ? "bg-(--color-green)" : "bg-(--color-border)",
              )}
            >
              <span
                className={cn(
                  "h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
                  speakerOn ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>

          <div
            className={cn(
              "mt-3 space-y-3.5 transition-opacity",
              speakerOn ? "opacity-100" : "pointer-events-none opacity-40",
            )}
          >
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-(--color-muted)">
                Pilihan Suara
              </p>
              <div className="grid grid-cols-2 gap-2">
                <ToggleOption
                  active={speechGender === "female"}
                  onClick={() => setSpeechGender("female")}
                >
                  Perempuan
                </ToggleOption>
                <ToggleOption
                  active={speechGender === "male"}
                  onClick={() => setSpeechGender("male")}
                >
                  Laki-Laki
                </ToggleOption>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-(--color-muted)">
                <label htmlFor="np-speaker-volume">Volume Pelafalan</label>
                <span>{Math.round(speakerVolume * 100)}%</span>
              </div>
              <input
                id="np-speaker-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={speakerVolume}
                disabled={!speakerOn}
                onChange={(e) => setSpeakerVolume(Number(e.target.value))}
                className="mt-1 w-full accent-(--color-green)"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-(--color-muted)">
                <label htmlFor="np-rate">Kecepatan Pelafalan</label>
                <span>{speechRate.toFixed(2)}x</span>
              </div>
              <input
                id="np-rate"
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                value={speechRate}
                disabled={!speakerOn}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="mt-1 w-full accent-(--color-green)"
              />
            </div>

            <button
              type="button"
              disabled={!speakerOn}
              onClick={() => speak("こんにちは、にほんごぺでぃあへようこそ！")}
              className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-(--color-border) bg-(--color-surface) text-xs font-extrabold text-(--color-text) transition-colors hover:border-(--color-primary) hover:text-(--color-primary-text) disabled:cursor-not-allowed"
            >
              <Icon name="volume" className={cn("text-base", speaking && "animate-pulse")} />
              <span>{speaking ? "Sedang Memutar..." : "Tes Suara Sekarang"}</span>
            </button>
          </div>
        </div>

        {/* Audio Permainan (BGM & SFX) */}
        <div className="mb-6 rounded-2xl bg-(--color-soft) p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-(--color-muted)">
            Audio Permainan
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-(--color-surface) text-lg text-(--color-blue-text)">
                <Icon name="music" />
              </span>
              <div>
                <p className="text-sm font-bold">Musik Latar (BGM)</p>
                <p className="text-xs text-(--color-muted)">Backsound saat bermain</p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleMusic}
              role="switch"
              aria-checked={musicOn}
              aria-label="Aktifkan musik latar"
              className={cn(
                "flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors",
                musicOn ? "bg-(--color-green)" : "bg-(--color-border)",
              )}
            >
              <span
                className={cn(
                  "h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
                  musicOn ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>

          <div
            className={cn(
              "mt-2.5 transition-opacity",
              musicOn ? "opacity-100" : "pointer-events-none opacity-40",
            )}
          >
            <div className="flex justify-between text-xs font-semibold text-(--color-muted)">
              <label htmlFor="np-music-volume">Volume Musik</label>
              <span>{Math.round(musicVolume * 100)}%</span>
            </div>
            <input
              id="np-music-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVolume}
              disabled={!musicOn}
              onChange={(e) => setMusicVolume(Number(e.target.value))}
              className="mt-1 w-full accent-(--color-green)"
            />
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-(--color-border)/60 pt-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-(--color-surface) text-lg text-(--color-green-text)">
                <Icon name="bell" />
              </span>
              <div>
                <p className="text-sm font-bold">Efek Suara (SFX)</p>
                <p className="text-xs text-(--color-muted)">
                  Suara jawaban benar, salah, &amp; menang
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleSfx}
              role="switch"
              aria-checked={sfxOn}
              aria-label="Aktifkan efek suara"
              className={cn(
                "flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors",
                sfxOn ? "bg-(--color-green)" : "bg-(--color-border)",
              )}
            >
              <span
                className={cn(
                  "h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
                  sfxOn ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>
        </div>

        {/* Cadangan & Pemulihan Data (Export / Import JSON) */}
        <div className="mb-6 rounded-2xl bg-(--color-soft) p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-(--color-muted)">
              Database Lokal &amp; Cadangan
            </p>
            <span className="rounded-full bg-(--color-green-soft) px-2 py-0.5 text-[10px] font-extrabold text-(--color-green-text)">
              {durability.persisted
                ? "IndexedDB Permanen"
                : durability.idbAvailable
                  ? "IndexedDB Aktif"
                  : "Penyimpanan Lokal"}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-(--color-muted)">
            Progres profil, Kana, SRS, streak harian, dan bookmark tersimpan ganda di IndexedDB dan browser. Ekspor file JSON untuk cadangan lintas perangkat.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-(--color-border) bg-(--color-surface) text-xs font-extrabold text-(--color-text) transition-colors hover:border-(--color-primary)"
            >
              <Icon name="download" className="text-base" />
              Ekspor JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-(--color-border) bg-(--color-surface) text-xs font-extrabold text-(--color-text) transition-colors hover:border-(--color-blue)"
            >
              <Icon name="upload" className="text-base" />
              Impor JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => {
                void handleImportChange(e);
              }}
              className="hidden"
            />
          </div>
          {backupNotice && (
            <p
              className={cn(
                "mt-2.5 rounded-xl px-3 py-2 text-xs font-bold",
                backupNotice.kind === "ok"
                  ? "bg-(--color-green-soft) text-(--color-green-text)"
                  : "bg-(--color-danger-soft) text-(--color-danger-text)",
              )}
            >
              {backupNotice.text}
            </p>
          )}
        </div>

        {/* Hapus Data Lokal / Ulang Sesi */}
        <div className="mb-5 rounded-2xl border-2 border-(--color-danger)/30 bg-(--color-danger-soft)/45 p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-(--color-danger-text)">
            Ulang Sesi dari Awal
          </p>
          <p className="mt-1 text-xs font-medium text-(--color-text)">
            Hapus semua data lokal (nama, onboarding, progres Kana, SRS, streak, dan bookmark) dari perangkat ini.
          </p>
          {confirmWipe ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={wiping}
                onClick={() => {
                  void handleWipeAllData();
                }}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-(--color-danger) px-3.5 text-xs font-extrabold text-white shadow-[0_2px_0_0_var(--color-danger-edge)] disabled:opacity-60"
              >
                {wiping ? "Menghapus..." : "Ya, Hapus Semua Data"}
              </button>
              <button
                type="button"
                disabled={wiping}
                onClick={() => setConfirmWipe(false)}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl border border-(--color-border) bg-(--color-surface) px-3.5 text-xs font-extrabold text-(--color-text)"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="mt-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-(--color-danger) bg-(--color-surface) px-3.5 text-xs font-extrabold text-(--color-danger-text) transition-colors hover:bg-(--color-danger) hover:text-white"
            >
              <Icon name="close" className="text-sm" />
              Hapus Data Lokal
            </button>
          )}
        </div>

        {/* Status Aplikasi / Offline + Reset */}
        <div className="space-y-2.5 border-t-2 border-(--color-border) pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    void promptInstall();
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-(--color-primary) px-3 text-xs font-extrabold text-white shadow-[0_2px_0_0_var(--color-primary-edge)]"
                >
                  <Icon name="download" className="text-sm" />
                  Pasang Aplikasi
                </button>
              )}
              {!canInstall && !isInstalled && isIosSafari && (
                <button
                  type="button"
                  onClick={() => setShowIosGuide((v) => !v)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-(--color-primary) px-3 text-xs font-extrabold text-white shadow-[0_2px_0_0_var(--color-primary-edge)]"
                >
                  <Icon name="download" className="text-sm" />
                  Pasang di iPhone/iPad
                </button>
              )}
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold",
                  !isOnline
                    ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                    : offlineReady || isInstalled
                      ? "bg-(--color-green-soft) text-(--color-green-text)"
                      : "bg-(--color-soft) text-(--color-muted)",
                )}
              >
                <Icon name={!isOnline ? "wifi" : "check"} className="text-xs" />
                {!isOnline
                  ? "Mode Offline"
                  : isInstalled
                    ? "Aplikasi Terpasang"
                    : offlineReady
                      ? "Siap Offline"
                      : "Online"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                resetSettings();
                setBackupNotice({
                  kind: "ok",
                  text: "Pengaturan dikembalikan ke bawaan (progres belajar tetap aman).",
                });
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-(--color-border) bg-(--color-surface) px-3 text-xs font-extrabold text-(--color-muted) transition-colors hover:border-(--color-danger) hover:text-(--color-danger-text)"
            >
              <Icon name="restart" className="text-sm" />
              Reset Pengaturan
            </button>
          </div>
          {showIosGuide && (
            <p className="rounded-xl bg-(--color-soft) px-3 py-2 text-xs font-semibold text-(--color-muted)">
              Di Safari iPhone/iPad: ketuk tombol Bagikan di bar bawah, lalu pilih Tambah ke Layar Utama.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function Header({
  title,
  backHref,
  maxWidth = "2xl",
}: {
  title?: string;
  backHref?: string;
  maxWidth?: "2xl" | "3xl" | "6xl" | "full";
}) {
  const pathname = usePathname();
  const { canInstall, isOnline, offlineReady, promptInstall } = usePwa();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const isAbout = pathname === "/about";

  return (
    <header className="sticky top-0 z-30 bg-(--color-bg)/80 backdrop-blur-xl">
      <div
        className={cn(
          "mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8",
          maxWidth === "6xl"
            ? "max-w-6xl"
            : maxWidth === "3xl"
              ? "max-w-3xl"
              : maxWidth === "full"
                ? "max-w-full"
                : "max-w-2xl",
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {backHref ? (
            <Link
              href={backHref}
              aria-label="Kembali"
              className="grid h-10 w-10 place-items-center rounded-2xl border border-(--color-border) bg-(--color-surface) text-2xl text-(--color-text) transition-transform active:scale-95"
            >
              <Icon name="back" />
            </Link>
          ) : (
            <Link href="/" className="flex items-center gap-2.5" aria-label="Beranda">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-(--color-primary) shadow-[0_3px_0_0_var(--color-primary-edge)]">
                <span lang="ja" className="font-kanji text-xl font-bold text-white">
                  日
                </span>
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Nihongo<span className="text-(--color-primary-text)">pedia</span>
              </span>
            </Link>
          )}
          {title && backHref && (
            <span className="truncate text-lg font-extrabold">{title}</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isOnline ? (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 text-xs font-extrabold text-amber-800 dark:text-amber-300">
              <Icon name="wifi" className="text-sm" />
              <span className="hidden sm:inline">Mode Offline</span>
            </span>
          ) : offlineReady ? (
            <span
              title="Aplikasi sudah tersimpan di cache untuk belajar tanpa internet"
              className="hidden h-9 items-center gap-1 rounded-xl border border-(--color-green)/40 bg-(--color-green-soft) px-2.5 text-xs font-extrabold text-(--color-green-text) sm:inline-flex"
            >
              <Icon name="check" className="text-sm" />
              Siap Offline
            </span>
          ) : null}

          {canInstall && (
            <button
              type="button"
              onClick={() => {
                void promptInstall();
              }}
              aria-label="Pasang aplikasi Nihongopedia"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-2xl bg-(--color-primary) px-3 text-xs font-extrabold text-white shadow-[0_3px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-px"
            >
              <Icon name="download" className="text-base" />
              <span className="hidden sm:inline">Pasang</span>
            </button>
          )}

          <Link
            href="/about"
            aria-label="Tentang"
            aria-current={isAbout ? "page" : undefined}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-2xl border text-xl transition-all active:scale-95",
              isAbout
                ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text)"
                : "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:text-(--color-text)",
            )}
          >
            <Icon name="info" />
          </Link>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Pengaturan"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-2xl border border-(--color-border) bg-(--color-surface) text-xl text-(--color-muted) transition-all hover:text-(--color-text) active:scale-95"
          >
            <Icon name="settings" />
          </button>
        </div>
      </div>

      {settingsOpen && (
        <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      )}
    </header>
  );
}
