import { describe, expect, test } from "bun:test";

import { dayMacros, glasses, macroShares } from "./diet";

// The shape found in a real plan: one set of daily macros (the training day's), a rest day with fewer calories
// and its own meals.
const daily = { kcal: 2120, proteinG: 125, carbG: 275, fatG: 58 };
const meal = (kcal: number, proteinG: number, carbG: number, fatG: number) => ({ kcal, proteinG, carbG, fatG });
const training = { kcal: 2122, meals: [meal(296, 20, 45, 4), meal(428, 25, 55, 12), meal(1014, 50, 145, 26), meal(384, 30, 30, 16)] };
const rest = { kcal: 1908, meals: [meal(244, 20, 32, 4), meal(385, 25, 42, 13), meal(898, 50, 116, 26), meal(375, 30, 30, 15)] };

describe("macros of a kind of day", () => {
  test("the rest day shows its own macros, from its own meals, never the training day's", () => {
    const shown = dayMacros(daily, rest);
    expect(shown).toEqual({ kcal: 1908, proteinG: 125, carbG: 220, fatG: 58, source: "refeicoes" });
    expect(shown.carbG).toBeLessThan(daily.carbG);
  });

  test("the training day's meals add up to the plan's daily macros", () => {
    expect(dayMacros(daily, training)).toMatchObject({ kcal: 2122, proteinG: 125, carbG: 275, fatG: 58 });
  });

  test("a rest day whose meals carry no macros shows calories and no macros", () => {
    const bare = { kcal: 2100, meals: [{ kcal: 500, proteinG: null, carbG: null, fatG: null }] };
    expect(dayMacros({ kcal: 2600, proteinG: 204, carbG: 250, fatG: 78 }, bare)).toEqual({ kcal: 2100, proteinG: null, carbG: null, fatG: null, source: "nao-informado" });
  });

  test("a trial that sees only the first meals does not get their sum as the day", () => {
    const firstTwo = { kcal: 1908, meals: rest.meals.slice(0, 2) };
    expect(dayMacros(daily, firstTwo).source).toBe("nao-informado");
    expect(dayMacros(daily, { kcal: 2122, meals: training.meals.slice(0, 2) })).toMatchObject({ proteinG: 125, carbG: 275, source: "plano" });
  });

  test("a single-day plan without day calories uses the plan's daily figures", () => {
    expect(dayMacros(daily, { kcal: null, meals: [{ kcal: null, proteinG: null, carbG: null, fatG: null }] })).toMatchObject({ kcal: 2120, carbG: 275, source: "plano" });
  });

  test("bars are shares of the calories the macros add up to", () => {
    const shares = macroShares({ proteinG: 100, carbG: 100, fatG: 0 });
    expect(shares).toEqual({ protein: 0.5, carb: 0.5, fat: 0 });
    expect(macroShares({ proteinG: null, carbG: 10, fatG: 10 })).toBeNull();
  });

  test("water in glasses", () => {
    expect(glasses(2.6)).toBe(10);
  });
});
