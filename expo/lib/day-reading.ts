// "Leitura do dia": what each part of the follow-up says today, from real records only, and the one next step.
// No score and no judgement: a row states a fact, or says which record is missing and how to add it.

export type ReadingKey = "treino" | "dieta" | "recuperacao" | "cardio" | "checkin";
/** done: recorded today or up to date. pending: waits for the person. missing: there is no data yet. info: a plain fact. */
export type ReadingState = "done" | "pending" | "missing" | "info";

export type ReadingRow = {
  key: ReadingKey;
  label: string;
  value: string;
  state: ReadingState;
  /** The word on the row's action when it asks for one. */
  action: string | null;
};

export type DayFacts = {
  /** null while it is not known (loading, failed, no access). */
  training: null | { hasPlan: boolean; doneToday: boolean; inProgress: boolean; nextLabel: string | null };
  food: null | { kcal: number; targetKcal: number | null; entries: number };
  recovery:
    | { kind: "unavailable" }
    | { kind: "disconnected" }
    | { kind: "reading" }
    | { kind: "no-data" }
    | { kind: "ok"; sleepMinutes: number | null; restingHr: number | null; hrvMs: number | null };
  cardio: null | { minutesToday: number; daysSinceLast: number | null };
  checkin: null | { daysSinceLast: number | null };
};

/** A photo check-in is due every 30 days. */
export const CHECKIN_EVERY_DAYS = 30;

const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const ago = (days: number) => (days <= 0 ? "hoje" : days === 1 ? "ontem" : `há ${days} dias`);

/** Whole days between two calendar days (YYYY-MM-DD, or a timestamp read by its date); null when either is unreadable. */
export function daysBetween(from: string | null | undefined, today: string): number | null {
  const parse = (value: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
  };
  const a = from ? parse(from) : null;
  const b = parse(today);
  if (a === null || b === null) return null;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

function recoveryRow(recovery: DayFacts["recovery"]): ReadingRow | null {
  const base = { key: "recuperacao" as const, label: "Recuperação" };
  if (recovery.kind === "unavailable") return null;
  if (recovery.kind === "disconnected") return { ...base, value: "Relógio não conectado", state: "missing", action: "Conectar" };
  if (recovery.kind === "reading") return { ...base, value: "Lendo o relógio", state: "info", action: null };
  if (recovery.kind === "no-data") return { ...base, value: "Sem leitura hoje", state: "missing", action: "Ver" };
  if (recovery.sleepMinutes !== null) {
    const whole = Math.max(0, Math.round(recovery.sleepMinutes));
    return { ...base, value: `Sono ${Math.floor(whole / 60)}h${String(whole % 60).padStart(2, "0")}`, state: "done", action: null };
  }
  if (recovery.restingHr !== null) return { ...base, value: `Repouso ${recovery.restingHr} bpm`, state: "done", action: null };
  if (recovery.hrvMs !== null) return { ...base, value: `VFC ${recovery.hrvMs} ms`, state: "done", action: null };
  return { ...base, value: "Sem leitura hoje", state: "missing", action: "Ver" };
}

/** One row per part of the follow-up that can be read now. A part that is not known yet has no row. */
export function dayReading(facts: DayFacts): ReadingRow[] {
  const rows: ReadingRow[] = [];
  const { training, food, cardio, checkin } = facts;

  if (training) {
    const base = { key: "treino" as const, label: "Treino" };
    if (!training.hasPlan) rows.push({ ...base, value: "Plano a caminho", state: "info", action: null });
    else if (training.inProgress) rows.push({ ...base, value: "Em andamento", state: "pending", action: "Continuar" });
    else if (training.doneToday) rows.push({ ...base, value: "Feito hoje", state: "done", action: null });
    else rows.push({ ...base, value: training.nextLabel ? `${training.nextLabel} pendente` : "Pendente", state: "pending", action: "Começar" });
  }

  if (food) {
    const base = { key: "dieta" as const, label: "Alimentação" };
    if (food.entries === 0) rows.push({ ...base, value: "Nada registrado hoje", state: "missing", action: "Registrar" });
    else {
      const target = food.targetKcal && food.targetKcal > 0 ? ` de ${thousands(food.targetKcal)}` : "";
      rows.push({ ...base, value: `${thousands(food.kcal)}${target} kcal`, state: "done", action: null });
    }
  }

  const recovery = recoveryRow(facts.recovery);
  if (recovery) rows.push(recovery);

  if (cardio) {
    const base = { key: "cardio" as const, label: "Cardio" };
    if (cardio.minutesToday > 0) rows.push({ ...base, value: `${Math.round(cardio.minutesToday)} min hoje`, state: "done", action: null });
    else if (cardio.daysSinceLast === null) rows.push({ ...base, value: "Nenhum registro", state: "info", action: "Registrar" });
    else rows.push({ ...base, value: `Último ${ago(cardio.daysSinceLast)}`, state: "info", action: "Registrar" });
  }

  if (checkin) {
    const base = { key: "checkin" as const, label: "Check-in" };
    if (checkin.daysSinceLast === null) rows.push({ ...base, value: "Nenhum ainda", state: "missing", action: "Fazer" });
    else if (checkin.daysSinceLast >= CHECKIN_EVERY_DAYS) rows.push({ ...base, value: `Último ${ago(checkin.daysSinceLast)}`, state: "pending", action: "Fazer" });
    else rows.push({ ...base, value: `Feito ${ago(checkin.daysSinceLast)}`, state: "done", action: null });
  }

  return rows;
}

export type NextStep = { key: ReadingKey; title: string; cta: string };

/** The one step that matters most now: the workout first, then the records that are missing. Null when nothing waits. */
export function nextStep(rows: readonly ReadingRow[]): NextStep | null {
  const find = (key: ReadingKey) => rows.find((row) => row.key === key);
  const treino = find("treino");
  if (treino?.state === "pending") return { key: "treino", title: treino.value, cta: treino.action === "Continuar" ? "Continuar treino" : "Começar treino" };
  const dieta = find("dieta");
  if (dieta?.state === "missing") return { key: "dieta", title: "Registre a primeira refeição de hoje", cta: "Registrar refeição" };
  const checkin = find("checkin");
  if (checkin && checkin.state !== "done") return { key: "checkin", title: checkin.state === "missing" ? "Faça o seu primeiro check-in" : "Check-in do mês pendente", cta: "Fazer check-in" };
  const recovery = find("recuperacao");
  if (recovery?.action === "Conectar") return { key: "recuperacao", title: "Conecte o relógio para ler sono e recuperação", cta: "Conectar relógio" };
  return null;
}
