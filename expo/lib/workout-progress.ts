// Which workouts were finished on this phone, as plain data. The server only tells how many were done in the week,
// so the per-workout state (done, next) is what this phone saw; it never replaces the server's count.

export type DoneRecord = { key: string; day: string };

const KEEP = 40;

/** The Monday of the week a calendar day (YYYY-MM-DD) belongs to, the same week the server counts. */
export function weekStartOf(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

export function withDone(records: readonly DoneRecord[], record: DoneRecord): DoneRecord[] {
  const rest = records.filter((r) => !(r.key === record.key && r.day === record.day));
  return [...rest, record].slice(-KEEP);
}

export function restoreRecords(raw: string | null): DoneRecord[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r): r is DoneRecord => typeof r === "object" && r !== null && typeof (r as DoneRecord).key === "string" && /^\d{4}-\d{2}-\d{2}$/.test(String((r as DoneRecord).day)))
      .slice(-KEEP);
  } catch {
    return [];
  }
}

/** The workouts finished on this phone in the week of `today`. */
export function doneThisWeek(records: readonly DoneRecord[], today: string): Set<string> {
  const start = weekStartOf(today);
  return new Set(records.filter((r) => r.day >= start && r.day <= today).map((r) => r.key));
}

/**
 * The workout to offer next: the one in progress; otherwise the one after the last finished on this phone;
 * otherwise the plan's order counted from how many the server says were done this week.
 */
export function nextWorkoutKey(keys: readonly string[], records: readonly DoneRecord[], completedThisWeek: number, liveKey: string | null): string | null {
  if (keys.length === 0) return null;
  if (liveKey && keys.includes(liveKey)) return liveKey;
  const known = records.filter((r) => keys.includes(r.key));
  const last = known.reduce<DoneRecord | null>((best, r) => (best === null || r.day >= best.day ? r : best), null);
  if (last) return keys[(keys.indexOf(last.key) + 1) % keys.length] ?? null;
  return keys[Math.max(0, Math.round(completedThisWeek)) % keys.length] ?? null;
}

/** "1 exercício", "4 exercícios". */
export const exerciseCount = (n: number) => (n === 1 ? "1 exercício" : `${n} exercícios`);

/** The letter a workout goes by: the one in its name ("Treino B", "C - Pernas"), otherwise its place in the plan. */
export function workoutLetter(label: string, index: number): string {
  const named = /(?:^|\s)([A-Z])(?=$|\s|[-–—:.)])/.exec(label.trim());
  return named?.[1] ?? String.fromCharCode(65 + (index % 26));
}
