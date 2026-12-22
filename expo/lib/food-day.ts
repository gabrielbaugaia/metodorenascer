// The food diary's day as plain data. A record typed by hand carries calories only; its macros are stored as zero.
// Zero there means "not informed", so it is never shown as a measured 0 g.

export type FoodEntry = { calories: number; proteinG: number; carbsG: number; fatG: number };

/** A record whose macros say something: any macro above zero, or nothing eaten at all. */
export const macrosKnown = (entry: FoodEntry) => entry.proteinG + entry.carbsG + entry.fatG > 0 || entry.calories <= 0;

export type DayTotals = FoodEntry & { withMacros: number; withoutMacros: number };

export function dayTotals(entries: readonly FoodEntry[]): DayTotals {
  const total: DayTotals = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, withMacros: 0, withoutMacros: 0 };
  for (const entry of entries) {
    total.calories += entry.calories;
    if (!macrosKnown(entry)) {
      total.withoutMacros += 1;
      continue;
    }
    total.withMacros += 1;
    total.proteinG += entry.proteinG;
    total.carbsG += entry.carbsG;
    total.fatG += entry.fatG;
  }
  return total;
}

/** What the day's macro figures stand for; null when every record informed its macros. */
export function macrosNote(totals: DayTotals): string | null {
  if (totals.withoutMacros === 0) return null;
  if (totals.withMacros === 0) return "Macros não informados";
  return totals.withoutMacros === 1 ? "1 registro sem macros: o total conta só os informados." : `${totals.withoutMacros} registros sem macros: o total conta só os informados.`;
}

/** One record's macros in a line, or that they were not informed. */
export function entryMacros(entry: FoodEntry): string {
  if (!macrosKnown(entry)) return "macros não informados";
  const g = (n: number) => String(Math.round(n));
  return `P ${g(entry.proteinG)} g · C ${g(entry.carbsG)} g · G ${g(entry.fatG)} g`;
}
