import { describe, expect, it } from "vitest";

import {
  achievementProgress,
  ageOn,
  analysisSections,
  canGenerateRecipe,
  cleanRecipeText,
  sameRecipe,
  foodTotals,
  medicalRestrictions,
  recipeTitle,
} from "./extras";

describe("phone extras", () => {
  it("counts whole years only after the birthday", () => {
    expect(ageOn("1990-12-22", "2026-12-21")).toBe(35);
    expect(ageOn("1990-12-21", "2026-12-21")).toBe(36);
  });
  it("joins injuries and medication for the prescription", () => {
    expect(medicalRestrictions("Hérnia lombar", true, "Losartana")).toBe(
      "Hérnia lombar | Medicamentos: Losartana",
    );
    expect(medicalRestrictions("", false, "ignorado")).toBe("");
  });
  it("sums the day's food", () => {
    expect(
      foodTotals([
        { calories: 130.4, proteinG: 2.5, carbsG: 28, fatG: 0.3 },
        { calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6 },
      ]),
    ).toEqual({ calories: 295, proteinG: 33.5, carbsG: 28, fatG: 3.9 });
  });
  it("limits trial accounts to one recipe and blocks accounts without access", () => {
    expect(canGenerateRecipe("full", 40)).toBe(true);
    expect(canGenerateRecipe("trial", 0)).toBe(true);
    expect(canGenerateRecipe("trial", 1)).toBe(false);
    expect(canGenerateRecipe("none", 0)).toBe(false);
  });
  it("stores recipes without markdown markers or shouted headings", () => {
    const raw = "**FRANGO ASSADO COM ERVAS**\n\n**INGREDIENTES**\n- 200g de filé de FRANGO\n\n\n\n## MODO DE PREPARO\n1. Preaqueça o forno a 200°C.\n\n**INFORMAÇÕES NUTRICIONAIS (por porção)**\n- Calorias: 380 kcal";
    expect(cleanRecipeText(raw)).toBe(
      "Frango assado com ervas\n\nIngredientes\n- 200g de filé de FRANGO\n\nModo de preparo\n1. Preaqueça o forno a 200°C.\n\nInformações nutricionais (por porção)\n- Calorias: 380 kcal",
    );
    expect(cleanRecipeText(cleanRecipeText(raw))).toBe(cleanRecipeText(raw));
  });
  it("recognises the same recipe saved again, also when the old copy still has markdown", () => {
    const old = { title: "FRANGO ASSADO**", content: "**FRANGO ASSADO**\n\n**INGREDIENTES**\n- 200g de frango" };
    const again = { title: "Frango assado", content: "Frango assado\n\nIngredientes\n- 200g de frango" };
    expect(sameRecipe(old, again)).toBe(true);
    expect(sameRecipe(old, { ...again, content: again.content + "\n- sal" })).toBe(false);
    expect(sameRecipe(old, { ...again, title: "Frango grelhado" })).toBe(false);
  });
  it("takes the recipe title from the first written line", () => {
    expect(recipeTitle("\n## **Omelete de frango**\nIngredientes")).toBe(
      "Omelete de frango",
    );
  });
  it("unlocks achievements only from real counts", () => {
    const types = [
      {
        id: "workout_10",
        name: "10 Treinos",
        description: "",
        category: "workout",
        requirement: 10,
      },
      {
        id: "streak_3",
        name: "3 Dias",
        description: "",
        category: "streak",
        requirement: 3,
      },
      {
        id: "first_workout",
        name: "Iniciante",
        description: "",
        category: "milestone",
        requirement: 1,
      },
      {
        id: "first_week",
        name: "Primeira Semana",
        description: "",
        category: "milestone",
        requirement: 7,
      },
    ];
    const result = achievementProgress(types, {
      workouts: 4,
      checkins: 0,
      longestStreak: 3,
      daysInProgram: 5,
    });
    expect(result.map((a) => [a.id, a.unlocked, a.current])).toEqual([
      ["workout_10", false, 4],
      ["streak_3", true, 3],
      ["first_workout", true, 1],
      ["first_week", false, 5],
    ]);
  });
  it("turns the stored analysis into sections and keeps free text", () => {
    const stored = JSON.stringify({
      resumoGeral: "Boa evolução",
      mudancasObservadas: {
        frente: {
          mudancasPositivas: ["Cintura menor"],
          areasAtencao: ["Ombros"],
        },
      },
      metasProximos30Dias: ["Manter treino"],
    });
    expect(analysisSections(stored)).toEqual([
      { title: "Resumo", lines: ["Boa evolução"] },
      { title: "O que mudou", lines: ["Cintura menor"] },
      { title: "Pontos de atenção", lines: ["Ombros"] },
      { title: "Próximos 30 dias", lines: ["Manter treino"] },
    ]);
    expect(analysisSections("Texto **livre**")).toEqual([
      { title: "Resumo", lines: ["Texto livre"] },
    ]);
    expect(analysisSections(null)).toEqual([]);
  });
});
