import { useSyncExternalStore } from "react";

// The workout in progress: sets done, when it started and when the current rest ends. Kept while the app is open,
// so leaving the screen to watch a video or answer a message does not restart it.
export type WorkoutSession = { key: string; startedAt: number; done: Record<number, number>; restEndsAt: number | null; restFor: number };

let session: WorkoutSession | null = null;
const listeners = new Set<() => void>();
const publish = (next: WorkoutSession | null) => {
  session = next;
  listeners.forEach((l) => l());
};

export function useWorkoutSession(key: string): WorkoutSession | null {
  const current = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => session,
  );
  return current?.key === key ? current : null;
}

/** Marks one more set of an exercise as done and starts its rest. Starts the session on the first set. */
export function completeSet(key: string, exercise: number, restSeconds: number, rest: boolean) {
  const base = session?.key === key ? session : { key, startedAt: Date.now(), done: {}, restEndsAt: null, restFor: 0 };
  publish({
    ...base,
    done: { ...base.done, [exercise]: (base.done[exercise] ?? 0) + 1 },
    restEndsAt: rest ? Date.now() + restSeconds * 1000 : null,
    restFor: restSeconds,
  });
}

export function undoSet(key: string, exercise: number) {
  if (session?.key !== key) return;
  publish({ ...session, done: { ...session.done, [exercise]: Math.max(0, (session.done[exercise] ?? 0) - 1) }, restEndsAt: null });
}

export function addRest(seconds: number) {
  if (session?.restEndsAt) publish({ ...session, restEndsAt: session.restEndsAt + seconds * 1000 });
}

export function endRest() {
  if (session?.restEndsAt) publish({ ...session, restEndsAt: null });
}

export function clearWorkoutSession() {
  publish(null);
}
