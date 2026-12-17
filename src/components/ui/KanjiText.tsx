import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function KanjiText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span lang="ja" className={cn("font-kanji", className)}>
      {children}
    </span>
  );
}
