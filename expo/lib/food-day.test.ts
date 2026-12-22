import { describe, expect, test } from "bun:test";

import { dayTotals, entryMacros, macrosKnown, macrosNote } from "./food-day";

const typed = { calories: 165, proteinG: 0, carbsG: 0, fatG: 0 };
const scanned = { calories: 420, proteinG: 35, carbsG: 40, fatG: 12 };

describe("food diary totals", () => {
  test("calories typed by hand never read as 0 g of each macro", () => {
    expect(macrosKnown(typed)).toBe(false);
    expect(entryMacros(typed)).toBe("macros não informados");
    const totals = dayTotals([typed]);
    expect(totals.calories).toBe(165);
    expect(macrosNote(totals)).toBe("Macros não informados");
  });

  test("a scanned plate shows its estimated macros", () => {
    expect(entryMacros(scanned)).toBe("P 35 g · C 40 g · G 12 g");
    expect(macrosNote(dayTotals([scanned]))).toBeNull();
  });

  test("a mixed day counts every calorie and says which macros are missing", () => {
    const totals = dayTotals([typed, scanned, typed]);
    expect(totals).toMatchObject({ calories: 750, proteinG: 35, carbsG: 40, fatG: 12, withMacros: 1, withoutMacros: 2 });
    expect(macrosNote(totals)).toBe("2 registros sem macros: o total conta só os informados.");
  });

  test("an empty day has nothing missing", () => {
    expect(macrosNote(dayTotals([]))).toBeNull();
  });
});
