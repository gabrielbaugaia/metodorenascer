import { expect, test } from "bun:test";

import { itemId, shoppingGroups, splitFood } from "./shopping";

test("the protocol's own weekly list is used as written", () => {
  const own = [{ category: "Proteínas", items: [{ name: "Frango", amount: "1,5 kg" }] }];
  expect(shoppingGroups(own, [{ meals: [{ foods: ["200g de arroz"] }] }])).toEqual(own);
});

test("without a weekly list, each food of the plan appears once", () => {
  const groups = shoppingGroups([], [
    { meals: [{ foods: ["150g de frango grelhado", "Banana"] }, { foods: ["150 g de Frango grelhado"] }] },
    { meals: [{ foods: ["100g de frango grelhado"] }] },
  ]);
  expect(groups).toHaveLength(1);
  expect(groups[0]?.items.map((i) => i.name)).toEqual(["Banana", "Frango grelhado"]);
  expect(groups[0]?.items[1]?.amount).toBe("150g ou 100g por refeição");
});

test("an amount is separated from the food only when it leads the text", () => {
  expect(splitFood("2 fatias de pão integral")).toEqual({ name: "Pão integral", amount: "2 fatias" });
  expect(splitFood("Salada à vontade")).toEqual({ name: "Salada à vontade", amount: null });
});

test("a checked item is recognised regardless of case and accents", () => {
  expect(itemId("Proteínas", "Frango")).toBe(itemId("proteinas", " frango "));
});
