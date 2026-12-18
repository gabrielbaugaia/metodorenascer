// The market list of the eating plan. The protocol's own weekly list is used when it has one; otherwise the list is
// the foods of every meal, each written once.

export type ShoppingGroup = { category: string; items: { name: string; amount: string | null }[] };
type Day = { meals: { foods: string[] }[] };

const key = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Splits "150g de frango grelhado" into the amount and the food; text without a leading amount stays whole. */
export function splitFood(food: string): { name: string; amount: string | null } {
  const match = /^\s*(\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l|unidades?|un|fatias?|colher(?:es)?(?:\s+de\s+(?:sopa|chá|cha))?|x[ií]caras?|copos?|ovos?|latas?|scoops?)?)\s+(?:de\s+)?(.+)$/i.exec(food);
  if (!match || !match[1] || !match[2]) return { name: food.trim(), amount: null };
  // "2 ovos" names the food in its unit.
  if (/ovos?$/i.test(match[1])) return { name: `Ovos ${match[2]}`.trim(), amount: match[1].trim() };
  const name = match[2].trim();
  return { name: name.charAt(0).toUpperCase() + name.slice(1), amount: match[1].replace(/\s+(?=[a-z])/i, " ").replace(/^(\d+(?:[.,]\d+)?)\s+(kg|g|ml|l)$/i, "$1$2").trim() };
}

export function shoppingGroups(shopping: ShoppingGroup[], days: Day[]): ShoppingGroup[] {
  if (shopping.length > 0) return shopping;
  const seen = new Map<string, { name: string; amounts: string[] }>();
  for (const day of days) {
    for (const meal of day.meals) {
      for (const food of meal.foods) {
        const item = splitFood(food);
        const entry = seen.get(key(item.name)) ?? { name: item.name, amounts: [] };
        if (item.amount && !entry.amounts.includes(item.amount)) entry.amounts.push(item.amount);
        seen.set(key(item.name), entry);
      }
    }
  }
  const items = [...seen.values()]
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((entry) => ({ name: entry.name, amount: entry.amounts.length > 0 ? `${entry.amounts.join(" ou ")} por refeição` : null }));
  return items.length > 0 ? [{ category: "Alimentos do plano", items }] : [];
}

/** Identifies an item across visits, so a checked box stays checked. */
export const itemId = (category: string, name: string) => `${key(category)}|${key(name)}`;
