// The workout in progress, as plain data: sets done, loads typed, when it started and when the current rest ends.
// Every time is an absolute moment, so the clock stays right after the phone was locked or the app was in the background.

export type LoggedSet = { weightKg: number | null; reps: number | null };

export type WorkoutSession = {
  key: string;
  /** Travels with the finished workout so it is stored once, also when sent again after a lost connection. */
  sessionId: string;
  /** The calendar day the workout started, where the consultancy operates. */
  day: string;
  startedAt: number;
  done: Record<number, number>;
  sets: Record<number, LoggedSet[]>;
  restEndsAt: number | null;
  restFor: number;
};

/** A session left open this long was abandoned: it is not restored. */
export const ABANDON_AFTER_MS = 4 * 60 * 60 * 1000;

export function startSession(key: string, sessionId: string, day: string, now: number): WorkoutSession {
  return { key, sessionId, day, startedAt: now, done: {}, sets: {}, restEndsAt: null, restFor: 0 };
}

export function withSetDone(session: WorkoutSession, exercise: number, restSeconds: number, rest: boolean, load: LoggedSet, now: number): WorkoutSession {
  return {
    ...session,
    done: { ...session.done, [exercise]: (session.done[exercise] ?? 0) + 1 },
    sets: { ...session.sets, [exercise]: [...(session.sets[exercise] ?? []), load] },
    restEndsAt: rest && restSeconds > 0 ? now + restSeconds * 1000 : null,
    restFor: restSeconds,
  };
}

export function withSetUndone(session: WorkoutSession, exercise: number): WorkoutSession {
  return {
    ...session,
    done: { ...session.done, [exercise]: Math.max(0, (session.done[exercise] ?? 0) - 1) },
    sets: { ...session.sets, [exercise]: (session.sets[exercise] ?? []).slice(0, -1) },
    restEndsAt: null,
  };
}

export const withMoreRest = (session: WorkoutSession, seconds: number): WorkoutSession =>
  session.restEndsAt ? { ...session, restEndsAt: session.restEndsAt + seconds * 1000 } : session;

export const withRestEnded = (session: WorkoutSession): WorkoutSession => (session.restEndsAt ? { ...session, restEndsAt: null } : session);

/** Seconds of rest left at `now`; zero once it is over, however long the phone was locked. */
export function restLeft(session: WorkoutSession | null, now: number): number {
  if (!session?.restEndsAt) return 0;
  return Math.max(0, Math.ceil((session.restEndsAt - now) / 1000));
}

/** Reads a saved session back. Anything unreadable or abandoned gives null; a rest that ended meanwhile is cleared. */
export function restoreSession(raw: string | null, now: number): WorkoutSession | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const s = value as Partial<WorkoutSession>;
  if (typeof s.key !== "string" || typeof s.sessionId !== "string" || typeof s.day !== "string" || typeof s.startedAt !== "number") return null;
  if (now - s.startedAt > ABANDON_AFTER_MS || s.startedAt > now + 60_000) return null;
  const restEndsAt = typeof s.restEndsAt === "number" && s.restEndsAt > now ? s.restEndsAt : null;
  return {
    key: s.key,
    sessionId: s.sessionId,
    day: s.day,
    startedAt: s.startedAt,
    done: s.done && typeof s.done === "object" ? s.done : {},
    sets: s.sets && typeof s.sets === "object" ? s.sets : {},
    restEndsAt,
    restFor: typeof s.restFor === "number" ? s.restFor : 0,
  };
}

/** The sets worth sending: the ones that carry a load. Reps fall back to the first number of the prescription. */
export function setsToSend(
  session: WorkoutSession,
  exercises: readonly { name: string; reps: string | null }[],
): { exerciseName: string; setNumber: number; weightKg: number; reps: number }[] {
  const out: { exerciseName: string; setNumber: number; weightKg: number; reps: number }[] = [];
  exercises.forEach((exercise, index) => {
    const planned = Number(/\d+/.exec(exercise.reps ?? "")?.[0] ?? 0);
    (session.sets[index] ?? []).forEach((set, i) => {
      if (set.weightKg === null || !(set.weightKg >= 0) || set.weightKg > 1000) return;
      const reps = set.reps !== null && set.reps >= 0 && set.reps <= 500 ? Math.round(set.reps) : planned;
      out.push({ exerciseName: exercise.name, setNumber: i + 1, weightKg: set.weightKg, reps });
    });
  });
  return out;
}
