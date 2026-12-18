// Turns the stored protocol JSON (several historical shapes) into the flat shape the phone app reads.

type Json = Record<string, unknown>;

export function trainingForAccess<T extends { workouts: unknown[] }>(plan: T, level: "full" | "trial" | "none"): T {
  return { ...plan, workouts: level === "full" ? plan.workouts : level === "trial" ? plan.workouts.slice(0, 1) : [] };
}

const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown): string | null => {
  if (typeof value === "string") return value.trim() || null;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
};
const number = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

export interface PhoneExercise {
  name: string;
  sets: string | null;
  reps: string | null;
  rest: string | null;
  tips: string | null;
  videoUrl: string | null;
}

export interface PhoneWorkout {
  key: string;
  label: string;
  focus: string | null;
  durationMin: number | null;
  exercises: PhoneExercise[];
}

function exercise(raw: unknown): PhoneExercise | null {
  if (!isObject(raw)) return null;
  const url = text(raw["video_url"] ?? raw["videoUrl"]);
  return {
    name: text(raw["nome"] ?? raw["name"]) ?? "Exercício",
    sets: text(raw["series"] ?? raw["sets"]),
    reps: text(raw["repeticoes"] ?? raw["reps"]),
    rest: text(raw["descanso"] ?? raw["rest"]),
    tips: text(raw["dicas"] ?? raw["tips"] ?? raw["observacao"]),
    videoUrl: url && /^https:\/\//.test(url) ? url : null,
  };
}

const exercises = (raw: unknown): PhoneExercise[] => list(raw).map(exercise).filter((e): e is PhoneExercise => e !== null);

export function normalizeTraining(conteudo: unknown): { weeklyTarget: number | null; workouts: PhoneWorkout[] } {
  if (!isObject(conteudo)) return { weeklyTarget: null, workouts: [] };
  const weeklyTarget = number(conteudo["frequencia_semanal"]);
  const treinos = list(conteudo["treinos"]).filter(isObject);
  if (treinos.length > 0) {
    return {
      weeklyTarget,
      workouts: treinos.map((treino, i) => {
        const letter = text(treino["letra"]);
        const name = text(treino["nome"]);
        return {
          key: String(i),
          label: letter ? `Treino ${letter}` : (name ?? `Treino ${i + 1}`),
          focus: text(treino["foco"]) ?? (letter ? name : null),
          durationMin: number(treino["duracao_minutos"]),
          exercises: exercises(treino["exercicios"]),
        };
      }),
    };
  }
  const semanas = list(conteudo["semanas"]).filter(isObject);
  const current = semanas.find((s) => s["semana"] === conteudo["semana_atual"]) ?? semanas[0];
  const dias = list(current?.["dias"]).filter(isObject);
  return {
    weeklyTarget,
    workouts: dias.map((dia, i) => ({
      key: String(i),
      label: text(dia["dia"]) ?? `Treino ${i + 1}`,
      focus: text(dia["foco"]),
      durationMin: number(dia["duracao_minutos"] ?? dia["duracao"]),
      exercises: exercises(dia["exercicios"]),
    })),
  };
}

export interface PhoneMeal {
  name: string;
  time: string | null;
  kcal: number | null;
  proteinG: number | null;
  carbG: number | null;
  fatG: number | null;
  foods: string[];
  swaps: string[];
}

export interface PhoneDietDay {
  key: string;
  label: string;
  kcal: number | null;
  note: string | null;
  meals: PhoneMeal[];
}

export interface PhoneDiet {
  daily: { kcal: number | null; proteinG: number | null; carbG: number | null; fatG: number | null; waterL: number | null };
  days: PhoneDietDay[];
  tips: string[];
  /** The weekly shopping list the protocol carries, by category; empty when the protocol has none. */
  shopping: { category: string; items: { name: string; amount: string | null }[] }[];
}

function meal(raw: unknown): PhoneMeal | null {
  if (!isObject(raw)) return null;
  const macros = isObject(raw["macros_refeicao"]) ? raw["macros_refeicao"] : {};
  const foods = list(raw["alimentos"])
    .map((food) => (isObject(food) ? text(food["item"]) : text(food)))
    .filter((food): food is string => food !== null);
  return {
    name: text(raw["nome"]) ?? "Refeição",
    time: text(raw["horario"]),
    kcal: number(macros["calorias"] ?? raw["calorias_total"] ?? raw["calorias_aproximadas"]),
    proteinG: number(macros["proteinas_g"] ?? macros["proteinas"]),
    carbG: number(macros["carboidratos_g"] ?? macros["carboidratos"]),
    fatG: number(macros["gorduras_g"] ?? macros["gorduras"]),
    foods,
    swaps: list(raw["substituicoes"]).map(text).filter((s): s is string => s !== null),
  };
}

