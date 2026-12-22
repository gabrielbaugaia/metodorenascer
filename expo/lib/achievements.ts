// How the achievements read on the phone. The counts come from the server; this only orders and words them.

export type Medal = { id: string; name: string; description: string; requirement: number; current: number; unlocked: boolean };
export type MedalKind = "treino" | "sequencia" | "checkin" | "tempo";

export function medalKind(id: string): MedalKind {
  if (id.startsWith("streak")) return "sequencia";
  if (id.startsWith("checkin")) return "checkin";
  if (id.startsWith("workout") || id === "first_workout") return "treino";
  return "tempo";
}

/** What it takes, in a few words. A sequence counts workouts, and planned rest does not break it. */
export function medalRule(medal: Pick<Medal, "id" | "requirement">): string {
  const n = medal.requirement;
  switch (medalKind(medal.id)) {
    case "sequencia":
      return `${n} treinos em sequência`;
    case "checkin":
      return n === 1 ? "Primeiro check-in" : `${n} check-ins`;
    case "treino":
      return n === 1 ? "Primeiro treino" : `${n} treinos`;
    case "tempo":
      return `${n} dias de acompanhamento`;
  }
}

const share = (medal: Medal) => (medal.requirement > 0 ? Math.min(1, medal.current / medal.requirement) : 0);

/** The locked achievement closest to being reached; null when all are reached or there is none. */
export function nextMedal(medals: readonly Medal[]): Medal | null {
  const locked = medals.filter((medal) => !medal.unlocked);
  if (locked.length === 0) return null;
  return [...locked].sort((a, b) => share(b) - share(a) || a.requirement - a.current - (b.requirement - b.current))[0] ?? null;
}

/** Reached first, then the nearest ones. */
export function orderMedals<T extends Medal>(medals: readonly T[]): T[] {
  return [...medals].sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || share(b) - share(a) || a.requirement - b.requirement);
}

/** How much is left, in words: "Faltam 2 treinos". */
export function remainingText(medal: Medal): string {
  const left = Math.max(1, medal.requirement - medal.current);
  const one = { sequencia: "treino em sequência", checkin: "check-in", treino: "treino", tempo: "dia" }[medalKind(medal.id)];
  const many = { sequencia: "treinos em sequência", checkin: "check-ins", treino: "treinos", tempo: "dias" }[medalKind(medal.id)];
  return left === 1 ? `Falta 1 ${one}` : `Faltam ${left} ${many}`;
}

/** The running sequence in words. A sequence at zero is an invitation, never a "0" on display. */
export function streakText(current: number): string {
  if (current <= 0) return "O próximo treino começa uma nova sequência.";
  return current === 1 ? "1 treino em sequência" : `${current} treinos em sequência`;
}
