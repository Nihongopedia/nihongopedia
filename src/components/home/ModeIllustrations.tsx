export function ListeningIllustration() {
  return (
    <svg
      viewBox="0 0 240 180"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Ujian Pendengaran Dialog Jepang"
    >
      <defs>
        <linearGradient id="listen-headphone-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-blue)" />
          <stop offset="100%" stopColor="var(--color-blue-edge)" />
        </linearGradient>
        <linearGradient id="listen-bubble-blue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-blue-soft)" />
          <stop offset="100%" stopColor="var(--color-surface)" />
        </linearGradient>
        <linearGradient id="listen-bubble-purple" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-purple-soft)" />
          <stop offset="100%" stopColor="var(--color-surface)" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="164" rx="76" ry="10" className="fill-(--color-text)" opacity="0.08" />
      <g transform="translate(18, 22)">
        <rect x="0" y="4" width="84" height="54" rx="18" fill="var(--color-blue-edge)" opacity="0.5" />
        <rect
          x="0"
          y="0"
          width="84"
          height="54"
          rx="18"
          fill="url(#listen-bubble-blue)"
          stroke="var(--color-blue)"
          strokeWidth="3.5"
        />
        <path
          d="M 60 52 L 72 66 L 46 52 Z"
          fill="var(--color-surface)"
          stroke="var(--color-blue)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect x="44" y="46" width="22" height="7" fill="var(--color-surface)" />
        <text
          x="42"
          y="36"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-blue-edge)"
          style={{ fontSize: "22px", fontWeight: 900 }}
        >
          日本
        </text>
      </g>
      <g transform="translate(138, 14)">
        <rect x="0" y="4" width="80" height="54" rx="18" fill="var(--color-purple-edge)" opacity="0.5" />
        <rect
          x="0"
          y="0"
          width="80"
          height="54"
          rx="18"
          fill="url(#listen-bubble-purple)"
          stroke="var(--color-purple)"
          strokeWidth="3.5"
        />
        <path
          d="M 24 52 L 12 66 L 38 52 Z"
          fill="var(--color-surface)"
          stroke="var(--color-purple)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect x="20" y="46" width="22" height="7" fill="var(--color-surface)" />
        <text
          x="40"
          y="37"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-purple-edge)"
          style={{ fontSize: "26px", fontWeight: 900 }}
        >
          聴
        </text>
      </g>
      <path
        d="M 64 122 C 64 64, 176 64, 176 122"
        fill="none"
        stroke="var(--color-blue-edge)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M 68 122 C 68 72, 172 72, 172 122"
        fill="none"
        stroke="url(#listen-headphone-grad)"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <g stroke="var(--color-blue)" strokeWidth="3.5" strokeLinecap="round">
        <path d="M 28 108 C 24 116, 24 128, 28 136" opacity="0.6" />
        <path d="M 20 102 C 14 114, 14 130, 20 142" opacity="0.4" />
      </g>
      <g stroke="var(--color-purple)" strokeWidth="3.5" strokeLinecap="round">
        <path d="M 212 108 C 216 116, 216 128, 212 136" opacity="0.6" />
        <path d="M 220 102 C 226 114, 226 130, 220 142" opacity="0.4" />
      </g>
      <g transform="translate(50, 102)">
        <rect x="0" y="4" width="26" height="50" rx="12" fill="var(--color-blue-edge)" />
        <rect
          x="0"
          y="0"
          width="26"
          height="50"
          rx="12"
          fill="url(#listen-headphone-grad)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <rect x="6" y="8" width="14" height="34" rx="7" fill="var(--color-surface)" />
        <circle cx="13" cy="25" r="4" fill="var(--color-blue)" />
      </g>
      <g transform="translate(164, 102)">
        <rect x="0" y="4" width="26" height="50" rx="12" fill="var(--color-blue-edge)" />
        <rect
          x="0"
          y="0"
          width="26"
          height="50"
          rx="12"
          fill="url(#listen-headphone-grad)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <rect x="6" y="8" width="14" height="34" rx="7" fill="var(--color-surface)" />
        <circle cx="13" cy="25" r="4" fill="var(--color-blue)" />
      </g>
      <g transform="translate(94, 116)">
        <rect
          x="0"
          y="0"
          width="52"
          height="28"
          rx="14"
          fill="var(--color-surface)"
          stroke="var(--color-border)"
          strokeWidth="2.5"
        />
        <rect x="10" y="8" width="4" height="12" rx="2" fill="var(--color-blue)" />
        <rect x="18" y="5" width="4" height="18" rx="2" fill="var(--color-green)" />
        <rect x="26" y="9" width="4" height="10" rx="2" fill="var(--color-gold)" />
        <rect x="34" y="6" width="4" height="16" rx="2" fill="var(--color-primary)" />
        <rect x="42" y="10" width="4" height="8" rx="2" fill="var(--color-purple)" />
      </g>
      <g fill="var(--color-gold)">
        <rect x="114" y="32" width="12" height="3.5" rx="1.75" />
        <line
          x1="124"
          y1="56"
          x2="132"
          y2="48"
          stroke="var(--color-gold)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function MatchIllustration() {
  return (
    <svg
      viewBox="0 0 200 160"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Match Card"
    >
      <defs>
        <linearGradient id="match-card-1" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-primary)" />
          <stop offset="100%" stopColor="var(--color-primary-edge)" />
        </linearGradient>
        <linearGradient id="match-card-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-surface)" />
          <stop offset="100%" stopColor="var(--color-soft)" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="148" rx="72" ry="9" className="fill-(--color-text)" opacity="0.08" />
      <path
        d="M 84 80 C 100 68, 100 92, 116 80"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="3.5"
        strokeDasharray="4 4"
      />
      <g transform="rotate(-7 66 84)">
        <rect x="26" y="44" width="74" height="84" rx="18" fill="var(--color-primary-edge)" />
        <rect
          x="26"
          y="38"
          width="74"
          height="84"
          rx="18"
          fill="url(#match-card-1)"
          stroke="#ffffff"
          strokeWidth="3"
        />
        <path
          d="M 34 46 L 92 46"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.5"
        />
        <text
          x="63"
          y="95"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="#ffffff"
          style={{ fontSize: "42px", fontWeight: 900 }}
        >
          愛
        </text>
      </g>
      <g transform="rotate(7 134 84)">
        <rect x="100" y="44" width="74" height="84" rx="18" fill="var(--color-border)" />
        <rect
          x="100"
          y="38"
          width="74"
          height="84"
          rx="18"
          fill="url(#match-card-2)"
          stroke="var(--color-primary)"
          strokeWidth="3"
        />
        <rect x="100" y="38" width="74" height="14" rx="7" fill="var(--color-primary-soft)" />
        <text
          x="137"
          y="92"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-primary)"
          style={{ fontSize: "26px", fontWeight: 800 }}
        >
          あい
        </text>
        <text
          x="137"
          y="110"
          textAnchor="middle"
          fill="var(--color-muted)"
          style={{ fontFamily: "var(--font-sans)", fontSize: "11px", fontWeight: 700 }}
        >
          cinta
        </text>
      </g>
      <g transform="translate(100, 68)">
        <circle cx="0" cy="0" r="13" fill="var(--color-gold)" />
        <path d="M 0 -7 L 2 -2 L 7 0 L 2 2 L 0 7 L -2 2 L -7 0 L -2 -2 Z" fill="#ffffff" />
      </g>
      <g fill="var(--color-gold)">
        <polygon
          points="28,26 31,32 37,33 32,37 34,43 28,40 23,43 24,37 20,33 26,32"
          opacity="0.85"
        />
        <polygon
          points="172,22 174,27 180,28 175,32 177,37 172,34 167,37 169,32 165,28 170,27"
          opacity="0.75"
        />
        <circle cx="98" cy="30" r="3" fill="var(--color-green)" />
        <circle cx="106" cy="118" r="2.5" fill="var(--color-blue)" />
      </g>
    </svg>
  );
}

