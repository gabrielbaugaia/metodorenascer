/** "21/12/1990" (or with dashes or dots) to "1990-12-21"; null when it is not a real past date. */
export function typedBirthDate(text: string): string | null {
  const match = /^\s*(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{4})\s*$/.exec(text);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  if (year < 1920 || date.getTime() > Date.now()) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** "1990-12-21" as people write it: "21/12/1990". */
export function shownBirthDate(iso: string | null): string {
  const match = iso ? /^(\d{4})-(\d{2})-(\d{2})/.exec(iso) : null;
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "";
}

/** "6", "6h", "6:30", "0630" or "18.00" to "06:30"-style time; null when it is not a time of day. */
export function typedTime(text: string): string | null {
  const digits = /^\s*(\d{1,2})\s*(?:[:h.]\s*(\d{2})?|(\d{2}))?\s*$/i.exec(text);
  if (!digits) return null;
  const hour = Number(digits[1]);
  const minute = Number(digits[2] ?? digits[3] ?? 0);
  if (hour > 23 || minute > 59) return null;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export type AnamneseAnswers = {
  birth: string;
  weightKg: number | null;
  heightCm: number | null;
  sex: string | null;
  goal: string | null;
  level: string | null;
  place: string | null;
  days: string | null;
  meals: string | null;
  sleep: string | null;
  stress: string | null;
  wake: string;
  bed: string;
  trainingTime: string;
  takesMedication: boolean;
  medication: string;
};

export type AnamneseField = "birth" | "weight" | "height" | "sex" | "goal" | "level" | "place" | "days" | "meals" | "sleep" | "stress" | "wake" | "bed" | "trainingTime" | "medication";

/** What still blocks saving, per field, in the order of the form. Empty when everything required is answered. */
export function anamnesePending(answers: AnamneseAnswers): { field: AnamneseField; name: string; message: string }[] {
  const pending: { field: AnamneseField; name: string; message: string }[] = [];
  const add = (field: AnamneseField, name: string, message: string) => pending.push({ field, name, message });
  if (!typedBirthDate(answers.birth)) add("birth", "Data de nascimento", "Informe como dia/mês/ano.");
  if (!answers.sex) add("sex", "Sexo", "Escolha uma opção.");
  if (answers.weightKg === null || answers.weightKg < 25 || answers.weightKg > 350) add("weight", "Peso", "Informe o peso em kg.");
  if (answers.heightCm === null || answers.heightCm < 100 || answers.heightCm > 250) add("height", "Altura", "Informe a altura em centímetros.");
  if (!answers.goal) add("goal", "Objetivo", "Escolha o objetivo principal.");
  if (!answers.level) add("level", "Nível", "Escolha uma opção.");
  if (!answers.place) add("place", "Onde você treina", "Escolha uma opção.");
  if (!answers.days) add("days", "Dias por semana", "Escolha quantos dias.");
  if (!typedTime(answers.trainingTime)) add("trainingTime", "Horário do treino", "Informe como 18:00.");
  if (answers.takesMedication && !answers.medication.trim()) add("medication", "Medicamentos", "Informe quais medicamentos você usa.");
  if (!answers.meals) add("meals", "Refeições por dia", "Escolha quantas refeições.");
  if (!answers.sleep) add("sleep", "Qualidade do sono", "Escolha uma opção.");
  if (!answers.stress) add("stress", "Nível de estresse", "Escolha uma opção.");
  if (!typedTime(answers.wake)) add("wake", "Acordo às", "Informe como 06:00.");
  if (!typedTime(answers.bed)) add("bed", "Durmo às", "Informe como 22:00.");
  return pending;
}

/** The pending answers in one line: "Falta responder: Objetivo, Dias por semana". */
export function pendingSummary(pending: readonly { name: string }[]): string | null {
  if (pending.length === 0) return null;
  return `${pending.length === 1 ? "Falta responder" : "Faltam responder"}: ${pending.map((p) => p.name).join(", ")}.`;
}
