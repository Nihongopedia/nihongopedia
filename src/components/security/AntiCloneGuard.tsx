"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isAuthorizedHost, isFramed } from "@/lib/security";

const emptySubscribe = () => () => {};

function getSecurityBlockState(): "ok" | "unauthorized-host" | "framed" {
  if (typeof window === "undefined") return "ok";
  if (!isAuthorizedHost()) return "unauthorized-host";
  if (isFramed()) return "framed";
  return "ok";
}

function getServerSecurityState(): "ok" {
  return "ok";
}

export function AntiCloneGuard() {
  const state = useSyncExternalStore(
    emptySubscribe,
    getSecurityBlockState,
    getServerSecurityState,
  );

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      // Keep right-click working inside inputs and text fields
      if (tag === "input" || tag === "textarea" || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      // Block Save Page (Ctrl/Cmd+S) and View Source (Ctrl/Cmd+U)
      if (key === "s" || key === "u") {
        e.preventDefault();
      }
    };

    const onDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "img" || tag === "svg") {
        e.preventDefault();
      }
    };

    window.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("dragstart", onDragStart);

    return () => {
      window.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("dragstart", onDragStart);
    };
  }, []);

  if (state === "ok") return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Peringatan keaslian situs"
      className="fixed inset-0 z-200 flex items-center justify-center bg-(--color-bg)/95 p-6 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl border-2 border-(--color-danger) bg-(--color-surface) p-6 text-center shadow-2xl">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-(--color-primary) text-2xl font-black text-white shadow-[0_4px_0_0_var(--color-primary-edge)]">
          日
        </span>
        <h2 className="mt-4 text-xl font-extrabold text-(--color-text)">
          {state === "framed"
            ? "Tampilan Tersemat Tidak Diizinkan"
            : "Salinan Domain Tidak Resmi"}
        </h2>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-(--color-muted)">
          {state === "framed"
            ? "Demi keamanan dan kenyamanan belajar, Nihongopedia tidak dapat dijalankan di dalam bingkai situs lain."
            : "Halaman ini berjalan di luar domain resmi Nihongopedia. Buka situs resmi untuk mengakses seluruh materi dan fitur offline dengan aman."}
        </p>
        <a
          href="https://nihongopedia.vercel.app"
          target="_top"
          rel="noopener noreferrer"
          className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-(--color-primary) px-5 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_4px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-px"
        >
          Buka Situs Resmi Nihongopedia
        </a>
      </div>
    </div>
  );
}
