// The weight history as a line: real check-ins only, one point per day, oldest first.

export type WeightPoint = { date: string; weightKg: number };

/** One point per calendar day (the newest record of that day), oldest first. Unreadable values are left out. */
export function weightSeries(weights: readonly WeightPoint[]): WeightPoint[] {
  const byDay = new Map<string, WeightPoint>();
  const newestFirst = [...weights].filter((w) => Number.isFinite(w.weightKg) && w.weightKg > 0 && /^\d{4}-\d{2}-\d{2}/.test(w.date)).sort((a, b) => (a.date < b.date ? 1 : -1));
  for (const point of newestFirst) {
    const day = point.date.slice(0, 10);
    if (!byDay.has(day)) byDay.set(day, point);
  }
  return [...byDay.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** The change between the first and the last point; null with fewer than two. */
export function weightChange(series: readonly WeightPoint[]): { deltaKg: number; since: string } | null {
  const first = series[0];
  const last = series[series.length - 1];
  if (!first || !last || series.length < 2) return null;
  return { deltaKg: Math.round((last.weightKg - first.weightKg) * 10) / 10, since: first.date };
}

/** "−1,4 kg", "+0,8 kg" or "Mesmo peso". */
export function changeText(deltaKg: number): string {
  if (Math.abs(deltaKg) < 0.05) return "Mesmo peso";
  return `${deltaKg > 0 ? "+" : "−"}${Math.abs(deltaKg).toFixed(1).replace(".", ",")} kg`;
}

/** The points placed in a box of `width` by `height`, with `pad` of air on every side. A flat history sits in the middle. */
export function chartPoints(series: readonly WeightPoint[], width: number, height: number, pad: number): { x: number; y: number }[] {
  if (series.length === 0 || width <= pad * 2 || height <= pad * 2) return [];
  const values = series.map((point) => point.weightKg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = max - min;
  const innerWidth = width - pad * 2;
  const innerHeight = height - pad * 2;
  return series.map((point, i) => ({
    x: Math.round((pad + (series.length === 1 ? innerWidth / 2 : (innerWidth * i) / (series.length - 1))) * 10) / 10,
    y: Math.round((pad + (spread === 0 ? innerHeight / 2 : innerHeight * (1 - (point.weightKg - min) / spread))) * 10) / 10,
  }));
}
