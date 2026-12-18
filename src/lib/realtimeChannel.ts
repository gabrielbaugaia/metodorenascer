// Realtime reuses a channel that has the same name, and a reused channel that is already
// subscribed rejects new listeners. A unique name per mount keeps remounts and components
// rendered twice (desktop + mobile layout) from colliding.
export function uniqueChannelName(base: string): string {
  const suffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${base}-${suffix}`;
}
