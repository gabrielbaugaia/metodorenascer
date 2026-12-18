import { syncHealth } from "./api.gen";
import type { HealthSnapshot } from "./health-days";
import { isBackendAvailable } from "./lovable-api";
import { getAccessToken } from "./supabase-auth";

let lastSent = "";

/** Sends the watch readings to the student's follow-up. Quiet by design: the screen already shows the readings. */
export async function sendHealth(snapshot: HealthSnapshot): Promise<void> {
  if (snapshot.source === "exemplo" || !isBackendAvailable()) return;
  if (!(await getAccessToken())) return;
  const payload = {
    source: snapshot.source,
    days: snapshot.days.map((day) => ({
      date: day.date,
      steps: day.steps,
      activeKcal: day.activeKcal,
      sleepMinutes: day.sleepMinutes,
      restingHr: day.restingHr,
      hrvMs: day.hrvMs,
      exerciseMinutes: day.exerciseMinutes,
      distanceKm: day.distanceKm,
    })),
    workouts: snapshot.workouts.slice(0, 100).map((w) => ({
      externalId: w.id,
      start: new Date(w.start).toISOString(),
      end: new Date(w.end).toISOString(),
      kind: w.kind,
      kcal: w.kcal,
    })),
  };
  const fingerprint = JSON.stringify(payload);
  if (fingerprint === lastSent) return;
  try {
    await syncHealth(payload);
    lastSent = fingerprint;
  } catch {
    // The next reading tries again.
  }
}
