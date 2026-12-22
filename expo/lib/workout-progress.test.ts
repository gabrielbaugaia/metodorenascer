import { describe, expect, test } from "bun:test";

import { doneThisWeek, exerciseCount, nextWorkoutKey, restoreRecords, weekStartOf, withDone, workoutLetter } from "./workout-progress";

const keys = ["a", "b", "c"];

describe("workouts finished on this phone", () => {
  test("the week starts on Monday", () => {
    expect(weekStartOf("2026-12-22")).toBe("2026-12-21");
    expect(weekStartOf("2026-12-27")).toBe("2026-12-21");
    expect(weekStartOf("2026-12-21")).toBe("2026-12-21");
  });

  test("only this week's workouts count as done", () => {
    const records = [{ key: "a", day: "2026-12-20" }, { key: "b", day: "2026-12-21" }];
    expect([...doneThisWeek(records, "2026-12-22")]).toEqual(["b"]);
  });

  test("a workout in progress is the next one", () => {
    expect(nextWorkoutKey(keys, [{ key: "a", day: "2026-12-21" }], 1, "c")).toBe("c");
  });

  test("next comes after the last one finished here, wrapping at the end", () => {
    expect(nextWorkoutKey(keys, [{ key: "a", day: "2026-12-20" }, { key: "b", day: "2026-12-21" }], 2, null)).toBe("c");
    expect(nextWorkoutKey(keys, [{ key: "c", day: "2026-12-21" }], 1, null)).toBe("a");
  });

  test("with nothing remembered, the server's weekly count picks the place in the plan", () => {
    expect(nextWorkoutKey(keys, [], 0, null)).toBe("a");
    expect(nextWorkoutKey(keys, [], 2, null)).toBe("c");
    expect(nextWorkoutKey(keys, [], 3, null)).toBe("a");
    expect(nextWorkoutKey(keys, [{ key: "gone", day: "2026-12-21" }], 1, null)).toBe("b");
    expect(nextWorkoutKey([], [], 0, null)).toBeNull();
  });

  test("the same workout on the same day is stored once", () => {
    const once = withDone([{ key: "a", day: "2026-12-21" }], { key: "a", day: "2026-12-21" });
    expect(once).toHaveLength(1);
  });

  test("damaged storage restores as empty", () => {
    expect(restoreRecords("{")).toEqual([]);
    expect(restoreRecords(null)).toEqual([]);
    expect(restoreRecords(JSON.stringify([{ key: "a", day: "ontem" }, { key: "b", day: "2026-12-21" }]))).toEqual([{ key: "b", day: "2026-12-21" }]);
  });

  test("one exercise is singular", () => {
    expect(exerciseCount(1)).toBe("1 exercício");
    expect(exerciseCount(4)).toBe("4 exercícios");
  });

  test("the letter comes from the name, otherwise from the order", () => {
    expect(workoutLetter("Treino B", 0)).toBe("B");
    expect(workoutLetter("C - Pernas", 0)).toBe("C");
    expect(workoutLetter("Peito e tríceps", 3)).toBe("D");
  });
});
