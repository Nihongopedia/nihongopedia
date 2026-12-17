export function computeScore(correct: number, errors: number) {
  const attempts = correct + errors;
  const accuracy = attempts === 0 ? 100 : Math.round((correct / attempts) * 100);
  return { correct, errors, attempts, accuracy };
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
