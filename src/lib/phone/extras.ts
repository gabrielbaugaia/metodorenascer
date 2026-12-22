// Pure rules for the phone's anamnese, food diary, recipes, achievements and photo analysis.

export const ANAMNESE_CHOICES = {
  sex: ["masculino", "feminino"],
  goal: [
    "emagrecimento",
    "hipertrofia",
    "definicao",
    "saude",
    "condicionamento",
    "força",
  ],
  place: ["casa", "academia", "ambos"],
  days: ["2", "3", "4", "5", "6"],
  level: ["iniciante", "intermediario", "avancado"],
  meals: ["2", "3", "4", "5", "6+"],
  sleep: ["excelente", "boa", "regular", "ruim"],
  stress: ["baixo", "moderado", "alto", "muito_alto"],
} as const;

/** Whole years between a birth date (YYYY-MM-DD) and today (YYYY-MM-DD). */
export function ageOn(birth: string, today: string): number {
  const [by = 0, bm = 0, bd = 0] = birth.split("-").map(Number);
  const [ty = 0, tm = 0, td = 0] = today.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

/** Injuries and medication in the single field the prescription reads. */
export function medicalRestrictions(
  injuries: string,
  takesMedication: boolean,
  medication: string,
): string {
  return [
    injuries.trim(),
    takesMedication && medication.trim()
      ? `Medicamentos: ${medication.trim()}`
      : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export interface FoodLine {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}
export function foodTotals(lines: FoodLine[]): FoodLine {
  const sum = lines.reduce(
    (acc, line) => ({
      calories: acc.calories + line.calories,
      proteinG: acc.proteinG + line.proteinG,
      carbsG: acc.carbsG + line.carbsG,
      fatG: acc.fatG + line.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
  const round = (value: number) => Math.round(value * 10) / 10;
  return {
    calories: Math.round(sum.calories),
    proteinG: round(sum.proteinG),
    carbsG: round(sum.carbsG),
    fatG: round(sum.fatG),
  };
}

/** Trial accounts get one generated recipe; full access has no limit; no access gets none. */
export function canGenerateRecipe(
  level: "full" | "trial" | "none",
  usedRecipes: number,
): boolean {
  return level === "full" || (level === "trial" && usedRecipes < 1);
}

/**
 * A recipe as it is stored and shown: no markdown markers, no heading shouting in capitals, no runs of blank lines.
 * List lines ("- 200g de frango", "1. Preaqueça") keep their text as written.
 */
export function cleanRecipeText(raw: string): string {
  return raw
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => {
      const text = line
        .replace(/[*`]+/g, "")
        .replace(/^\s*#+\s*/, "")
        .replace(/^_+|_+$/g, "")
        .trimEnd();
      if (/^\s*(?:[-•]|\d+[.)])\s/.test(text)) return text;
      const letters = text.replace(/[^A-Za-zÀ-ÿ]/g, "");
      const upper = letters.replace(/[^A-ZÀ-Þ]/g, "").length;
      if (letters.length < 3 || upper / letters.length <= 0.6) return text;
      const lower = text.trim().toLowerCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const recipeKey = (text: string) => cleanRecipeText(text).toLowerCase().replace(/\s+/g, " ");

/** Two recipes that read the same once cleaned: the same title and the same text. */
export function sameRecipe(
  a: { title: string; content: string },
  b: { title: string; content: string },
): boolean {
  return recipeKey(a.title) === recipeKey(b.title) && recipeKey(a.content) === recipeKey(b.content);
}

export function recipeTitle(recipe: string): string {
  const line = recipe
    .split("\n")
    .map((l) => l.replace(/[#*_`]/g, "").trim())
    .find((l) => l.length > 0);
  return cleanRecipeText(line ?? "Receita").slice(0, 120) || "Receita";
}

export interface AchievementType {
  id: string;
  name: string;
  description: string;
  category: string;
  requirement: number;
}
export interface AchievementFacts {
  workouts: number;
  checkins: number;
  longestStreak: number;
  daysInProgram: number;
}
/** Each achievement with how far the student is, from real records only. */
export function achievementProgress(
  types: AchievementType[],
  facts: AchievementFacts,
) {
  const reached: Record<string, number> = {
    workout: facts.workouts,
    checkin: facts.checkins,
    streak: facts.longestStreak,
  };
  return types.map((type) => {
    const value =
      type.id === "first_workout"
        ? facts.workouts
        : type.category === "milestone"
          ? facts.daysInProgram
          : (reached[type.category] ?? 0);
    const current = Math.max(0, Math.min(value, type.requirement));
    return {
      id: type.id,
      name: type.name,
      description: type.description,
      requirement: type.requirement,
      current,
      unlocked: value >= type.requirement,
    };
  });
}

const text = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";
const list = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(text).filter(Boolean) : [];
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

/** The stored check-in analysis as titled sections of plain lines; free text becomes one section. */
export function analysisSections(
  stored: string | null,
): { title: string; lines: string[] }[] {
  if (!stored || !stored.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    return [{ title: "Resumo", lines: [stored.replace(/[*#]/g, "").trim()] }];
  }
  if (typeof parsed === "string")
    return parsed.trim()
      ? [{ title: "Resumo", lines: [parsed.replace(/[*#]/g, "").trim()] }]
      : [];
  const data = record(parsed);
  const changes = record(data["mudancasObservadas"]);
  const training = record(data["ajustesTreino"]);
  const diet = record(data["ajustesDieta"]);
  const sections = [
    { title: "Resumo", lines: [text(data["resumoGeral"])] },
    {
      title: "O que mudou",
      lines: [
        text(record(changes["composicaoCorporal"])["descricaoGordura"]),
        text(record(changes["composicaoCorporal"])["descricaoMuscular"]),
        ...["frente", "lado", "costas"].flatMap((view) =>
          list(record(changes[view])["mudancasPositivas"]),
        ),
      ],
    },
    {
      title: "Pontos de atenção",
      lines: ["frente", "lado", "costas"].flatMap((view) =>
        list(record(changes[view])["areasAtencao"]),
      ),
    },
    {
      title: "Peso",
      lines: [text(record(data["analisePeso"])["interpretacao"])],
    },
    {
      title: "Treino",
      lines: [
        ...list(training["intensificar"]),
        ...list(training["adicionar"]),
        text(training["observacoes"]),
      ],
    },
    {
      title: "Alimentação",
      lines: [...list(diet["sugestoes"]), text(diet["observacoes"])],
    },
    { title: "Próximos 30 dias", lines: list(data["metasProximos30Dias"]) },
  ];
  return sections
    .map((s) => ({ title: s.title, lines: s.lines.filter(Boolean) }))
    .filter((s) => s.lines.length > 0);
}