export function QuizIllustration() {
  return (
    <svg
      viewBox="0 0 200 160"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Kuis Pilihan Ganda"
    >
      <defs>
        <linearGradient id="quiz-podium-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-surface)" />
          <stop offset="100%" stopColor="var(--color-soft)" />
        </linearGradient>
        <linearGradient id="quiz-star-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-gold)" />
          <stop offset="100%" stopColor="var(--color-gold-edge)" />
        </linearGradient>
        <linearGradient id="quiz-check-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-green)" />
          <stop offset="100%" stopColor="var(--color-green-edge)" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="148" rx="72" ry="9" className="fill-(--color-text)" opacity="0.08" />
      <g>
        <circle cx="56" cy="38" r="3.5" fill="var(--color-blue)" />
        <circle cx="144" cy="36" r="3" fill="var(--color-primary)" />
        <rect
          x="36"
          y="46"
          width="7"
          height="4"
          rx="1"
          fill="var(--color-gold)"
          transform="rotate(24 39 48)"
        />
        <rect
          x="158"
          y="44"
          width="8"
          height="4"
          rx="1"
          fill="var(--color-purple)"
          transform="rotate(-28 162 46)"
        />
        <polygon
          points="48,22 51,28 57,29 52,33 54,39 48,36 43,39 45,33 40,29 46,28"
          fill="var(--color-gold)"
          opacity="0.8"
        />
        <polygon
          points="152,20 154,25 159,26 155,30 157,35 152,32 147,35 149,30 145,26 150,25"
          fill="var(--color-gold)"
          opacity="0.8"
        />
      </g>
      <g transform="translate(68, 38)">
        <path
          d="M 0 -22 L 6 -6 L 23 -6 L 10 4 L 14 20 L 0 10 L -14 20 L -10 4 L -23 -6 L -6 -6 Z"
          fill="var(--color-gold-edge)"
          transform="translate(0, 3)"
        />
        <path
          d="M 0 -22 L 6 -6 L 23 -6 L 10 4 L 14 20 L 0 10 L -14 20 L -10 4 L -23 -6 L -6 -6 Z"
          fill="url(#quiz-star-grad)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <circle cx="-5" cy="0" r="2" fill="#2d3748" />
        <circle cx="5" cy="0" r="2" fill="#2d3748" />
        <path
          d="M -3 4 C 0 7, 0 7, 3 4"
          fill="none"
          stroke="#2d3748"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
      <g transform="translate(132, 42)">
        <circle cx="0" cy="3" r="17" fill="var(--color-green-edge)" />
        <circle cx="0" cy="0" r="17" fill="url(#quiz-check-grad)" stroke="#ffffff" strokeWidth="2.5" />
        <path
          d="M -7 0 L -2 5 L 8 -5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g transform="translate(30, 68)">
        <rect x="0" y="8" width="140" height="64" rx="24" fill="var(--color-border)" />
        <rect
          x="0"
          y="0"
          width="140"
          height="66"
          rx="24"
          fill="url(#quiz-podium-grad)"
          stroke="var(--color-border)"
          strokeWidth="3"
        />
        <g transform="translate(18, 12)">
          <circle cx="16" cy="18" r="14" fill="var(--color-blue-edge)" />
          <circle cx="16" cy="15" r="14" fill="var(--color-blue)" stroke="#ffffff" strokeWidth="1.5" />
          <text x="16" y="20" textAnchor="middle" fill="#ffffff" style={{ fontSize: "13px", fontWeight: 900 }}>
            A
          </text>
        </g>
        <g transform="translate(48, 12)">
          <circle cx="16" cy="18" r="14" fill="var(--color-green-edge)" />
          <circle cx="16" cy="15" r="14" fill="var(--color-green)" stroke="#ffffff" strokeWidth="1.5" />
          <text x="16" y="20" textAnchor="middle" fill="#ffffff" style={{ fontSize: "13px", fontWeight: 900 }}>
            B
          </text>
        </g>
        <g transform="translate(78, 12)">
          <circle cx="16" cy="18" r="14" fill="var(--color-gold-edge)" />
          <circle cx="16" cy="15" r="14" fill="var(--color-gold)" stroke="#ffffff" strokeWidth="1.5" />
          <text x="16" y="20" textAnchor="middle" fill="#2d3748" style={{ fontSize: "13px", fontWeight: 900 }}>
            C
          </text>
        </g>
        <g transform="translate(108, 12)">
          <circle cx="16" cy="18" r="14" fill="var(--color-primary-edge)" />
          <circle cx="16" cy="15" r="14" fill="var(--color-primary)" stroke="#ffffff" strokeWidth="1.5" />
          <text x="16" y="20" textAnchor="middle" fill="#ffffff" style={{ fontSize: "13px", fontWeight: 900 }}>
            D
          </text>
        </g>
        <rect x="44" y="44" width="52" height="16" rx="8" fill="var(--color-primary-soft)" />
        <text
          x="70"
          y="56"
          textAnchor="middle"
          fill="var(--color-primary)"
          style={{ fontSize: "10px", fontWeight: 900, letterSpacing: "0.1em" }}
        >
          KUIS
        </text>
      </g>
    </svg>
  );
}