const meals = (raw: unknown): PhoneMeal[] => list(raw).map(meal).filter((m): m is PhoneMeal => m !== null);

/** `maxMeals` limits each day's meals, as the web does for trial access. */
export function normalizeDiet(conteudo: unknown, maxMeals = Number.POSITIVE_INFINITY): PhoneDiet {
  const empty: PhoneDiet = { daily: { kcal: null, proteinG: null, carbG: null, fatG: null, waterL: null }, days: [], tips: [], shopping: [] };
  if (!isObject(conteudo)) return empty;
  const daily = isObject(conteudo["macros_diarios"]) ? conteudo["macros_diarios"] : {};
  const legacy = isObject(conteudo["macros"]) ? conteudo["macros"] : {};
  const hydration = isObject(conteudo["hidratacao"]) ? conteudo["hidratacao"] : {};
  const days: PhoneDietDay[] = [];
  const training = conteudo["plano_dia_treino"];
  const rest = conteudo["plano_dia_descanso"];
  if (isObject(training)) {
    days.push({ key: "treino", label: "Dia de treino", kcal: number(training["calorias_totais"]), note: null, meals: meals(training["refeicoes"]) });
  }
  if (isObject(rest)) {
    days.push({ key: "descanso", label: "Dia de descanso", kcal: number(rest["calorias_totais"]), note: text(rest["nota_ajuste"]), meals: meals(rest["refeicoes"]) });
  }
  if (days.length === 0) {
    const legacyMeals = meals(conteudo["refeicoes"]);
    if (legacyMeals.length > 0) days.push({ key: "plano", label: "Plano do dia", kcal: null, note: null, meals: legacyMeals });
  }
  return {
    daily: {
      kcal: number(daily["calorias"] ?? legacy["calorias_diarias"] ?? conteudo["calorias_diarias"]),
      proteinG: number(daily["proteina_g"] ?? legacy["proteinas_g"]),
      carbG: number(daily["carboidrato_g"] ?? legacy["carboidratos_g"]),
      fatG: number(daily["gordura_g"] ?? legacy["gorduras_g"] ?? legacy["lipidios_g"]),
      waterL: number(daily["agua_litros"] ?? hydration["litros_dia"]),
    },
    days: days.map((day) => ({ ...day, meals: day.meals.slice(0, maxMeals) })),
    tips: list(conteudo["dicas_praticas"] ?? conteudo["dicas"]).map(text).filter((t): t is string => t !== null),
    shopping: shoppingList(conteudo["lista_compras_semanal"]),
  };
}

/** The streak after a workout on `today`, given the last recorded day (both YYYY-MM-DD). */
export function nextStreak(current: number, lastDay: string | null, today: string): number {
  if (lastDay === today) return current;
  const previous = new Date(`${today}T12:00:00Z`);
  previous.setUTCDate(previous.getUTCDate() - 1);
  return lastDay === previous.toISOString().slice(0, 10) ? current + 1 : 1;
}

const SHOPPING_LABEL: Record<string, string> = {
  proteinas: "Proteínas",
  carboidratos: "Carboidratos",
  gorduras: "Gorduras",
  frutas: "Frutas",
  vegetais: "Vegetais",
  outros: "Outros",
};

function shoppingList(raw: unknown): PhoneDiet["shopping"] {
  if (Array.isArray(raw)) {
    const items = raw.map(text).filter((t): t is string => t !== null).map((name) => ({ name, amount: null }));
    return items.length > 0 ? [{ category: "Lista", items }] : [];
  }
  if (!isObject(raw)) return [];
  return Object.entries(raw).flatMap(([key, value]) => {
    const items = list(value).flatMap((item) => {
      const name = isObject(item) ? text(item["nome"] ?? item["item"]) : text(item);
      return name ? [{ name, amount: isObject(item) ? text(item["quantidade_semanal"] ?? item["quantidade"]) : null }] : [];
    });
    return items.length > 0 ? [{ category: SHOPPING_LABEL[key] ?? key.charAt(0).toUpperCase() + key.slice(1), items }] : [];
  });
}

/** Aerobic sessions are stored beside strength sessions; only strength ones count as "the workout of the day". */
export function isStrengthCompletion(workoutName: string | null): boolean {
  return !(workoutName ?? "").toLowerCase().startsWith("aeróbico");
}
