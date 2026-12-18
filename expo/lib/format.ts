const MONTH = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** One decimal with a comma, as people write it in Brazil. */
export const one = (n: number) => n.toFixed(1).replace(".", ",");

/** "12 de mar de 2026" from an ISO date or timestamp, read as the calendar day it names. */
export function longDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d ?? 1} de ${MONTH[(m ?? 1) - 1]} de ${y ?? ""}`;
}
