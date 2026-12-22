import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { ApiError } from "./api.gen";
import { BackendUnavailableError } from "./lovable-api";
import { remoteStatus } from "./problem-text";

export type Remote<T> = {
  data: T | null;
  /** `signed-out` when the session ended on the server; `unavailable` where this copy of the app has no server; `not-found` when the item does not exist for this account. */
  status: "loading" | "ready" | "failed" | "unavailable" | "signed-out" | "not-found";
  reload: () => void;
  set: (next: T) => void;
};

/** Loads from the server when the screen gains focus and keeps the last answer on screen while it reloads. */
export function useRemote<T>(load: () => Promise<T>, enabled: boolean): Remote<T> {
  const [state, setState] = useState<{ data: T | null; status: Remote<T>["status"] }>({ data: null, status: "loading" });
  const loader = useRef(load);
  loader.current = load;
  const run = useRef(0);

  const reload = useCallback(() => {
    if (!enabled) return;
    const mine = ++run.current;
    setState((s) => (s.data === null ? { data: null, status: "loading" } : s));
    loader.current().then(
      (data) => {
        if (run.current === mine) setState({ data, status: "ready" });
      },
      (error: unknown) => {
        if (run.current !== mine) return;
        const status = remoteStatus(error instanceof BackendUnavailableError ? "unavailable" : error instanceof ApiError ? error.status : null);
        // A reload that fails keeps what was already on screen.
        setState((s) => (s.data !== null && status === "failed" ? s : { data: null, status }));
      },
    );
  }, [enabled]);

  useFocusEffect(reload);

  return { ...state, reload, set: (data) => setState({ data, status: "ready" }) };
}