export function FlashcardsIllustration() {
  return (
    <svg
      viewBox="0 0 200 160"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Flashcards Kanji"
    >
      <defs>
        <linearGradient id="flash-active-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-surface)" />
          <stop offset="100%" stopColor="var(--color-primary-soft)" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="148" rx="72" ry="9" className="fill-(--color-text)" opacity="0.08" />
      <g transform="translate(42, 70)">
        <rect x="0" y="0" width="116" height="66" rx="16" fill="var(--color-border)" />
        <rect x="8" y="-6" width="22" height="10" rx="4" fill="var(--color-purple)" />
      </g>
      <g transform="translate(42, 58)">
        <rect x="0" y="4" width="116" height="66" rx="16" fill="var(--color-border)" />
        <rect
          x="0"
          y="0"
          width="116"
          height="66"
          rx="16"
          fill="var(--color-surface)"
          stroke="var(--color-border)"
          strokeWidth="2.5"
        />
        <rect x="34" y="-6" width="22" height="10" rx="4" fill="var(--color-blue)" />
      </g>
      <g transform="translate(42, 46)">
        <rect x="0" y="4" width="116" height="66" rx="16" fill="var(--color-border)" />
        <rect
          x="0"
          y="0"
          width="116"
          height="66"
          rx="16"
          fill="var(--color-surface)"
          stroke="var(--color-border)"
          strokeWidth="2.5"
        />
        <rect x="60" y="-6" width="22" height="10" rx="4" fill="var(--color-green)" />
      </g>
      <g transform="rotate(-6 100 66)">
        <rect x="38" y="32" width="120" height="76" rx="18" fill="var(--color-primary-edge)" opacity="0.3" />
        <rect
          x="38"
          y="26"
          width="120"
          height="76"
          rx="18"
          fill="url(#flash-active-grad)"
          stroke="var(--color-primary)"
          strokeWidth="3"
        />
        <rect x="48" y="20" width="26" height="10" rx="4" fill="var(--color-primary)" />
        <path
          d="M 142 38 C 146 38, 148 42, 146 46 L 140 46"
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <polygon points="144,48 139,46 142,43" fill="var(--color-primary)" />
        <text
          x="96"
          y="74"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-primary)"
          style={{ fontSize: "38px", fontWeight: 900 }}
        >
          本
        </text>
        <text
          x="96"
          y="92"
          textAnchor="middle"
          fill="var(--color-muted)"
          style={{ fontSize: "12px", fontWeight: 800 }}
        >
          ほん · buku
        </text>
      </g>
      <g fill="var(--color-gold)">
        <path d="M 28 42 L 30 47 L 35 49 L 30 51 L 28 56 L 26 51 L 21 49 L 26 47 Z" />
        <circle cx="174" cy="48" r="3" />
        <circle cx="168" cy="116" r="2.5" />
      </g>
    </svg>
  );
}

