import { expect, test } from "bun:test";

import { shownBirthDate, typedBirthDate, typedTime } from "./anamnese-form";

test("reads a birth date the way it is typed", () => {
  expect(typedBirthDate("21/12/1990")).toBe("1990-12-21");
  expect(typedBirthDate("1-2-1985")).toBe("1985-02-01");
  expect(typedBirthDate("31/02/1990")).toBeNull();
  expect(typedBirthDate("21/12/2990")).toBeNull();
  expect(shownBirthDate("1990-12-21")).toBe("21/12/1990");
});

test("reads a time of day the way it is typed", () => {
  expect(typedTime("6")).toBe("06:00");
  expect(typedTime("6h30")).toBe("06:30");
  expect(typedTime("18:45")).toBe("18:45");
  expect(typedTime("0630")).toBe("06:30");
  expect(typedTime("25:00")).toBeNull();
});
