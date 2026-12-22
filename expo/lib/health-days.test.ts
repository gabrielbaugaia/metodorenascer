import { describe, expect, test } from "bun:test";

import { averageByDay, dayKey, formatSleep, lastDays, minutesByEndDay, noReadings } from "./health-days";

test("a night's sleep counts on the day the person woke up", () => {
  const out = minutesByEndDay([
    { start: new Date(2026, 11, 17, 23, 10), end: new Date(2026, 11, 18, 3, 10) },
    { start: new Date(2026, 11, 18, 3, 30), end: new Date(2026, 11, 18, 6, 42) },
  ]);
  expect(out).toEqual({ "2026-12-18": 432 });
});

test("the week ends today and runs oldest first", () => {
  const days = lastDays(7, new Date(2026, 11, 18, 13, 35));
  expect(days[0]).toBe("2026-12-12");
  expect(days[6]).toBe("2026-12-18");
});

test("instant readings average per local day", () => {
  const out = averageByDay([
    { at: new Date(2026, 11, 18, 2), value: 60 },
    { at: new Date(2026, 11, 18, 5), value: 65 },
    { at: new Date(2026, 11, 17, 5), value: 58 },
  ]);
  expect(out).toEqual({ "2026-12-18": 63, "2026-12-17": 58 });
});

test("sleep is told in hours and minutes", () => {
  expect(formatSleep(432)).toEqual({ hours: 7, minutes: 12 });
  expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
});

describe("relógio conectado sem leituras", () => {
  const empty = { date: "2026-12-21", steps: null, activeKcal: null, sleepMinutes: null, restingHr: null, hrvMs: null, exerciseMinutes: null, distanceKm: null };
  test("semana inteira sem dado é reconhecida, e um único dado já basta para não avisar", () => {
    expect(noReadings([empty, { ...empty, date: "2026-12-22" }])).toBe(true);
    expect(noReadings([empty, { ...empty, date: "2026-12-22", steps: 0 }])).toBe(false);
  });
});
