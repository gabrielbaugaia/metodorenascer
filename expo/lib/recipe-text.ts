// A saved recipe as the screen shows it. Older recipes were stored as the model wrote them (markdown asterisks,
// headings in capitals, the title repeated as the first line); they are cleaned here on the way to the screen and
// never rewritten in storage.

export type RecipeNutrition = { kcal: number | null; proteinG: number | null; carbG: number | null; fatG: number | null; per: string | null };
export type RecipeSection = { heading: string | null; lines: string[] };
export type RecipeView = { title: string; time: string | null; nutrition: RecipeNutrition | null; sections: RecipeSection[] };

const isList = (text: string) => /^\s*(?:[-•]|\d+[.)])\s/.test(text);
const strip = (line: string) =>
  line
    .replace(/[*`]+/g, "")
    .replace(/^\s*#+\s*/, "")
    .replace(/^_+|_+$/g, "")
    .trim();

/** Lowers a line written mostly in capitals and keeps its first letter. */
function calm(text: string): string {
  const letters = text.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const upper = letters.replace(/[^A-ZÀ-Þ]/g, "").length;
  if (letters.length < 3 || upper / letters.length <= 0.6) return text;
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

const key = (text: string) =>
  calm(strip(text))
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const recipeTitle = (title: string) => calm(strip(title)) || "Receita";

const KNOWN = /^(ingredientes|modo de preparo|preparo|informa[cç][oõ]es nutricionais|valores nutricionais|dicas?|rendimento|observa[cç][oõ]es)\b/i;

function isHeading(raw: string, clean: string): boolean {
  if (!clean || clean.length > 80 || isList(clean)) return false;
  // "Tempo de preparo: 30 minutos" is a fact, not a heading.
  if (/:\s*\S/.test(clean)) return false;
  const marked = /^\s*(?:\*\*.+\*\*:?|#+\s.+)\s*$/.test(raw);
  const letters = clean.replace(/[^A-Za-zÀ-ÿ]/g, "");
  const shouted = letters.length >= 3 && letters.replace(/[^A-ZÀ-Þ]/g, "").length / letters.length > 0.6;
  return marked || shouted || KNOWN.test(clean);
}

const figure = (line: string, name: RegExp): number | null => {
  const match = new RegExp(`${name.source}[^\\d]*(\\d+(?:[.,]\\d+)?)`, "i").exec(line);
  return match?.[1] ? Number(match[1].replace(",", ".")) : null;
};

export function parseRecipe(title: string, content: string): RecipeView {
  const shownTitle = recipeTitle(title);
  const sections: RecipeSection[] = [];
  let current: RecipeSection = { heading: null, lines: [] };
  let time: string | null = null;
  for (const raw of content.replace(/\r/g, "").split("\n")) {
    const clean = strip(raw);
    if (!clean) continue;
    if (isHeading(raw, clean)) {
      if (current.heading !== null || current.lines.length > 0) sections.push(current);
      current = { heading: calm(clean).replace(/:$/, ""), lines: [] };
      continue;
    }
    const timed = /^(?:[-•]\s*)?tempo(?:\s+de\s+preparo|\s+total)?\s*:\s*(.+)$/i.exec(clean);
    if (timed?.[1] && time === null) {
      time = timed[1].trim();
      continue;
    }
    current.lines.push(isList(clean) ? clean : calm(clean));
  }
  if (current.heading !== null || current.lines.length > 0) sections.push(current);

  // The title once: a first heading that repeats it goes away, and what it headed stays.
  const first = sections[0];
  if (first?.heading && key(first.heading) === key(shownTitle)) {
    if (first.lines.length === 0) sections.shift();
    else first.heading = null;
  }

  let nutrition: RecipeNutrition | null = null;
  const at = sections.findIndex((s) => s.heading !== null && /^(informa[cç][oõ]es|valores) nutricionais/i.test(s.heading));
  const facts = sections[at];
  if (facts) {
    const read: RecipeNutrition = { kcal: null, proteinG: null, carbG: null, fatG: null, per: /\(([^)]+)\)/.exec(facts.heading ?? "")?.[1]?.trim() ?? null };
    const rest: string[] = [];
    for (const line of facts.lines) {
      const kcal = figure(line, /calorias?/);
      const protein = figure(line, /prote[ií]nas?/);
      const carb = figure(line, /carboidratos?/);
      const fat = figure(line, /gorduras?/);
      if (kcal !== null && read.kcal === null) read.kcal = kcal;
      else if (protein !== null && read.proteinG === null) read.proteinG = protein;
      else if (carb !== null && read.carbG === null) read.carbG = carb;
      else if (fat !== null && read.fatG === null) read.fatG = fat;
      else rest.push(line);
    }
    if (read.kcal !== null || read.proteinG !== null || read.carbG !== null || read.fatG !== null) {
      nutrition = read;
      if (rest.length === 0) sections.splice(at, 1);
      else facts.lines = rest;
    }
  }
  return { title: shownTitle, time, nutrition, sections };
}

/** Whether a recipe about to be saved is already in the list, once both are cleaned. */
export function alreadySaved(saved: readonly { title: string; content: string }[], draft: { title: string; content: string }): boolean {
  const text = (recipe: { title: string; content: string }) => `${key(recipe.title)}|${recipe.content.split("\n").map(key).filter(Boolean).join("|")}`;
  const mine = text(draft);
  return saved.some((recipe) => text(recipe) === mine);
}