export function SavedIllustration() {
  return (
    <svg
      viewBox="0 0 200 160"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Kata Tersimpan dan Pencapaian"
    >
      <defs>
        <linearGradient id="save-star-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-gold)" />
          <stop offset="100%" stopColor="var(--color-gold-edge)" />
        </linearGradient>
        <linearGradient id="save-ribbon-blue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-blue)" />
          <stop offset="100%" stopColor="var(--color-blue-edge)" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="148" rx="72" ry="9" className="fill-(--color-text)" opacity="0.08" />
      <g transform="translate(100, 96)">
        <path
          d="M -32 0 L -42 42 L -28 34 L -14 42 L -20 0 Z"
          fill="var(--color-green)"
          stroke="var(--color-green-edge)"
          strokeWidth="2"
        />
        <path
          d="M 20 0 L 14 42 L 28 34 L 42 42 L 32 0 Z"
          fill="var(--color-primary)"
          stroke="var(--color-primary-edge)"
          strokeWidth="2"
        />
        <path
          d="M -12 0 L -16 46 L 0 36 L 16 46 L 12 0 Z"
          fill="url(#save-ribbon-blue)"
          stroke="var(--color-blue-edge)"
          strokeWidth="2"
        />
      </g>
      <g transform="translate(100, 68)">
        <path
          d="M 0 -48 L 14 -14 L 50 -14 L 21 8 L 31 44 L 0 22 L -31 44 L -21 8 L -50 -14 L -14 -14 Z"
          fill="var(--color-gold-edge)"
          transform="translate(0, 5)"
        />
        <path
          d="M 0 -48 L 14 -14 L 50 -14 L 21 8 L 31 44 L 0 22 L -31 44 L -21 8 L -50 -14 L -14 -14 Z"
          fill="url(#save-star-grad)"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="-11" cy="-2" r="4.5" fill="#2d3748" />
        <circle cx="-9" cy="-4" r="1.5" fill="#ffffff" />
        <circle cx="11" cy="-2" r="4.5" fill="#2d3748" />
        <circle cx="13" cy="-4" r="1.5" fill="#ffffff" />
        <ellipse cx="-18" cy="4" rx="5" ry="3" fill="#ff708f" opacity="0.6" />
        <ellipse cx="18" cy="4" rx="5" ry="3" fill="#ff708f" opacity="0.6" />
        <path
          d="M -7 6 C 0 13, 0 13, 7 6"
          fill="none"
          stroke="#2d3748"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g>
        <path
          d="M 38 32 C 38 27, 31 24, 31 29 C 31 34, 38 40, 38 40 C 38 40, 45 34, 45 29 C 45 24, 38 27, 38 32 Z"
          fill="var(--color-primary)"
        />
        <path
          d="M 162 26 L 164 31 L 169 32 L 165 36 L 166 41 L 162 38 L 157 41 L 159 36 L 155 32 L 160 31 Z"
          fill="var(--color-gold)"
        />
        <circle cx="34" cy="68" r="3" fill="var(--color-blue)" />
        <circle cx="168" cy="62" r="2.5" fill="var(--color-green)" />
      </g>
    </svg>
  );
}

