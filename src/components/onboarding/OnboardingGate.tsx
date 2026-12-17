"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "@/components/mascot/UsagiMascot";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { hydrateLocalDb } from "@/lib/localDb";
import { useUserProfile, type LearnerTrack } from "@/lib/profileStore";
import { isAuthorizedHost, isFramed } from "@/lib/security";

const emptySubscribe = () => () => {};

export function OnboardingGate() {
  const router = useRouter();
  const pathname = usePathname();
  const { profile, dbReady, saveOnboarding } = useUserProfile();

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedTrack, setSelectedTrack] = useState<LearnerTrack>("beginner");
  const [nameInput, setNameInput] = useState("");
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Hydrate IndexedDB <-> localStorage once on mount before evaluating onboarding
  useEffect(() => {
    void hydrateLocalDb();
  }, []);

  const blockedBySecurity = mounted && (!isAuthorizedHost() || isFramed());
  const shouldOpen = mounted && dbReady && !profile.onboardingDone && !blockedBySecurity;

  useEffect(() => {
    if (!shouldOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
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
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [shouldOpen]);

  useEffect(() => {
    if (shouldOpen && step === 2) {
      inputRef.current?.focus();
    }
  }, [shouldOpen, step]);

  if (!shouldOpen) return null;

  const finish = (track: LearnerTrack, name: string) => {
    saveOnboarding(track, name);
    setStep(1);
    setNameInput("");
    if (track === "beginner" && pathname !== "/kana") {
      router.push("/kana");
    }
  };

  const handleTrackPick = (track: LearnerTrack) => {
    setSelectedTrack(track);
    setStep(2);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    finish(selectedTrack, nameInput);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-110 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Perkenalan Nihongopedia"
    >
      <div className="absolute inset-0 bg-black/55 backdrop-blur-xs" />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-slide-up relative w-full max-w-md rounded-t-3xl border-2 border-(--color-border) bg-(--color-surface) p-6 shadow-2xl outline-none sm:rounded-3xl sm:p-7"
      >
        {/* Step indicator */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "h-2 rounded-full transition-all duration-200",
                step === 1 ? "w-7 bg-(--color-primary)" : "w-2 bg-(--color-green)",
              )}
            />
            <span
              className={cn(
                "h-2 rounded-full transition-all duration-200",
                step === 2 ? "w-7 bg-(--color-primary)" : "w-2 bg-(--color-border)",
              )}
            />
          </div>
          <span className="text-xs font-extrabold text-(--color-muted)">
            Langkah {step} dari 2
          </span>
        </div>

        {step === 1 ? (
          <div className="space-y-5 text-center">
            <div className="flex justify-center">
              <Mascot mood="happy" className="h-24 w-24" />
            </div>

            <div>
              <h2 className="text-2xl font-black tracking-tight text-(--color-text)">
                Halo, selamat datang!
              </h2>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-(--color-muted)">
                Biar aku bisa bantu arahkan jalur belajarmu, posisi bahasa Jepangmu sekarang di mana?
              </p>
            </div>

            <div className="space-y-3 text-left">
              <button
                type="button"
                onClick={() => handleTrackPick("beginner")}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-(--color-primary) bg-(--color-primary-soft)/65 p-4 text-left shadow-[0_4px_0_0_var(--color-primary)] transition-all hover:brightness-98 active:translate-y-0.5 active:shadow-[0_1px_0_0_var(--color-primary)]"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    lang="ja"
                    className="font-kanji grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-(--color-primary) text-2xl font-black text-white shadow-[0_2px_0_0_var(--color-primary-edge)]"
                  >
                    あ
                  </span>
                  <div>
                    <p className="text-base font-extrabold text-(--color-text)">
                      Pemula nol
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-(--color-muted)">
                      Belum bisa baca Hiragana dan Katakana. Arahkan aku mulai dari dasar.
                    </p>
                  </div>
                </div>
                <Icon
                  name="arrow-right"
                  className="shrink-0 text-lg text-(--color-primary-text) transition-transform group-hover:translate-x-0.5"
                />
              </button>

              <button
                type="button"
                onClick={() => handleTrackPick("intermediate")}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-(--color-border) bg-(--color-surface) p-4 text-left shadow-[0_4px_0_0_var(--color-border)] transition-all hover:border-(--color-blue) hover:bg-(--color-blue-soft)/40 active:translate-y-0.5 active:shadow-[0_1px_0_0_var(--color-border)]"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    lang="ja"
                    className="font-kanji grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-(--color-blue) text-2xl font-black text-white shadow-[0_2px_0_0_var(--color-blue-edge)]"
                  >
                    漢
                  </span>
                  <div>
                    <p className="text-base font-extrabold text-(--color-text)">
                      Sudah bisa Hiragana &amp; Katakana
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-(--color-muted)">
                      Siap langsung jelajah Kanji, Kuis, Flashcards, dan Listening JLPT.
                    </p>
                  </div>
                </div>
                <Icon
                  name="arrow-right"
                  className="shrink-0 text-lg text-(--color-muted) transition-transform group-hover:translate-x-0.5 group-hover:text-(--color-blue-text)"
                />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 text-center">
            <div className="flex justify-center">
              <Mascot mood="wink" className="h-24 w-24" />
            </div>

            <div>
              <h2 className="text-2xl font-black tracking-tight text-(--color-text)">
                Boleh aku panggil siapa?
              </h2>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-(--color-muted)">
                Cukup nama panggilan singkat biar lebih akrab. Data ini disimpan aman di perangkatmu saja.
              </p>
            </div>

            <div>
              <label htmlFor="np-onboarding-name" className="sr-only">
                Nama panggilan
              </label>
              <input
                ref={inputRef}
                id="np-onboarding-name"
                type="text"
                maxLength={24}
                autoComplete="given-name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Misal: Raka, Nadia, atau nama panggilanmu"
                className="h-13 w-full rounded-2xl border-2 border-(--color-border) bg-(--color-soft) px-4 text-center text-base font-bold text-(--color-text) outline-none transition-colors placeholder:font-medium placeholder:text-(--color-muted) focus:border-(--color-primary) focus:bg-(--color-surface)"
              />
            </div>

            <div className="space-y-2.5">
              <Button type="submit" size="lg" className="w-full">
                <span>
                  {selectedTrack === "beginner"
                    ? "Mulai Belajar Hiragana & Katakana"
                    : "Mulai Jelajah Nihongopedia"}
                </span>
                <Icon name="arrow-right" className="text-lg" />
              </Button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-extrabold text-(--color-muted) hover:text-(--color-text)"
                >
                  <Icon name="arrow-left" className="text-sm" />
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => finish(selectedTrack, "")}
                  className="cursor-pointer text-xs font-extrabold text-(--color-muted) hover:text-(--color-text) hover:underline"
                >
                  Lewati nama
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
