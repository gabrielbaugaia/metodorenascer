import { type HealthSnapshot, lastDays } from "./health-days";

// A believable week for someone training four times, with an off day; today is part-way through.
const week = [
  { steps: 8412, activeKcal: 534, sleepMinutes: 428, restingHr: 58, hrvMs: 61, exerciseMinutes: 52, distanceKm: 6.1 },
  { steps: 6120, activeKcal: 402, sleepMinutes: 395, restingHr: 60, hrvMs: 54, exerciseMinutes: 31, distanceKm: 4.4 },
  { steps: 10236, activeKcal: 688, sleepMinutes: 451, restingHr: 57, hrvMs: 66, exerciseMinutes: 68, distanceKm: 7.5 },
  { steps: 3980, activeKcal: 241, sleepMinutes: 362, restingHr: 62, hrvMs: 48, exerciseMinutes: 9, distanceKm: 2.8 },
  { steps: 9104, activeKcal: 611, sleepMinutes: 440, restingHr: 58, hrvMs: 63, exerciseMinutes: 57, distanceKm: 6.6 },
  { steps: 7655, activeKcal: 498, sleepMinutes: 417, restingHr: 59, hrvMs: 59, exerciseMinutes: 44, distanceKm: 5.5 },
  { steps: 4872, activeKcal: 318, sleepMinutes: 432, restingHr: 58, hrvMs: 62, exerciseMinutes: 46, distanceKm: 3.5 },
];

export function sampleSnapshot(now: Date): HealthSnapshot {
  const dates = lastDays(7, now);
  const at = (daysAgo: number, hour: number, minute: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute);
    return d.toISOString();
  };
  return {
    source: "exemplo",
    readAt: now.toISOString(),
    days: dates.map((date, i) => ({ date, ...week[i]! })),
    workouts: [
      { id: "s1", start: at(0, 6, 40), end: at(0, 7, 26), kind: "Musculação", kcal: 286 },
      { id: "s2", start: at(2, 18, 5), end: at(2, 19, 2), kind: "Musculação", kcal: 341 },
      { id: "s3", start: at(3, 7, 10), end: at(3, 7, 41), kind: "Caminhada", kcal: 148 },
      { id: "s4", start: at(4, 18, 20), end: at(4, 19, 28), kind: "Musculação", kcal: 372 },
      { id: "s5", start: at(6, 6, 50), end: at(6, 7, 42), kind: "Corrida", kcal: 410 },
    ],
  };
}