export function DictionaryIllustration() {
  return (
    <svg
      viewBox="0 0 240 180"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Kamus dan Galeri Kanji"
    >
      <defs>
        <linearGradient id="dict-cover-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--color-blue)" />
          <stop offset="100%" stopColor="var(--color-blue-edge)" />
        </linearGradient>
        <linearGradient id="dict-page-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-surface)" />
          <stop offset="100%" stopColor="var(--color-soft)" />
        </linearGradient>
        <linearGradient id="dict-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-gold)" />
          <stop offset="100%" stopColor="var(--color-gold-edge)" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="164" rx="86" ry="10" className="fill-(--color-text)" opacity="0.08" />
      <g transform="translate(24, 72)">
        <path
          d="M 10 74 C 50 68, 90 74, 96 74 C 102 74, 142 68, 182 74 L 186 64 C 146 58, 102 64, 96 64 C 90 64, 46 58, 6 64 Z"
          fill="var(--color-blue-edge)"
        />
        <rect x="4" y="62" width="184" height="14" rx="7" fill="url(#dict-cover-grad)" />
      </g>
      <g transform="translate(28, 56)">
        <path
          d="M 6 68 C 36 64, 76 68, 88 72 L 88 12 C 76 8, 36 4, 6 8 Z"
          fill="var(--color-border)"
        />
        <path
          d="M 6 64 C 36 60, 76 64, 88 68 L 88 8 C 76 4, 36 0, 6 4 Z"
          fill="url(#dict-page-grad)"
          stroke="var(--color-border)"
          strokeWidth="2.5"
        />
        <line x1="20" y1="18" x2="72" y2="18" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="20" y1="28" x2="68" y2="28" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="20" y1="38" x2="74" y2="38" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="20" y1="48" x2="52" y2="48" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <path d="M 24 64 L 24 86 L 32 78 L 40 86 L 40 64 Z" fill="var(--color-primary)" />
      </g>
      <g transform="translate(120, 56)">
        <path
          d="M 4 72 C 16 68, 56 64, 86 68 L 86 8 C 56 4, 16 8, 4 12 Z"
          fill="var(--color-border)"
        />
        <path
          d="M 4 68 C 16 64, 56 60, 86 64 L 86 4 C 56 0, 16 4, 4 8 Z"
          fill="url(#dict-page-grad)"
          stroke="var(--color-border)"
          strokeWidth="2.5"
        />
        <line x1="18" y1="18" x2="70" y2="18" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="18" y1="28" x2="64" y2="28" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="18" y1="38" x2="72" y2="38" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="18" y1="48" x2="48" y2="48" stroke="var(--color-border)" strokeWidth="3" strokeLinecap="round" />
        <path d="M 54 64 L 54 84 L 62 78 L 70 84 L 70 64 Z" fill="var(--color-gold)" />
      </g>
      <g transform="translate(82, 14)">
        <circle cx="20" cy="20" r="28" fill="var(--color-gold)" opacity="0.18" />
        <circle cx="56" cy="18" r="26" fill="var(--color-gold)" opacity="0.18" />
        <text
          x="20"
          y="34"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="url(#dict-gold-grad)"
          stroke="var(--color-surface)"
          strokeWidth="1.5"
          style={{ fontSize: "38px", fontWeight: 900 }}
        >
          辞
        </text>
        <text
          x="58"
          y="34"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="url(#dict-gold-grad)"
          stroke="var(--color-surface)"
          strokeWidth="1.5"
          style={{ fontSize: "38px", fontWeight: 900 }}
        >
          書
        </text>
      </g>
      <g transform="translate(162, 92) rotate(-22)">
        <ellipse cx="22" cy="22" rx="22" ry="22" fill="var(--color-primary-edge)" opacity="0.3" />
        <rect x="18" y="44" width="8" height="24" rx="4" fill="var(--color-primary-edge)" />
        <rect x="18" y="42" width="8" height="24" rx="4" fill="var(--color-primary)" />
        <circle cx="22" cy="20" r="20" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="4" />
        <circle cx="22" cy="20" r="16" fill="var(--color-blue-soft)" opacity="0.5" />
        <path d="M 12 16 A 14 14 0 0 1 24 8" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        <text
          x="22"
          y="26"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-primary)"
          style={{ fontSize: "14px", fontWeight: 900 }}
        >
          文
        </text>
      </g>
      <g fill="var(--color-gold)">
        <polygon points="56,24 58,29 64,30 59,34 61,39 56,36 51,39 53,34 48,30 54,29" />
        <polygon
          points="186,36 188,40 193,41 189,44 191,48 186,46 182,48 184,44 180,41 185,40"
          opacity="0.8"
        />
      </g>
    </svg>
  );
}

