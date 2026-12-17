"use client";

import HanziWriter from "hanzi-writer";
import { useEffect, useRef, useState } from "react";
import { KanjiText } from "@/components/ui/KanjiText";

export function strokeJsonUrl(char: string): string {
  const cp = char.codePointAt(0);
  return cp !== undefined ? `/strokes/${cp.toString(16)}.json` : "";
}

export function KanjiWriterView({
  characters,
  size = 80,
}: {
  characters: string;
  size?: number;
}) {
  const containerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const writersRef = useRef<HanziWriter[]>([]);
  const [failedState, setFailedState] = useState<{
    characters: string;
    indices: Set<number>;
  }>(() => ({ characters, indices: new Set() }));

  const failedIndices =
    failedState.characters === characters ? failedState.indices : new Set<number>();

  useEffect(() => {
    let active = true;
    const chars = Array.from(characters);
    const containers = chars.map((_, idx) => containerRefs.current[idx]);

    const getStrokeColor = () =>
      document.documentElement.classList.contains("dark") ? "#f1f7fb" : "#2b2f38";

    writersRef.current = [];

    for (let i = 0; i < chars.length; i++) {
      const el = containers[i];
      if (!el) continue;
      el.innerHTML = "";
      const ch = chars[i];
      const color = getStrokeColor();

      const writer = HanziWriter.create(el, ch, {
        width: size,
        height: size,
        padding: 5,
        showOutline: false,
        strokeColor: color,
        charDataLoader: (c, onLoad, onError) => {
          const url = strokeJsonUrl(c);
          fetch(url)
            .then((res) => {
              if (!res.ok) throw new Error("Missing stroke data");
              return res.json();
            })
            .then((data) => onLoad(data))
            .catch((err) => {
              if (active) {
                setFailedState((prev) => {
                  const base = prev.characters === characters ? prev.indices : new Set<number>();
                  const next = new Set(base);
                  next.add(i);
                  return { characters, indices: next };
                });
              }
              onError?.(err);
            });
        },
      });
      writersRef.current.push(writer);
    }

    const observer = new MutationObserver(() => {
      if (writersRef.current.length > 0) {
        const color = getStrokeColor();
        writersRef.current.forEach((w) => {
          try {
            w.updateColor("strokeColor", color);
          } catch {
            // ignore unready writer
          }
        });
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      active = false;
      observer.disconnect();
      containers.forEach((el) => {
        if (el) el.innerHTML = "";
      });
    };
  }, [characters, size]);

  const chars = Array.from(characters);

  return (
    <div className="pointer-events-none flex flex-wrap select-none items-center justify-center gap-1.5">
      {chars.map((ch, idx) =>
        failedIndices.has(idx) ? (
          <div
            key={`${characters}-${idx}`}
            style={{ width: size, height: size }}
            className="grid place-items-center"
          >
            <KanjiText className="font-bold leading-none text-(--color-text)">
              <span style={{ fontSize: Math.round(size * 0.78) }}>{ch}</span>
            </KanjiText>
          </div>
        ) : (
          <div
            key={`${characters}-${idx}`}
            ref={(el) => {
              containerRefs.current[idx] = el;
            }}
            style={{ width: size, height: size }}
            className="transition-opacity duration-200"
          />
        ),
      )}
    </div>
  );
}
