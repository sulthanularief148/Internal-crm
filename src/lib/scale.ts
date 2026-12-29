/** Round axis steps: 0, 5,000, 10,000 and so on, never more than about four. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / count;
  const unit = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * unit).find((s) => s >= rough)!;
  const ticks = [0];
  while (ticks[ticks.length - 1] < max) ticks.push(ticks.length * step);
  return ticks;
}

/** The same for things that only come whole, such as calls or visits. */
export function wholeTicks(max: number, count = 4): number[] {
  if (max <= count) return Array.from({ length: Math.max(1, max) + 1 }, (_, i) => i);
  return niceTicks(max, count).map(Math.ceil);
}
