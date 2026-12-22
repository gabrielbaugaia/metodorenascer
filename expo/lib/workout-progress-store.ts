import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";

import { type DoneRecord, restoreRecords, withDone } from "./workout-progress";

// Finished workouts, kept on the phone so the Treino cards can show which ones were done this week.
const KEY = "workout.done.v1";
let records: DoneRecord[] = [];
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();

function load(): Promise<void> {
  loaded ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      const saved = restoreRecords(raw);
      // Anything finished while storage was still answering is kept.
      records = records.reduce(withDone, saved);
      listeners.forEach((l) => l());
    })
    .catch(() => {});
  return loaded;
}

export function rememberWorkoutDone(key: string, day: string) {
  records = withDone(records, { key, day });
  listeners.forEach((l) => l());
  void load().then(() => AsyncStorage.setItem(KEY, JSON.stringify(records)).catch(() => {}));
}

export function useDoneWorkouts(): readonly DoneRecord[] {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => records,
  );
}