export function KanaIllustration() {
  return (
    <svg
      viewBox="0 0 240 180"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Belajar Huruf Hiragana dan Katakana"
    >
      <defs>
        <linearGradient id="kana-hira-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-primary)" />
          <stop offset="100%" stopColor="var(--color-primary-edge)" />
        </linearGradient>
        <linearGradient id="kana-kata-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-blue)" />
          <stop offset="100%" stopColor="var(--color-blue-edge)" />
        </linearGradient>
        <linearGradient id="kana-green-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-green)" />
          <stop offset="100%" stopColor="var(--color-green-edge)" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="120" cy="162" rx="86" ry="10" className="fill-(--color-text)" opacity="0.08" />

      {/* Connecting curved guide */}
      <path
        d="M 88 94 Q 120 66 152 94"
        fill="none"
        stroke="var(--color-border)"
        strokeWidth="3.5"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />

      {/* Left 3D Tile: Hiragana あ */}
      <g transform="translate(26, 30) rotate(-7 46 56)">
        <rect x="0" y="7" width="90" height="106" rx="22" fill="var(--color-primary-edge)" />
        <rect
          x="0"
          y="0"
          width="90"
          height="106"
          rx="22"
          fill="url(#kana-hira-grad)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <rect x="10" y="10" width="70" height="68" rx="14" fill="var(--color-surface)" opacity="0.96" />
        <text
          x="45"
          y="60"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-primary-text)"
          style={{ fontSize: "46px", fontWeight: 900 }}
        >
          あ
        </text>
        <text
          x="45"
          y="96"
          textAnchor="middle"
          fill="#ffffff"
          style={{ fontSize: "13px", fontWeight: 900, letterSpacing: "0.06em" }}
        >
          HIRAGANA
        </text>
      </g>

      {/* Right 3D Tile: Katakana ア */}
      <g transform="translate(124, 34) rotate(7 46 56)">
        <rect x="0" y="7" width="90" height="106" rx="22" fill="var(--color-blue-edge)" />
        <rect
          x="0"
          y="0"
          width="90"
          height="106"
          rx="22"
          fill="url(#kana-kata-grad)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <rect x="10" y="10" width="70" height="68" rx="14" fill="var(--color-surface)" opacity="0.96" />
        <text
          x="45"
          y="60"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-blue-text)"
          style={{ fontSize: "46px", fontWeight: 900 }}
        >
          ア
        </text>
        <text
          x="45"
          y="96"
          textAnchor="middle"
          fill="#ffffff"
          style={{ fontSize: "13px", fontWeight: 900, letterSpacing: "0.06em" }}
        >
          KATAKANA
        </text>
      </g>

      {/* Center Beginner Sprout / Badge */}
      <g transform="translate(100, 114)">
        <circle cx="20" cy="24" r="20" fill="var(--color-green-edge)" />
        <circle
          cx="20"
          cy="20"
          r="20"
          fill="url(#kana-green-grad)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />
        <text
          x="20"
          y="25"
          textAnchor="middle"
          fill="#ffffff"
          style={{ fontSize: "15px", fontWeight: 900 }}
        >
          a
        </text>
      </g>

      {/* Sparkles */}
      <g fill="var(--color-gold)">
        <polygon points="120,14 122,20 128,21 123,25 125,31 120,28 115,31 117,25 112,21 118,20" />
        <circle cx="20" cy="40" r="4" fill="var(--color-primary)" opacity="0.55" />
        <circle cx="222" cy="44" r="4" fill="var(--color-blue)" opacity="0.55" />
      </g>
    </svg>
  );
}

