import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";

import { defineNotifications } from "./os/notifications";

// Every kind of notification the app sends, declared once.
export const notifications = defineNotifications({
  treino: { label: "Lembrete de treino", interruption: "active" },
  // Rings when the rest between sets ends while the phone is locked or the app is in the background.
  descanso: { label: "Fim do descanso", interruption: "active", whileOpen: "silent" },
});

export type Reminder = { enabled: boolean; hour: number };

const KEY = "reminder.treino.v1";
let reminder: Reminder = { enabled: false, hour: 7 };
let loaded = false;
const listeners = new Set<() => void>();

function publish(next: Reminder) {
  reminder = next;
  listeners.forEach((l) => l());
}

async function load() {
  if (loaded) return;
  loaded = true;
  const raw = await AsyncStorage.getItem(KEY).catch(() => null);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw) as Partial<Reminder>;
    publish({ enabled: saved.enabled === true, hour: typeof saved.hour === "number" ? Math.min(22, Math.max(5, saved.hour)) : 7 });
  } catch {
    // An unreadable value keeps the default.
  }
}

export function setReminder(next: Reminder) {
  publish(next);
  void AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export function useReminder(): Reminder {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => reminder,
  );
}

/** Keeps the phone's pending reminders equal to the person's choice. Mounted once, in the root layout. */
export function ReminderSync() {
  const { enabled, hour } = useReminder();
  notifications.useSchedule(
    enabled
      ? [{ id: "diario", kind: "treino", title: "Hora do treino", body: "O treino de hoje está pronto no app.", at: { daily: { hour, minute: 0 } } }]
      : [],
  );
  return null;
}
