// Rules for records the phone sends after the fact: a workout or cardio saved offline reaches the server later,
// possibly more than once, and must land on the day it happened without being counted twice.

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The day a record belongs to: the day the phone says, when it is a real day from the last week; otherwise today. */
export function performedDay(requested: string | undefined, today: string, maxDaysBack = 7): string {
  if (!requested || !DAY.test(requested)) return today;
  const asked = Date.parse(`${requested}T12:00:00Z`);
  const now = Date.parse(`${today}T12:00:00Z`);
  if (Number.isNaN(asked) || new Date(asked).toISOString().slice(0, 10) !== requested) return today;
  const daysBack = Math.round((now - asked) / 86_400_000);
  return daysBack >= 0 && daysBack <= maxDaysBack ? requested : today;
}

/** Monday of the week a day belongs to. */
export function weekStartOf(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

export interface SetInput {
  exerciseName: string;
  setNumber: number;
  weightKg: number;
  reps: number;
}

/** Rows for the set log, one per exercise and set number: a repeated entry keeps the last value sent. */
export function setLogRows(userId: string, sessionId: string, sets: readonly SetInput[]) {
  const unique = new Map<string, SetInput>();
  for (const set of sets) unique.set(`${set.exerciseName.trim().toLowerCase()}#${set.setNumber}`, set);
  return [...unique.values()].map((set) => ({
    user_id: userId,
    session_id: sessionId,
    exercise_name: set.exerciseName.trim(),
    set_number: set.setNumber,
    weight_kg: set.weightKg,
    reps_done: set.reps,
    rest_seconds: 0,
    rest_respected: true,
  }));
}

export interface LoggedSet {
  exercise_name: string;
  weight_kg: number | string;
  reps_done: number;
  created_at: string;
}

/** The heaviest set of the most recent day each exercise was logged, keyed by the exercise name in lower case. */
export function lastLoads(rows: readonly LoggedSet[]): Map<string, { weightKg: number; reps: number; date: string }> {
  const latest = new Map<string, { weightKg: number; reps: number; date: string }>();
  for (const row of [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at))) {
    const key = row.exercise_name.trim().toLowerCase();
    const weightKg = Number(row.weight_kg);
    if (!key || !Number.isFinite(weightKg)) continue;
    const date = row.created_at.slice(0, 10);
    const known = latest.get(key);
    if (!known) latest.set(key, { weightKg, reps: row.reps_done, date });
    else if (known.date === date && weightKg > known.weightKg) latest.set(key, { weightKg, reps: row.reps_done, date });
  }
  return latest;
}
