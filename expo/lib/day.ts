/** Today's calendar day where the consultancy operates (São Paulo), as YYYY-MM-DD. */
export function saoPauloDay(now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    // A phone without time-zone data: its own calendar day.
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
}
