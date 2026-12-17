import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type MascotMood = "happy" | "wink" | "cheer" | "sad";

/**
 * HeroUsagi: Maskot utama Usagi (kelinci Jepang) memakai headphone biru & memegang kartu Kanji 学
 */
export function HeroUsagi({
  className = "",
  size,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 260 260"
      width={size}
      height={size}
      className={cn("select-none transition-transform duration-300 hover:scale-105", className)}
      role="img"
      aria-label="Maskot Usagi si Kelinci Pembelajar Nihongopedia"
    >
      <defs>
        <radialGradient id="usagi-ground-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--color-text)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="var(--color-text)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="usagi-headphone-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-blue)" />
          <stop offset="100%" stopColor="var(--color-blue-edge)" />
        </linearGradient>
        <linearGradient id="usagi-card-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-primary)" />
          <stop offset="100%" stopColor="var(--color-primary-edge)" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="130" cy="244" rx="76" ry="11" fill="url(#usagi-ground-shadow)" />

      {/* Headphone arc */}
      <path
        d="M 56 130 C 56 60, 204 60, 204 130"
        fill="none"
        stroke="#2d3748"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 62 130 C 62 68, 198 68, 198 130"
        fill="none"
        stroke="var(--color-blue)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Tall Bunny Ears (Usagi!) */}
      <g transform="rotate(-10 96 58)">
        <ellipse
          cx="96"
          cy="56"
          rx="18"
          ry="44"
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="3.5"
        />
        <ellipse cx="96" cy="58" rx="9" ry="30" fill="#ff8fa8" opacity="0.7" />
      </g>
      <g transform="rotate(10 164 58)">
        <ellipse
          cx="164"
          cy="56"
          rx="18"
          ry="44"
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="3.5"
        />
        <ellipse cx="164" cy="58" rx="9" ry="30" fill="#ff8fa8" opacity="0.7" />
      </g>

      {/* Cute fluffy body */}
      <ellipse
        cx="130"
        cy="196"
        rx="62"
        ry="48"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="3"
      />
      <ellipse cx="130" cy="202" rx="42" ry="32" fill="#ffe4e6" opacity="0.5" />

      {/* Bunny feet */}
      <ellipse
        cx="80"
        cy="235"
        rx="23"
        ry="14"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="3"
      />
      <ellipse cx="80" cy="235" rx="10" ry="6" fill="#ff8fa8" opacity="0.6" />
      <ellipse
        cx="180"
        cy="235"
        rx="23"
        ry="14"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="3"
      />
      <ellipse cx="180" cy="235" rx="10" ry="6" fill="#ff8fa8" opacity="0.6" />

      {/* Head */}
      <ellipse
        cx="130"
        cy="130"
        rx="70"
        ry="58"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="3.5"
      />

      {/* Big Kawaii Eyes */}
      <circle cx="100" cy="124" r="12" fill="#0f172a" />
      <circle cx="104" cy="120" r="4" fill="#ffffff" />
      <circle cx="97" cy="128" r="2" fill="#ffffff" />

      <circle cx="160" cy="124" r="12" fill="#0f172a" />
      <circle cx="156" cy="120" r="4" fill="#ffffff" />
      <circle cx="163" cy="128" r="2" fill="#ffffff" />

      {/* Rosy sakura cheeks */}
      <ellipse cx="78" cy="142" rx="14" ry="8.5" fill="#ff809b" opacity="0.55" />
      <ellipse cx="182" cy="142" rx="14" ry="8.5" fill="#ff809b" opacity="0.55" />

      {/* Cute pink bunny nose + ω smile */}
      <polygon points="130,137 124,131 136,131" fill="#ff6b8b" />
      <path
        d="M 118 142 Q 124 148 130 142 Q 136 148 142 142"
        fill="none"
        stroke="#20242c"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Blue Headphones */}
      <rect
        x="42"
        y="104"
        width="20"
        height="48"
        rx="10"
        fill="url(#usagi-headphone-grad)"
        stroke="#20242c"
        strokeWidth="3"
      />
      <rect x="46" y="110" width="8" height="36" rx="4" fill="#ffffff" opacity="0.4" />
      <rect
        x="198"
        y="104"
        width="20"
        height="48"
        rx="10"
        fill="url(#usagi-headphone-grad)"
        stroke="#20242c"
        strokeWidth="3"
      />
      <rect x="206" y="110" width="8" height="36" rx="4" fill="#ffffff" opacity="0.4" />

      {/* Red 3D Flashcard held by Usagi */}
      <g transform="rotate(-3 130 194)">
        <rect
          x="92"
          y="158"
          width="76"
          height="72"
          rx="18"
          fill="var(--color-primary-edge)"
        />
        <rect
          x="92"
          y="154"
          width="76"
          height="70"
          rx="18"
          fill="url(#usagi-card-grad)"
          stroke="#ffffff"
          strokeWidth="3"
        />
        <path
          d="M 98 160 L 162 160"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.5"
        />
        <text
          x="130"
          y="201"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="#ffffff"
          style={{ fontSize: "36px", fontWeight: 900 }}
        >
          学
        </text>
        <text
          x="130"
          y="216"
          textAnchor="middle"
          fill="#ffe4e6"
          style={{ fontSize: "11px", fontWeight: 800, letterSpacing: "0.06em" }}
        >
          がく
        </text>
      </g>

      {/* Cute white paws holding card */}
      <ellipse
        cx="94"
        cy="190"
        rx="14"
        ry="11"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="2.5"
      />
      <ellipse
        cx="166"
        cy="190"
        rx="14"
        ry="11"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="2.5"
      />

      {/* Golden sparkles + sakura heart */}
      <g fill="var(--color-gold)">
        <path d="M 38 48 L 41 56 L 49 59 L 41 62 L 38 70 L 35 62 L 27 59 L 35 56 Z" />
        <path
          d="M 218 50 L 220 55 L 225 57 L 220 59 L 218 64 L 216 59 L 211 57 L 216 55 Z"
          opacity="0.85"
        />
        <path
          d="M 224 94 C 224 90, 218 88, 218 92 C 218 96, 224 100, 224 100 C 224 100, 230 96, 230 92 C 230 88, 224 90, 224 94 Z"
          fill="#ff4b72"
        />
      </g>
    </svg>
  );
}

