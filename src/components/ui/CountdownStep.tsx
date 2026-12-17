"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [3, 2, 1] as const;

export function CountdownStep({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const timers: number[] = [];
    for (let i = 1; i <= STEPS.length; i++) {
      timers.push(window.setTimeout(() => setStep(i), 500 * i));
    }
    timers.push(window.setTimeout(() => onDoneRef.current(), 500 * STEPS.length));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  if (step >= STEPS.length) {
    return <div className="min-h-[60vh]" />;
  }

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-base font-bold text-(--color-muted)">Bersiap…</p>
        <span
          key={STEPS[step]}
          className="animate-count block text-[7rem] font-extrabold leading-none text-(--color-primary)"
        >
          {STEPS[step]}
        </span>
      </div>
    </div>
  );
}
