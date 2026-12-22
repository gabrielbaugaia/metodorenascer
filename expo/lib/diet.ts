// What the Dieta tab says about one kind of day. The plan carries one set of daily macros (the training day's) and,
// for each kind of day, its calories and its meals with their own macros. A day's macros are never borrowed from
// another day: they come from that day's meals, or from the plan's daily figures when those describe this day.

export type DailyTargets = { kcal: number | null; proteinG: number | null; carbG: number | null; fatG: number | null };
export type DietMeal = { kcal: number | null; proteinG: number | null; carbG: number | null; fatG: number | null };
export type DietDay = { kcal: number | null; meals: readonly DietMeal[] };
export type DayMacros = DailyTargets & {
  /** refeicoes: the sum of this day's meals. plano: the plan's daily figures. nao-informado: the plan does not say. */
  source: "refeicoes" | "plano" | "nao-informado";
};

const near = (a: number, b: number, tolerance: number) => Math.abs(a - b) <= Math.max(a, b) * tolerance;

/** The meals' own sum, only when every meal carries calories and the three macros. */
function mealSum(meals: readonly DietMeal[]): { kcal: number; proteinG: number; carbG: number; fatG: number } | null {
  if (meals.length === 0) return null;
  const total = { kcal: 0, proteinG: 0, carbG: 0, fatG: 0 };
  for (const meal of meals) {
    if (meal.kcal === null || meal.proteinG === null || meal.carbG === null || meal.fatG === null) return null;
    total.kcal += meal.kcal;
    total.proteinG += meal.proteinG;
    total.carbG += meal.carbG;
    total.fatG += meal.fatG;
  }
  return total;
}

export function dayMacros(daily: DailyTargets, day: DietDay): DayMacros {
  const kcal = day.kcal ?? daily.kcal;
  const sum = mealSum(day.meals);
  // The meals shown are the whole day (a trial sees only the first meals: their sum is not the day).
  if (sum && (day.kcal === null ? daily.kcal === null || near(sum.kcal, daily.kcal, 0.05) : near(sum.kcal, day.kcal, 0.05))) {
    return { kcal: kcal ?? sum.kcal, proteinG: sum.proteinG, carbG: sum.carbG, fatG: sum.fatG, source: "refeicoes" };
  }
  const describesThisDay = day.kcal === null || daily.kcal === null || near(day.kcal, daily.kcal, 0.02);
  if (describesThisDay && (daily.proteinG !== null || daily.carbG !== null || daily.fatG !== null)) {
    return { kcal, proteinG: daily.proteinG, carbG: daily.carbG, fatG: daily.fatG, source: "plano" };
  }
  return { kcal, proteinG: null, carbG: null, fatG: null, source: "nao-informado" };
}

/** Each macro's share of the calories it adds up to (4, 4 and 9 kcal per gram), for the bars. */
export function macroShares(macros: Pick<DailyTargets, "proteinG" | "carbG" | "fatG">): { protein: number; carb: number; fat: number } | null {
  if (macros.proteinG === null || macros.carbG === null || macros.fatG === null) return null;
  const protein = macros.proteinG * 4;
  const carb = macros.carbG * 4;
  const fat = macros.fatG * 9;
  const total = protein + carb + fat;
  return total > 0 ? { protein: protein / total, carb: carb / total, fat: fat / total } : null;
}

/** The water goal counted in 250 ml glasses. */
export const glasses = (liters: number) => Math.max(1, Math.round((liters * 1000) / 250));
