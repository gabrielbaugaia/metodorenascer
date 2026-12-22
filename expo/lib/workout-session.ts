import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useEffect, useSyncExternalStore } from "react";

import { saoPauloDay } from "./day";
import { type LoggedSet, restoreSession, startSession, withMoreRest, withRestEnded, withSetDone, withSetUndone, type WorkoutSession } from "./workout-state";

export type { WorkoutSession } from "./workout-state";

// The workout in progress is kept on the phone, so closing the app or locking the screen does not lose it.
const KEY = "workout.session.v1";
let session: WorkoutSession | null = null;
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();

const publish = (next: WorkoutSession | null) => {
  session = next;
  listeners.forEach((l) => l());
  void (next ? AsyncStorage.setItem(KEY, JSON.stringify(next)) : AsyncStorage.removeItem(KEY)).catch(() => {});
};

function load(): Promise<void> {
  loaded ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      // A session started while the saved one was still loading wins.
      if (session) return;
      session = restoreSession(raw, Date.now());
      listeners.forEach((l) => l());
    })
    .catch(() => {});
  return loaded;
}

/** The workout in progress on this phone, whichever it is. */
export function useActiveWorkout(): WorkoutSession | null {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => session,
  );
}

export function useWorkoutSession(key: string): WorkoutSession | null {
  const current = useActiveWorkout();
  return current?.key === key ? current : null;
}

/** Marks one more set of an exercise as done and starts its rest. Starts the session on the first set. */
export function completeSet(key: string, exercise: number, restSeconds: number, rest: boolean, load: LoggedSet = { weightKg: null, reps: null }) {
  const now = Date.now();
  const base = session?.key === key ? session : startSession(key, Crypto.randomUUID(), saoPauloDay(new Date(now)), now);
  publish(withSetDone(base, exercise, restSeconds, rest, load, now));
}

export function undoSet(key: string, exercise: number) {
  if (session?.key === key) publish(withSetUndone(session, exercise));
}

export function addRest(seconds: number) {
  if (session?.restEndsAt) publish(withMoreRest(session, seconds));
}

export function endRest() {
  if (session?.restEndsAt) publish(withRestEnded(session));
}

export function clearWorkoutSession() {
  publish(null);
}