/**
 * Mascot: Compact Usagi (kelinci) icon with moods: happy | wink | cheer | sad
 */
export function Mascot({
  mood = "happy",
  className,
}: {
  mood?: MascotMood;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Maskot Usagi"
    >
      <ellipse
        cx="60"
        cy="111"
        rx="32"
        ry="5.5"
        className="fill-(--color-text)"
        opacity="0.06"
      />

      {/* Tall Bunny Ears */}
      <g transform="rotate(-10 44 28)">
        <ellipse
          cx="44"
          cy="28"
          rx="10"
          ry="23"
          className="fill-(--color-surface) stroke-(--color-text)"
          strokeWidth="3"
        />
        <ellipse
          cx="44"
          cy="29"
          rx="4.8"
          ry="14"
          className="fill-(--color-primary)"
          opacity="0.45"
        />
      </g>
      <g transform="rotate(10 76 28)">
        <ellipse
          cx="76"
          cy="28"
          rx="10"
          ry="23"
          className="fill-(--color-surface) stroke-(--color-text)"
          strokeWidth="3"
        />
        <ellipse
          cx="76"
          cy="29"
          rx="4.8"
          ry="14"
          className="fill-(--color-primary)"
          opacity="0.45"
        />
      </g>

      {/* Head */}
      <circle
        cx="60"
        cy="66"
        r="32"
        className="fill-(--color-surface) stroke-(--color-text)"
        strokeWidth="3"
      />

      {/* Eyes */}
      {mood === "wink" ? (
        <>
          <circle cx="48" cy="63" r="5" className="fill-(--color-text)" />
          <circle cx="49.5" cy="61.5" r="1.8" className="fill-(--color-surface)" />
          <path
            d="M 67 63 q 5 -5 10 0"
            className="stroke-(--color-text)"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="48" cy="63" r="5" className="fill-(--color-text)" />
          <circle cx="49.5" cy="61.5" r="1.8" className="fill-(--color-surface)" />
          <circle cx="72" cy="63" r="5" className="fill-(--color-text)" />
          <circle cx="73.5" cy="61.5" r="1.8" className="fill-(--color-surface)" />
        </>
      )}

      {/* Sad tear */}
      {mood === "sad" && (
        <path
          d="M 74 69 q -3 5 0 7 a 3 3 0 0 0 5 -2 q -2 -3 -5 -5 z"
          className="fill-(--color-blue)"
          opacity="0.85"
        />
      )}

      {/* Pink bunny nose */}
      <polygon points="60,72 56.5,68.5 63.5,68.5" className="fill-(--color-primary)" />

      {/* Mouth */}
      {mood === "cheer" ? (
        <path
          d="M 52 76 q 8 9 16 0"
          className="stroke-(--color-text)"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
      ) : mood === "sad" ? (
        <path
          d="M 53 79 q 7 -6 14 0"
          className="stroke-(--color-text)"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M 53 75 q 3.5 4 7 0 q 3.5 4 7 0"
          className="stroke-(--color-text)"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Cheeks */}
      <circle cx="40" cy="72" r="4" className="fill-(--color-primary)" opacity="0.35" />
      <circle cx="80" cy="72" r="4" className="fill-(--color-primary)" opacity="0.35" />

      {/* Little paws */}
      <circle
        cx="41"
        cy="98"
        r="7.5"
        className="fill-(--color-surface) stroke-(--color-text)"
        strokeWidth="2.6"
      />
      <circle
        cx="79"
        cy="98"
        r="7.5"
        className="fill-(--color-surface) stroke-(--color-text)"
        strokeWidth="2.6"
      />
    </svg>
  );
}

export function MascotTip({
  children,
  mood = "happy",
  className,
}: {
  children: ReactNode;
  mood?: MascotMood;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Mascot mood={mood} className="h-16 w-16 shrink-0" />
      <div className="relative rounded-2xl rounded-bl-sm border-2 border-(--color-border) bg-(--color-surface) px-4 py-2.5 text-sm font-bold">
        <span className="absolute bottom-3 left-[-7px] h-3 w-3 rotate-45 border-b-2 border-l-2 border-(--color-border) bg-(--color-surface)" />
        {children}
      </div>
    </div>
  );
}
