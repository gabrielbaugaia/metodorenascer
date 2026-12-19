import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";

// Which items of the market list are already in the cart, kept on this phone between visits.
const KEY = "shopping.checked.v1";
let checked: ReadonlySet<string> = new Set();
let loaded = false;
const listeners = new Set<() => void>();

function publish(next: ReadonlySet<string>) {
  checked = next;
  listeners.forEach((l) => l());
  void AsyncStorage.setItem(KEY, JSON.stringify([...next]));
}

async function load() {
  if (loaded) return;
  loaded = true;
  const raw = await AsyncStorage.getItem(KEY).catch(() => null);
  if (!raw) return;
  try {
    const saved: unknown = JSON.parse(raw);
    if (Array.isArray(saved)) {
      checked = new Set(saved.filter((id): id is string => typeof id === "string"));
      listeners.forEach((l) => l());
    }
  } catch {
    // An unreadable value starts an empty list.
  }
}

export function useChecked(): ReadonlySet<string> {
  useEffect(() => {
    void load();
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => checked,
  );
}

export function toggleChecked(id: string) {
  const next = new Set(checked);
  if (!next.delete(id)) next.add(id);
  publish(next);
}

export function setChecked(next: ReadonlySet<string>) {
  publish(next);
}
