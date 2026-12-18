import { expect, test } from "bun:test";

import { parseRestSeconds, parseSetCount, sessionMinutes } from "./workout-math";

test("sets: a plain number, a range's upper end, and 3 when nothing is written", () => {
  expect(parseSetCount("4")).toBe(4);
  expect(parseSetCount("3-4 séries")).toBe(4);
  expect(parseSetCount(null)).toBe(3);
});

test("rest: seconds, minutes, mixed forms and a range's lower end", () => {
  expect(parseRestSeconds("60s")).toBe(60);
  expect(parseRestSeconds("90 segundos")).toBe(90);
  expect(parseRestSeconds("1min")).toBe(60);
  expect(parseRestSeconds("1min30")).toBe(90);
  expect(parseRestSeconds("1:30")).toBe(90);
  expect(parseRestSeconds("2 minutos")).toBe(120);
  expect(parseRestSeconds("60-90s")).toBe(60);
  expect(parseRestSeconds(null)).toBe(60);
});

test("session time is counted in whole minutes, at least one", () => {
  expect(sessionMinutes(0, 20_000)).toBe(1);
  expect(sessionMinutes(0, 47 * 60_000 + 20_000)).toBe(47);
});
