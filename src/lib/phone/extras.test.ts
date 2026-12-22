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
  restDaysAllowed,
  trainingStreaks,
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

describe("sequência de treinos", () => {
  // As datas reais de treino de força conferidas em 22/12/2026 (23 treinos).
  const real = [
    "2025-12-16", "2026-01-05", "2026-01-07", "2026-01-08", "2026-01-09", "2026-01-11", "2026-01-12", "2026-01-21", "2026-01-25",
    "2026-01-27", "2026-03-05", "2026-03-25", "2026-04-01", "2026-04-12", "2026-04-13", "2026-05-23", "2026-08-05", "2026-09-12",
    "2026-09-24", "2026-10-13", "2026-10-24", "2026-11-09", "2026-12-18",
  ];

  it("o descanso que o plano deixa na semana não quebra a sequência", () => {
    expect(restDaysAllowed("5")).toBe(2);
    expect(restDaysAllowed("3")).toBe(4);
    expect(restDaysAllowed("6")).toBe(1);
    expect(restDaysAllowed("2")).toBe(4);
    expect(restDaysAllowed(null)).toBe(2);
    // Segunda a sexta, fim de semana de descanso, segunda de novo: seis treinos em sequência.
    const week = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-14"];
    expect(trainingStreaks(week, "2026-12-14", 2)).toEqual({ current: 6, longest: 6 });
    // Pela regra antiga (dias corridos) o fim de semana zerava a contagem.
    expect(trainingStreaks(week, "2026-12-14", 0)).toEqual({ current: 1, longest: 5 });
  });

  it("a sequência continua viva durante o descanso permitido e termina depois dele", () => {
    const days = ["2026-12-17", "2026-12-18"];
    expect(trainingStreaks(days, "2026-12-20", 2).current).toBe(2);
    expect(trainingStreaks(days, "2026-12-21", 2).current).toBe(2);
    expect(trainingStreaks(days, "2026-12-22", 2).current).toBe(0);
    expect(trainingStreaks(days, "2026-12-22", 2).longest).toBe(2);
  });

  it("com os registros reais: melhor sequência de 6 treinos e nenhuma em andamento em 22/12", () => {
    expect(new Set(real).size).toBe(23);
    expect(trainingStreaks(real, "2026-12-22", 2)).toEqual({ current: 0, longest: 6 });
    // Dias repetidos e datas ilegíveis não contam duas vezes nem quebram a conta.
    expect(trainingStreaks([...real, "2026-01-08", "x"], "2026-12-22", 2).longest).toBe(6);
    expect(trainingStreaks([], "2026-12-22", 2)).toEqual({ current: 0, longest: 0 });
  });
});
