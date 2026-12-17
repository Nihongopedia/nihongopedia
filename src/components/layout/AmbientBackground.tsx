export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-(--color-primary) opacity-[0.07] blur-3xl" />
      <div className="absolute -right-28 top-32 h-80 w-80 rounded-full bg-(--color-primary) opacity-[0.05] blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-(--color-primary) opacity-[0.06] blur-3xl" />
      <svg className="absolute inset-0 h-full w-full opacity-[0.5]">
        <defs>
          <pattern
            id="np-dots"
            x="0"
            y="0"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1.5" className="fill-(--color-border)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#np-dots)" />
      </svg>
      <span
        lang="ja"
        className="font-kanji absolute -right-6 top-24 select-none text-[12rem] font-bold leading-none text-(--color-text) opacity-[0.03]"
      >
        学
      </span>
    </div>
  );
}
