// Reads the free text a protocol carries ("3", "3-4 séries", "60s", "1min30", "60-90 segundos") as numbers the session can count with.

/** How many sets to do; a range counts as its upper end. Defaults to 3 when the text has no number. */
export function parseSetCount(sets: string | null): number {
  const numbers = (sets ?? "").match(/\d+/g)?.map(Number) ?? [];
  const count = numbers.length > 0 ? Math.max(...numbers.slice(0, 2)) : 3;
  return Math.min(12, Math.max(1, count));
}

/** Rest between sets in seconds; a range counts as its lower end. Defaults to 60 when the text has no time. */
export function parseRestSeconds(rest: string | null): number {
  const text = (rest ?? "").toLowerCase().replace(",", ".");
  const clock = /(\d+)\s*:\s*(\d{2})/.exec(text);
  if (clock) return clamp(Number(clock[1]) * 60 + Number(clock[2]));
  const minutes = /(\d+(?:\.\d+)?)\s*(?:min|m\b|')/.exec(text);
  if (minutes) {
    const extra = /(?:min[a-z]*|m|')\s*(?:e\s*)?(\d+)/.exec(text);
    return clamp(Math.round(Number(minutes[1]) * 60) + (extra ? Number(extra[1]) : 0));
  }
  const first = /\d+/.exec(text);
  return first ? clamp(Number(first[0])) : 60;
}

const clamp = (seconds: number) => Math.min(600, Math.max(10, seconds));

/** Whole minutes a session lasted, never less than one. */
export function sessionMinutes(startedAt: number, now: number): number {
  return Math.max(1, Math.round((now - startedAt) / 60_000));
}
