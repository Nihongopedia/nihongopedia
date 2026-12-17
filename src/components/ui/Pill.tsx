import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface PillProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export function Pill({ selected, className, children, ...rest }: PillProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-12 min-w-12 cursor-pointer items-center justify-center rounded-2xl px-5 text-lg font-extrabold",
        "border-2 transition-all duration-100 select-none active:translate-y-[2px]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)",
        selected
          ? "border-(--color-primary) bg-(--color-primary-soft) text-(--color-primary-text) shadow-[0_3px_0_0_var(--color-primary)]"
          : "border-(--color-border) bg-(--color-surface) text-(--color-text) shadow-[0_3px_0_0_var(--color-border)] hover:bg-(--color-soft)",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
