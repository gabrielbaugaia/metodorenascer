import { describe, expect, test } from "bun:test";

import { alreadySaved, parseRecipe, recipeTitle } from "./recipe-text";

// The shape of the recipes already saved: asterisks, capitals, the title repeated as the first line.
const stored = `**FRANGO E BATATA DOCE ASSADOS COM ERVAS**

**INGREDIENTES**
- 200g de filé de peito de frango
- 150g de batata doce

**MODO DE PREPARO**
1. Preaqueça o forno a 200°C.
2. Sirva imediatamente.

**INFORMAÇÕES NUTRICIONAIS (por porção)**
- Calorias: 380 kcal
- Proteínas: 45g
- Carboidratos: 35g
- Gorduras: 8g

**DICA FITNESS**
Adicione espinafre nos últimos 5 minutos.`;

describe("a recipe on screen", () => {
  const view = parseRecipe("FRANGO E BATATA DOCE ASSADOS COM ERVAS**", stored);

  test("no raw markdown and no shouting anywhere", () => {
    const all = [view.title, ...view.sections.flatMap((s) => [s.heading ?? "", ...s.lines])].join("\n");
    expect(all).not.toContain("*");
    expect(all).not.toMatch(/[A-ZÀ-Þ]{4,}/);
    expect(view.title).toBe("Frango e batata doce assados com ervas");
  });

  test("the title is not repeated in the body", () => {
    expect(view.sections.map((s) => s.heading)).toEqual(["Ingredientes", "Modo de preparo", "Dica fitness"]);
  });

  test("nutrition is read only from what the recipe states", () => {
    expect(view.nutrition).toEqual({ kcal: 380, proteinG: 45, carbG: 35, fatG: 8, per: "por porção" });
    expect(view.time).toBeNull();
    const plain = parseRecipe("Omelete", "Ingredientes\n- 2 ovos\nTempo de preparo: 10 minutos");
    expect(plain.nutrition).toBeNull();
    expect(plain.time).toBe("10 minutos");
    expect(plain.sections).toEqual([{ heading: "Ingredientes", lines: ["- 2 ovos"] }]);
  });

  test("list lines keep their words", () => {
    expect(view.sections[0]?.lines).toEqual(["- 200g de filé de peito de frango", "- 150g de batata doce"]);
    expect(recipeTitle("## **Omelete de frango**")).toBe("Omelete de frango");
  });

  test("a recipe already in the list is recognised, also against its older raw copy", () => {
    const clean = "Frango e batata doce assados com ervas\n\nIngredientes\n- 200g de filé de peito de frango\n- 150g de batata doce\n\nModo de preparo\n1. Preaqueça o forno a 200°C.\n2. Sirva imediatamente.\n\nInformações nutricionais (por porção)\n- Calorias: 380 kcal\n- Proteínas: 45g\n- Carboidratos: 35g\n- Gorduras: 8g\n\nDica fitness\nAdicione espinafre nos últimos 5 minutos.";
    const saved = [{ title: "FRANGO E BATATA DOCE ASSADOS COM ERVAS**", content: stored }];
    expect(alreadySaved(saved, { title: "Frango e batata doce assados com ervas", content: clean })).toBe(true);
    expect(alreadySaved(saved, { title: "Outra", content: clean })).toBe(false);
  });
});
