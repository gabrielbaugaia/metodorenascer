import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";

import type { HealthSnapshot } from "./health-days";
import { connectHealth, forgetConnection, healthAvailability, readHealth, wasConnected } from "./health-read";
import { sendHealth } from "./health-sync";

type State = {
  /** Null until the watch has been read: the app never shows figures that are not the person's own. */
  snapshot: HealthSnapshot | null;
  /** `disconnected` until the person connects; `failed` keeps the last snapshot on screen. */
  status: "disconnected" | "reading" | "connected" | "failed";
};

// One store for the whole app, so the primer screen and Hoje agree.
let state: State = { snapshot: null, status: "disconnected" };
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  for (const listener of listeners) listener();
};

async function refresh(): Promise<void> {
  if (healthAvailability().kind === "unavailable" || !(await wasConnected())) return;
  set({ ...state, status: "reading" });
  try {
    const snapshot = await readHealth();
    set({ snapshot, status: "connected" });
    void sendHealth(snapshot);
  } catch {
    set({ ...state, status: "failed" });
  }
}

async function connect(): Promise<boolean> {
  const ok = await connectHealth().catch(() => false);
  if (ok) await refresh();
  return ok;
}

async function disconnect(): Promise<void> {
  await forgetConnection();
  set({ snapshot: null, status: "disconnected" });
}

let started = false;

export function useHealth() {
  const [, bump] = useState(0);

  useEffect(() => {
    const listener = () => bump((n) => n + 1);
    listeners.add(listener);
    if (!started) {
      started = true;
      void refresh();
    }
    // The watch keeps writing while the app is away.
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") void refresh();
    });
    return () => {
      listeners.delete(listener);
      sub.remove();
    };
  }, []);

  return {
    ...state,
    availability: healthAvailability(),
    refresh: useCallback(refresh, []),
    connect: useCallback(connect, []),
    disconnect: useCallback(disconnect, []),
  };
}