export function KanjiDojoIllustration() {
  return (
    <svg
      viewBox="0 0 240 180"
      className="select-none transition-transform duration-300 hover:scale-105"
      role="img"
      aria-label="Ilustrasi Kanji Dojo Latihan Menulis Goresan"
    >
      <defs>
        <linearGradient id="dojo-board-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--color-surface)" />
          <stop offset="100%" stopColor="var(--color-soft)" />
        </linearGradient>
        <linearGradient id="dojo-brush-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--color-primary)" />
          <stop offset="100%" stopColor="var(--color-primary-edge)" />
        </linearGradient>
      </defs>

      <ellipse cx="120" cy="162" rx="82" ry="10" className="fill-(--color-text)" opacity="0.08" />

      {/* Practice Grid Sheet */}
      <g transform="translate(52, 20)">
        <rect x="0" y="7" width="124" height="128" rx="22" fill="var(--color-border)" />
        <rect
          x="0"
          y="0"
          width="124"
          height="128"
          rx="22"
          fill="url(#dojo-board-grad)"
          stroke="var(--color-border)"
          strokeWidth="3"
        />
        {/* Traditional cross & diagonal guides */}
        <line x1="62" y1="14" x2="62" y2="114" stroke="var(--color-border)" strokeWidth="2" strokeDasharray="5 5" />
        <line x1="14" y1="64" x2="110" y2="64" stroke="var(--color-border)" strokeWidth="2" strokeDasharray="5 5" />
        <rect x="14" y="14" width="96" height="100" rx="12" fill="none" stroke="var(--color-border)" strokeWidth="2" />

        {/* Bold Kanji 書 */}
        <text
          x="62"
          y="88"
          textAnchor="middle"
          lang="ja"
          className="font-kanji"
          fill="var(--color-primary-text)"
          style={{ fontSize: "72px", fontWeight: 900 }}
        >
          書
        </text>
      </g>

      {/* Stylized Brush / Stylus */}
      <g transform="translate(160, 42) rotate(24)">
        <rect x="6" y="4" width="18" height="86" rx="9" fill="var(--color-primary-edge)" opacity="0.45" />
        <rect x="4" y="0" width="18" height="86" rx="9" fill="url(#dojo-brush-grad)" stroke="#ffffff" strokeWidth="2" />
        <rect x="4" y="70" width="18" height="12" rx="3" fill="var(--color-gold)" />
        <path d="M 6 82 L 20 82 L 13 108 Z" fill="var(--color-text)" />
      </g>

      {/* Stroke step badge */}
      <g transform="translate(30, 108)">
        <circle cx="18" cy="22" r="18" fill="var(--color-green-edge)" />
        <circle cx="18" cy="18" r="18" fill="var(--color-green)" stroke="#ffffff" strokeWidth="2.5" />
        <text
          x="18"
          y="23"
          textAnchor="middle"
          fill="#ffffff"
          style={{ fontSize: "15px", fontWeight: 900 }}
        >
          1-10
        </text>
      </g>
    </svg>
  );
}
