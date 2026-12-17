"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { JLPT_META } from "@/lib/jlpt";

export function QuickDictionarySearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/dictionary?q=${encodeURIComponent(trimmed)}` : "/dictionary");
  };

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={onSubmit} className="relative flex items-center">
        <span className="pointer-events-none absolute left-3.5 text-lg text-(--color-muted)">
          <Icon name="search" />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kanji: misal 'gaku', 'belajar', 'がく', atau '学'…"
          className="h-11 w-full rounded-2xl border-2 border-(--color-border) bg-(--color-surface) pl-10 pr-24 text-sm font-semibold text-(--color-text) outline-none transition-colors placeholder:font-normal placeholder:text-(--color-muted) focus:border-(--color-primary)"
        />
        <button
          type="submit"
          className="absolute right-1.5 h-8 cursor-pointer rounded-xl bg-(--color-primary) px-3 text-xs font-black text-white shadow-[0_2px_0_0_var(--color-primary-edge)] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          Cari
        </button>
      </form>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-(--color-muted)">
          <span>Pilih Level JLPT:</span>
          <Link
            href="/dictionary"
            className="inline-flex items-center gap-1 text-(--color-primary-text) hover:underline"
          >
            <span>Lihat Semua</span>
            <Icon name="arrow-right" className="text-xs" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {JLPT_META.map((item) => (
            <Link
              key={item.level}
              href={`/dictionary?level=${item.level}`}
              className="group rounded-xl border border-(--color-border) bg-(--color-surface) px-2.5 py-1 text-xs font-bold text-(--color-text) transition-all hover:border-(--color-primary) hover:text-(--color-primary) active:scale-95"
              title={`${item.label} (${item.count})`}
            >
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
