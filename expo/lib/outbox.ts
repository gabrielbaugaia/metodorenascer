// Records made without a connection wait here and are sent when it returns, each one once.
// Pure rules only: storage and the network live in outbox-store.ts.

export type OutboxItem<P = unknown> = {
  /** Travels with the record, so the server stores it once however many times it arrives. */
  id: string;
  kind: "workout" | "cardio";
  payload: P;
  createdAt: number;
  attempts: number;
};

/** What a failed send says about the record: try again later, already stored, or never going to be accepted. */
export type SendOutcome = "sent" | "retry" | "duplicate" | "rejected";

/** `status` is the server's answer, or null when there was none (no connection, timeout). */
export function outcomeOf(status: number | null): SendOutcome {
  if (status === null) return "retry";
  if (status >= 200 && status < 300) return "sent";
  if (status === 409) return "duplicate";
  // Signed out, plan paused, server trouble or a required update: the record is still good, so it waits.
  if (status === 401 || status === 403 || status === 408 || status === 426 || status === 429 || status >= 500) return "retry";
  return "rejected";
}

/** A record waits at most this long; after that it would land on the wrong day and is dropped. */
export const OUTBOX_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function enqueue<P>(items: readonly OutboxItem<P>[], item: OutboxItem<P>): OutboxItem<P>[] {
  return items.some((known) => known.id === item.id) ? [...items] : [...items, item];
}

/** Sends the waiting records in order and returns the ones that must keep waiting. Stops at the first with no answer. */
export async function drain<P>(
  items: readonly OutboxItem<P>[],
  send: (item: OutboxItem<P>) => Promise<number | null>,
  now: number = Date.now(),
): Promise<{ remaining: OutboxItem<P>[]; sent: number; dropped: number }> {
  const remaining: OutboxItem<P>[] = [];
  let sent = 0;
  let dropped = 0;
  let offline = false;
  for (const item of items) {
    if (now - item.createdAt > OUTBOX_MAX_AGE_MS) {
      dropped += 1;
      continue;
    }
    if (offline) {
      remaining.push(item);
      continue;
    }
    const status = await send(item).catch(() => null);
    const outcome = outcomeOf(status);
    if (outcome === "sent" || outcome === "duplicate") sent += 1;
    else if (outcome === "rejected") dropped += 1;
    else {
      remaining.push({ ...item, attempts: item.attempts + 1 });
      if (status === null) offline = true;
    }
  }
  return { remaining, sent, dropped };
}
