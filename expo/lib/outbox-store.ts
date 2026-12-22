import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";

import { ApiError, completeWorkout, type CompleteWorkoutInput, logCardio, type LogCardioInput } from "./api.gen";
import { drain, enqueue, type OutboxItem } from "./outbox";

type Payload = CompleteWorkoutInput | LogCardioInput;
type Item = OutboxItem<Payload>;

const KEY = "outbox.v1";
let items: Item[] = [];
let loaded: Promise<void> | null = null;
let flushing = false;
const listeners = new Set<() => void>();

function publish(next: Item[]) {
  items = next;
  listeners.forEach((l) => l());
  void AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

function load(): Promise<void> {
  loaded ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      const saved = raw ? (JSON.parse(raw) as unknown) : [];
      if (Array.isArray(saved)) items = saved.filter((i): i is Item => Boolean(i) && typeof (i as Item).id === "string");
      listeners.forEach((l) => l());
    })
    .catch(() => {});
  return loaded;
}

/** The server's answer as a status, or null when there was none. */
async function send(item: Item): Promise<number | null> {
  try {
    if (item.kind === "workout") await completeWorkout(item.payload as CompleteWorkoutInput);
    else await logCardio(item.payload as LogCardioInput);
    return 200;
  } catch (error) {
    return error instanceof ApiError ? error.status : null;
  }
}

/** Keeps a record made without a connection, to be sent when it returns. `id` must be the one inside the payload. */
export async function keepForLater(kind: Item["kind"], id: string, payload: Payload) {
  await load();
  publish(enqueue(items, { id, kind, payload, createdAt: Date.now(), attempts: 0 }));
}

export async function flushOutbox(): Promise<number> {
  await load();
  if (flushing || items.length === 0) return 0;
  flushing = true;
  try {
    const result = await drain(items, send);
    publish(result.remaining);
    return result.sent;
  } finally {
    flushing = false;
  }
}

/** How many records are waiting to be sent. */
export function useWaitingCount(): number {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => items.length,
  );
}

/** Tries the waiting records when the app opens and every time it comes back to the front. Mounted once. */
export function OutboxSync() {
  useEffect(() => {
    void flushOutbox();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void flushOutbox();
    });
    return () => sub.remove();
  }, []);
  return null;
}
