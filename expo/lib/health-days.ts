// Pure day arithmetic for health readings; no react-native imports, so `bun test` covers it.

export type DaySummary = {
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  steps: number | null;
  activeKcal: number | null;
  sleepMinutes: number | null;
  restingHr: number | null;
  hrvMs: number | null;
  exerciseMinutes: number | null;
  distanceKm: number | null;
};

export type Workout = { id: string; start: string; end: string; kind: string; kcal: number | null };

export type HealthSource = "apple" | "health-connect" | "exemplo";

export type HealthSnapshot = { days: DaySummary[]; workouts: Workout[]; source: HealthSource; readAt: string };

const pad = (n: number) => String(n).padStart(2, "0");

/** The local calendar day of a moment, as YYYY-MM-DD. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The last `count` local days ending today, oldest first. */
export function lastDays(count: number, now: Date): string[] {
  const today = startOfDay(now);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (count - 1 - i));
    return dayKey(day);
  });
}

export function emptyDay(date: string): DaySummary {
  return { date, steps: null, activeKcal: null, sleepMinutes: null, restingHr: null, hrvMs: null, exerciseMinutes: null, distanceKm: null };
}

/** Minutes per day from intervals; a night counts on the day the person woke up, as watches report it. */
export function minutesByEndDay(intervals: readonly { start: Date; end: Date }[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const { start, end } of intervals) {
    const minutes = (end.getTime() - start.getTime()) / 60000;
    if (!(minutes > 0)) continue;
    const key = dayKey(end);
    out[key] = (out[key] ?? 0) + minutes;
  }
  for (const key of Object.keys(out)) out[key] = Math.round(out[key] ?? 0);
  return out;
}

/** The mean per day of instant readings, rounded. */
export function averageByDay(readings: readonly { at: Date; value: number }[]): Record<string, number> {
  const sums: Record<string, { total: number; count: number }> = {};
  for (const { at, value } of readings) {
    if (!Number.isFinite(value)) continue;
    const key = dayKey(at);
    const entry = (sums[key] ??= { total: 0, count: 0 });
    entry.total += value;
    entry.count += 1;
  }
  const out: Record<string, number> = {};
  for (const [key, { total, count }] of Object.entries(sums)) out[key] = Math.round(total / count);
  return out;
}

/** "7 h 12 min" from minutes. */
export function formatSleep(minutes: number): { hours: number; minutes: number } {
  const whole = Math.max(0, Math.round(minutes));
  return { hours: Math.floor(whole / 60), minutes: whole % 60 };
}

/** True when no day of the period has any reading: the watch is connected but nothing came, usually because the reading was not allowed. */
export function noReadings(days: readonly DaySummary[]): boolean {
  return days.every((d) => [d.steps, d.activeKcal, d.sleepMinutes, d.restingHr, d.hrvMs, d.exerciseMinutes, d.distanceKm].every((value) => value === null));
}
